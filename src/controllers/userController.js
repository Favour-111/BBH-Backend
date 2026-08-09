import User from "../models/User.js";
import { ApiError } from "../utils/ApiError.js";
import { catchAsync } from "../utils/catchAsync.js";
import { logActivity } from "../utils/logActivity.js";

const ADMIN_ROLES = ["super_admin", "store_manager", "content_manager", "support_staff"];

export const getAdminUsers = catchAsync(async (req, res) => {
  const users = await User.find({ role: { $in: ADMIN_ROLES } }).sort({ createdAt: -1 });
  res.json({ success: true, users });
});

export const createAdminUser = catchAsync(async (req, res) => {
  const { name, email, password, role, avatar } = req.body;
  if (!ADMIN_ROLES.includes(role)) throw new ApiError(400, "Invalid admin role.");
  const exists = await User.findOne({ email: email.toLowerCase() });
  if (exists) throw new ApiError(400, "A user with this email already exists.");
  const user = await User.create({ name, email, password, role, avatar });
  await logActivity(req, { action: "Admin user created", description: `Created ${role} account for ${email}` });
  const obj = user.toObject();
  delete obj.password;
  res.status(201).json({ success: true, user: obj });
});

export const updateAdminUser = catchAsync(async (req, res) => {
  const { name, role, status, avatar } = req.body;
  if (role && !ADMIN_ROLES.includes(role)) throw new ApiError(400, "Invalid admin role.");
  const user = await User.findOneAndUpdate(
    { _id: req.params.id, role: { $in: ADMIN_ROLES } },
    { $set: { ...(name && { name }), ...(role && { role }), ...(status && { status }), ...(avatar && { avatar }) } },
    { new: true, runValidators: true }
  );
  if (!user) throw new ApiError(404, "Admin user not found.");
  await logActivity(req, { action: "Admin user updated", description: `Updated ${user.email}` });
  res.json({ success: true, user });
});

export const deleteAdminUser = catchAsync(async (req, res) => {
  if (String(req.admin._id) === req.params.id) throw new ApiError(400, "You cannot delete your own account.");
  const user = await User.findOneAndDelete({ _id: req.params.id, role: { $in: ADMIN_ROLES } });
  if (!user) throw new ApiError(404, "Admin user not found.");
  await logActivity(req, { action: "Admin user deleted", description: `Deleted ${user.email}` });
  res.json({ success: true, message: "Admin user removed." });
});
