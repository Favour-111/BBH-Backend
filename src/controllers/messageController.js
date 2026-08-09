import Message from "../models/Message.js";
import { ApiError } from "../utils/ApiError.js";
import { catchAsync } from "../utils/catchAsync.js";
import { createNotification } from "../utils/notify.js";
import { logActivity } from "../utils/logActivity.js";

export const createMessage = catchAsync(async (req, res) => {
  const message = await Message.create(req.body);
  await createNotification({
    type: "new-message",
    title: "New message received",
    message: `${message.name}: ${message.subject || message.type}`,
    link: `/admin/messages/${message._id}`,
  });
  res.status(201).json({ success: true, message: "Your message has been sent. We'll respond soon!" });
});

export const getMessages = catchAsync(async (req, res) => {
  const { status, type } = req.query;
  const query = {};
  if (status && status !== "all") query.status = status;
  if (type && type !== "all") query.type = type;
  const messages = await Message.find(query).sort({ createdAt: -1 });
  res.json({ success: true, messages });
});

export const updateMessage = catchAsync(async (req, res) => {
  const updates = { ...req.body };
  if (updates.reply) {
    updates.status = "replied";
    updates.repliedAt = new Date();
  }
  const message = await Message.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true });
  if (!message) throw new ApiError(404, "Message not found.");
  await logActivity(req, { action: "Message updated", description: `Message from ${message.name} - ${message.status}` });
  res.json({ success: true, message });
});

export const deleteMessage = catchAsync(async (req, res) => {
  const message = await Message.findByIdAndDelete(req.params.id);
  if (!message) throw new ApiError(404, "Message not found.");
  res.json({ success: true, message: "Message deleted." });
});
