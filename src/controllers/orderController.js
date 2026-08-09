import { nanoid } from "nanoid";
import Order from "../models/Order.js";
import Product from "../models/Product.js";
import Coupon from "../models/Coupon.js";
import ShippingZone from "../models/ShippingZone.js";
import Settings from "../models/Settings.js";
import User from "../models/User.js";
import { ApiError } from "../utils/ApiError.js";
import { catchAsync } from "../utils/catchAsync.js";
import { initializeTransaction, verifyTransaction } from "../utils/paystack.js";
import { sendEmail, orderConfirmationHtml, orderStatusUpdateHtml } from "../utils/email.js";
import { createNotification } from "../utils/notify.js";
import { logActivity } from "../utils/logActivity.js";

async function computeShippingFee(state) {
  if (!state) return 2000;
  const zone = await ShippingZone.findOne({ state, active: true });
  return zone ? zone.fee : 2500;
}

async function applyCoupon(code, subtotal, userId) {
  if (!code) return { discount: 0, coupon: null };
  const coupon = await Coupon.findOne({ code: code.toUpperCase(), status: "active" });
  if (!coupon) throw new ApiError(400, "Invalid or expired coupon code.");
  if (coupon.expiryDate < new Date()) throw new ApiError(400, "This coupon has expired.");
  if (subtotal < coupon.minOrder) throw new ApiError(400, `This coupon requires a minimum order of ₦${coupon.minOrder.toLocaleString()}.`);
  if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) throw new ApiError(400, "This coupon has reached its usage limit.");

  let discount = 0;
  if (coupon.type === "percentage") discount = (subtotal * coupon.value) / 100;
  if (coupon.type === "fixed") discount = coupon.value;
  if (coupon.maxDiscount) discount = Math.min(discount, coupon.maxDiscount);
  discount = Math.min(discount, subtotal);
  return { discount, coupon };
}

// Create a pending order + initialize Paystack transaction
export const createOrder = catchAsync(async (req, res) => {
  const { items, shippingAddress, couponCode, email } = req.body;
  if (!items?.length) throw new ApiError(400, "Your cart is empty.");
  if (!shippingAddress?.state) throw new ApiError(400, "Delivery address with state is required.");

  const customerEmail = req.user?.email || email || shippingAddress.email;
  if (!customerEmail) throw new ApiError(400, "Email is required to process payment.");

  const orderItems = [];
  let subtotal = 0;

  for (const item of items) {
    const product = await Product.findById(item.productId);
    if (!product || product.status !== "published") throw new ApiError(400, `Product not available: ${item.name || item.productId}`);
    if (product.stock < item.quantity) throw new ApiError(400, `Insufficient stock for ${product.name}.`);
    const price = product.salePrice && product.salePrice < product.price ? product.salePrice : product.price;
    orderItems.push({
      product: product._id,
      name: product.name,
      image: product.images?.[0]?.url || "",
      price,
      quantity: item.quantity,
      variant: item.variant || {},
    });
    subtotal += price * item.quantity;
  }

  const settings = await Settings.findOne({ key: "site" });
  const freeShippingThreshold = settings?.freeShippingThreshold ?? 100000;
  let shipping = subtotal >= freeShippingThreshold ? 0 : await computeShippingFee(shippingAddress.state);

  const { discount, coupon } = await applyCoupon(couponCode, subtotal, req.user?._id);
  if (coupon?.type === "free_shipping") shipping = 0;

  const total = Math.max(0, subtotal + shipping - discount);
  const reference = `LX${Date.now()}${nanoid(6).toUpperCase()}`;

  const order = await Order.create({
    user: req.user?._id,
    products: orderItems,
    subtotal,
    shipping,
    discount,
    couponCode: coupon ? coupon.code : "",
    total,
    shippingAddress: { ...shippingAddress, email: customerEmail },
    paystackReference: reference,
    timeline: [{ status: "pending", note: "Order created, awaiting payment." }],
  });

  let paystackData = null;
  if (total > 0) {
    try {
      const init = await initializeTransaction({
        email: customerEmail,
        amount: total,
        reference,
        metadata: { orderId: order._id.toString(), orderNumber: order.orderNumber },
      });
      paystackData = init.data;
    } catch (err) {
      await Order.findByIdAndDelete(order._id);
      const reason = err.response?.data?.message || "Paystack is not configured correctly.";
      throw new ApiError(502, `We couldn't start payment for this order: ${reason}`);
    }
  }

  res.status(201).json({
    success: true,
    order,
    payment: paystackData,
    publicKey: process.env.PAYSTACK_PUBLIC_KEY,
  });
});

