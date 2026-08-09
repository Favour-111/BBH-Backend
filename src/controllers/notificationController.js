import Notification from "../models/Notification.js";
import { catchAsync } from "../utils/catchAsync.js";

export const getNotifications = catchAsync(async (req, res) => {
  const notifications = await Notification.find().sort({ createdAt: -1 }).limit(50);
  const unreadCount = await Notification.countDocuments({ read: false });
  res.json({ success: true, notifications, unreadCount });
});

export const markAsRead = catchAsync(async (req, res) => {
  const notification = await Notification.findByIdAndUpdate(req.params.id, { read: true }, { new: true });
  res.json({ success: true, notification });
});

export const markAllAsRead = catchAsync(async (req, res) => {
  await Notification.updateMany({ read: false }, { read: true });
  res.json({ success: true, message: "All notifications marked as read." });
});

export const deleteNotification = catchAsync(async (req, res) => {
  await Notification.findByIdAndDelete(req.params.id);
  res.json({ success: true, message: "Notification deleted." });
});
