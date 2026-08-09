import Notification from "../models/Notification.js";

export async function createNotification({ type, title, message = "", link = "" }) {
  try {
    return await Notification.create({ type, title, message, link });
  } catch (err) {
    console.error("Failed to create notification:", err.message);
  }
}
