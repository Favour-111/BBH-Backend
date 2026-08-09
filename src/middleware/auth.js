import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { ApiError } from "../utils/ApiError.js";
import { catchAsync } from "../utils/catchAsync.js";

function getTokenFromReq(req, cookieName) {
  const header = req.headers.authorization;
  if (header && header.startsWith("Bearer ")) return header.split(" ")[1];
  if (req.cookies?.[cookieName]) return req.cookies[cookieName];
  return null;
}

export const protectCustomer = catchAsync(async (req, res, next) => {
  const token = getTokenFromReq(req, "luxeora_token");
  if (!token) throw new ApiError(401, "Please log in to continue.");
  const decoded = jwt.verify(token, process.env.JWT_SECRET);
  const user = await User.findById(decoded.id);
  if (!user || user.status !== "active") throw new ApiError(401, "Session invalid. Please log in again.");
  req.user = user;
  next();
});

export const optionalCustomer = catchAsync(async (req, res, next) => {
  const token = getTokenFromReq(req, "luxeora_token");
  if (!token) return next();
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);
    if (user) req.user = user;
  } catch {
    // ignore invalid token for optional auth
  }
  next();
});

export const protectAdmin = catchAsync(async (req, res, next) => {
  const token = getTokenFromReq(req, "luxeora_admin_token");
  if (!token) throw new ApiError(401, "Admin session required.");
  const decoded = jwt.verify(token, process.env.ADMIN_JWT_SECRET);
  const admin = await User.findById(decoded.id);
  if (!admin || admin.role === "customer" || admin.status !== "active") {
    throw new ApiError(401, "Admin session invalid.");
  }
  req.admin = admin;
  next();
});

export const restrictTo =
  (...roles) =>
  (req, res, next) => {
    if (!roles.includes(req.admin.role)) {
      throw new ApiError(403, "You do not have permission to perform this action.");
    }
    next();
  };

export const ROLE_PERMISSIONS = {
  super_admin: ["*"],
  store_manager: ["products", "categories", "orders", "customers", "coupons", "reviews", "shipping"],
  content_manager: ["portfolio", "content", "socials", "settings"],
  support_staff: ["orders", "customers", "messages", "bookings"],
};