// Verify Paystack transaction and finalize order (server-side source of truth)
export const verifyPayment = catchAsync(async (req, res) => {
  const { reference } = req.params;
  const order = await Order.findOne({ paystackReference: reference });
  if (!order) throw new ApiError(404, "Order not found for this reference.");

  if (order.paymentStatus === "paid") {
    return res.json({ success: true, order, message: "Already verified." });
  }

  const verification = await verifyTransaction(reference);
  if (verification.data.status !== "success") {
    order.paymentStatus = "failed";
    order.timeline.push({ status: "failed", note: "Payment verification failed." });
    await order.save();
    throw new ApiError(400, "Payment could not be verified.");
  }

  order.paymentStatus = "paid";
  order.orderStatus = "processing";
  order.timeline.push({ status: "processing", note: "Payment confirmed. Order is being processed." });
  await order.save();

  for (const item of order.products) {
    await Product.findByIdAndUpdate(item.product, {
      $inc: { stock: -item.quantity, soldCount: item.quantity },
    });
  }

  if (order.couponCode) {
    await Coupon.findOneAndUpdate({ code: order.couponCode }, { $inc: { usedCount: 1 } });
  }

  await sendEmail({
    to: order.shippingAddress.email,
    subject: `Order Confirmed - ${order.orderNumber}`,
    html: orderConfirmationHtml(order),
  });

  await createNotification({
    type: "payment-received",
    title: "Payment received",
    message: `${order.orderNumber} - ₦${order.total.toLocaleString()} paid via Paystack.`,
    link: `/admin/orders/${order._id}`,
  });

  res.json({ success: true, order });
});

export const getMyOrders = catchAsync(async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json({ success: true, orders });
});

export const getOrderById = catchAsync(async (req, res) => {
  const order = await Order.findById(req.params.id).populate("products.product", "name images");
  if (!order) throw new ApiError(404, "Order not found.");
  if (req.user && String(order.user) !== String(req.user._id) && !req.admin) {
    throw new ApiError(403, "You cannot view this order.");
  }
  res.json({ success: true, order });
});

export const trackOrder = catchAsync(async (req, res) => {
  const { orderNumber } = req.params;
  const order = await Order.findOne({ orderNumber });
  if (!order) throw new ApiError(404, "We couldn't find an order with that number.");
  res.json({ success: true, order });
});

// --- Admin ---

export const getAllOrders = catchAsync(async (req, res) => {
  const { status, search, page = 1, limit = 10, startDate, endDate } = req.query;
  const query = {};
  if (status && status !== "all") query.orderStatus = status;
  if (search) {
    query.$or = [
      { orderNumber: { $regex: search, $options: "i" } },
      { "shippingAddress.fullName": { $regex: search, $options: "i" } },
      { "shippingAddress.email": { $regex: search, $options: "i" } },
    ];
  }
  if (startDate || endDate) {
    query.createdAt = {};
    if (startDate) query.createdAt.$gte = new Date(startDate);
    if (endDate) query.createdAt.$lte = new Date(endDate);
  }

  const pageNum = Number(page);
  const limitNum = Number(limit);
  const [orders, total, statusCounts] = await Promise.all([
    Order.find(query)
      .populate("user", "name email")
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum),
    Order.countDocuments(query),
    Order.aggregate([{ $group: { _id: "$orderStatus", count: { $sum: 1 } } }]),
  ]);

  const counts = Object.fromEntries(statusCounts.map((c) => [c._id, c.count]));
  res.json({
    success: true,
    orders,
    counts,
    pagination: { total, page: pageNum, pages: Math.ceil(total / limitNum) },
  });
});

export const updateOrderStatus = catchAsync(async (req, res) => {
  const { status, note, trackingNumber, courier } = req.body;
  const order = await Order.findById(req.params.id);
  if (!order) throw new ApiError(404, "Order not found.");
  order.orderStatus = status;
  if (trackingNumber) order.trackingNumber = trackingNumber;
  if (courier) order.courier = courier;
  order.timeline.push({ status, note: note || `Order marked as ${status}.` });
  await order.save();
  await logActivity(req, { action: "Order updated", description: `${order.orderNumber} status set to ${status}` });

  await sendEmail({
    to: order.shippingAddress.email,
    subject: `Order Update - ${order.orderNumber}`,
    html: orderStatusUpdateHtml(order),
  });

  res.json({ success: true, order });
});

export const refundOrder = catchAsync(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) throw new ApiError(404, "Order not found.");
  order.paymentStatus = "refunded";
  order.orderStatus = "cancelled";
  order.timeline.push({ status: "cancelled", note: "Order refunded by admin." });
  await order.save();
  await logActivity(req, { action: "Order refunded", description: `${order.orderNumber} refunded` });

  await sendEmail({
    to: order.shippingAddress.email,
    subject: `Order Update - ${order.orderNumber}`,
    html: orderStatusUpdateHtml(order),
  });

  res.json({ success: true, order });
});

export const resendOrderEmail = catchAsync(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) throw new ApiError(404, "Order not found.");
  await sendEmail({
    to: order.shippingAddress.email,
    subject: `Order Update - ${order.orderNumber}`,
    html: orderConfirmationHtml(order),
  });
  await logActivity(req, { action: "Order email sent", description: `Resent confirmation for ${order.orderNumber}` });
  res.json({ success: true, message: "Email sent to customer." });
});
