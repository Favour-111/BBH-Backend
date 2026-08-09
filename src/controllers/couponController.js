import Coupon from "../models/Coupon.js";
import { ApiError } from "../utils/ApiError.js";
import { catchAsync } from "../utils/catchAsync.js";
import { logActivity } from "../utils/logActivity.js";

export const validateCoupon = catchAsync(async (req, res) => {
  const { code, subtotal } = req.query;
  const coupon = await Coupon.findOne({ code: code?.toUpperCase(), status: "active" });
  if (!coupon) throw new ApiError(404, "Invalid coupon code.");
  if (coupon.expiryDate < new Date()) throw new ApiError(400, "This coupon has expired.");
  if (Number(subtotal) < coupon.minOrder) {
    throw new ApiError(400, `Minimum order of ₦${coupon.minOrder.toLocaleString()} required.`);
  }
  res.json({ success: true, coupon });
});

export const getCoupons = catchAsync(async (req, res) => {
  const coupons = await Coupon.find().sort({ createdAt: -1 });
  res.json({ success: true, coupons });
});

export const createCoupon = catchAsync(async (req, res) => {
  const coupon = await Coupon.create(req.body);
  await logActivity(req, { action: "Coupon created", description: `Created coupon "${coupon.code}"` });
  res.status(201).json({ success: true, coupon });
});

export const updateCoupon = catchAsync(async (req, res) => {
  const coupon = await Coupon.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!coupon) throw new ApiError(404, "Coupon not found.");
  await logActivity(req, { action: "Coupon updated", description: `Updated coupon "${coupon.code}"` });
  res.json({ success: true, coupon });
});

export const deleteCoupon = catchAsync(async (req, res) => {
  const coupon = await Coupon.findByIdAndDelete(req.params.id);
  if (!coupon) throw new ApiError(404, "Coupon not found.");
  await logActivity(req, { action: "Coupon deleted", description: `Deleted coupon "${coupon.code}"` });
  res.json({ success: true, message: "Coupon deleted." });
});
