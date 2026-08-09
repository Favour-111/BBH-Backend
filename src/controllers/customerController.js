import User from "../models/User.js";
import Order from "../models/Order.js";
import Address from "../models/Address.js";
import Wishlist from "../models/Wishlist.js";
import Review from "../models/Review.js";
import { ApiError } from "../utils/ApiError.js";
import { catchAsync } from "../utils/catchAsync.js";

export const getCustomers = catchAsync(async (req, res) => {
  const { search, page = 1, limit = 10 } = req.query;
  const query = { role: "customer" };
  if (search) {
    query.$or = [
      { name: { $regex: search, $options: "i" } },
      { email: { $regex: search, $options: "i" } },
    ];
  }
  const pageNum = Number(page);
  const limitNum = Number(limit);
  const [customers, total] = await Promise.all([
    User.find(query).sort({ createdAt: -1 }).skip((pageNum - 1) * limitNum).limit(limitNum),
    User.countDocuments(query),
  ]);

  const withStats = await Promise.all(
    customers.map(async (c) => {
      const orders = await Order.find({ user: c._id, paymentStatus: "paid" });
      const totalSpent = orders.reduce((sum, o) => sum + o.total, 0);
      return { ...c.toObject(), orderCount: orders.length, totalSpent };
    })
  );

  res.json({ success: true, customers: withStats, pagination: { total, page: pageNum, pages: Math.ceil(total / limitNum) } });
});

export const getCustomer = catchAsync(async (req, res) => {
  const customer = await User.findOne({ _id: req.params.id, role: "customer" });
  if (!customer) throw new ApiError(404, "Customer not found.");
  const [orders, addresses, wishlist, reviews] = await Promise.all([
    Order.find({ user: customer._id }).sort({ createdAt: -1 }),
    Address.find({ user: customer._id }),
    Wishlist.findOne({ user: customer._id }).populate("products", "name images price"),
    Review.find({ user: customer._id }).populate("product", "name"),
  ]);
  res.json({ success: true, customer, orders, addresses, wishlist, reviews });
});

export const updateCustomerStatus = catchAsync(async (req, res) => {
  const customer = await User.findOneAndUpdate(
    { _id: req.params.id, role: "customer" },
    { status: req.body.status },
    { new: true }
  );
  if (!customer) throw new ApiError(404, "Customer not found.");
  res.json({ success: true, customer });
});
