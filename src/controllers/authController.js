import crypto from "crypto";
import User from "../models/User.js";
import Wishlist from "../models/Wishlist.js";
import { ApiError } from "../utils/ApiError.js";
import { catchAsync } from "../utils/catchAsync.js";
import { signCustomerToken, signAdminToken } from "../utils/tokens.js";
import { sendEmail } from "../utils/email.js";
import { createNotification } from "../utils/notify.js";

const cookieOpts = (days) => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  maxAge: days * 24 * 60 * 60 * 1000,
});

function sanitizeUser(user) {
  const obj = user.toObject();
  delete obj.password;
  return obj;
}

export const register = catchAsync(async (req, res) => {
  const { name, email, password, phone } = req.body;
  if (!name || !email || !password) throw new ApiError(400, "Name, email and password are required.");
  const exists = await User.findOne({ email: email.toLowerCase() });
  if (exists) throw new ApiError(400, "An account with this email already exists.");

  const user = await User.create({ name, email, password, phone });
  await Wishlist.create({ user: user._id, products: [] });

  const token = signCustomerToken(user);
  res.cookie("luxeora_token", token, cookieOpts(7));
  await createNotification({
    type: "new-customer",
    title: "New customer registered",
    message: `${user.name} just created an account.`,
  });
  res.status(201).json({ success: true, token, user: sanitizeUser(user) });
});

export const login = catchAsync(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email: email?.toLowerCase() }).select("+password");
  if (!user || user.role !== "customer" || !(await user.comparePassword(password))) {
    throw new ApiError(401, "Invalid email or password.");
  }
  const token = signCustomerToken(user);
  res.cookie("luxeora_token", token, cookieOpts(7));
  res.json({ success: true, token, user: sanitizeUser(user) });
});

export const logout = catchAsync(async (req, res) => {
  res.clearCookie("luxeora_token");
  res.json({ success: true, message: "Logged out." });
});

export const getMe = catchAsync(async (req, res) => {
  res.json({ success: true, user: sanitizeUser(req.user) });
});

export const updateMe = catchAsync(async (req, res) => {
  const { name, phone, avatar } = req.body;
  const user = await User.findByIdAndUpdate(
    req.user._id,
    { $set: { ...(name && { name }), ...(phone && { phone }), ...(avatar && { avatar }) } },
    { new: true, runValidators: true }
  );
  res.json({ success: true, user: sanitizeUser(user) });
});

export const changePassword = catchAsync(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select("+password");
  if (!(await user.comparePassword(currentPassword))) throw new ApiError(400, "Current password is incorrect.");
  user.password = newPassword;
  await user.save();
  res.json({ success: true, message: "Password updated successfully." });
});

export const forgotPassword = catchAsync(async (req, res) => {
  const user = await User.findOne({ email: req.body.email?.toLowerCase() });
  if (!user) {
    return res.json({ success: true, message: "If that email exists, a reset link has been sent." });
  }
  const resetToken = crypto.randomBytes(32).toString("hex");
  user.resetPasswordToken = crypto.createHash("sha256").update(resetToken).digest("hex");
  user.resetPasswordExpires = Date.now() + 60 * 60 * 1000;
  await user.save({ validateBeforeSave: false });

  const resetUrl = `${process.env.CLIENT_URL}/reset-password/${resetToken}`;
  await sendEmail({
    to: user.email,
    subject: "Reset your Beauty by Horbah's password",
    html: `<p>Hi ${user.name},</p><p>Click <a href="${resetUrl}">here</a> to reset your password. This link expires in 1 hour.</p>`,
  });
  res.json({ success: true, message: "If that email exists, a reset link has been sent." });
});

export const resetPassword = catchAsync(async (req, res) => {
  const hashed = crypto.createHash("sha256").update(req.params.token).digest("hex");
  const user = await User.findOne({
    resetPasswordToken: hashed,
    resetPasswordExpires: { $gt: Date.now() },
  });
  if (!user) throw new ApiError(400, "Reset link is invalid or has expired.");
  user.password = req.body.password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpires = undefined;
  await user.save();
  res.json({ success: true, message: "Password reset successfully. You can now log in." });
});

// --- Admin auth ---

export const adminLogin = catchAsync(async (req, res) => {
  const { email, password } = req.body;
  const admin = await User.findOne({ email: email?.toLowerCase() }).select("+password");
  if (!admin || admin.role === "customer" || !(await admin.comparePassword(password))) {
    throw new ApiError(401, "Invalid admin credentials.");
  }
  if (admin.status !== "active") throw new ApiError(403, "This admin account is suspended.");
  const token = signAdminToken(admin);
  res.cookie("luxeora_admin_token", token, cookieOpts(1));
  res.json({ success: true, token, admin: sanitizeUser(admin) });
});

export const adminLogout = catchAsync(async (req, res) => {
  res.clearCookie("luxeora_admin_token");
  res.json({ success: true, message: "Logged out." });
});

export const getAdminMe = catchAsync(async (req, res) => {
  res.json({ success: true, admin: sanitizeUser(req.admin) });
});
