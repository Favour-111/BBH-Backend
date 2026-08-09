import ActivityLog from "../models/ActivityLog.js";

export async function logActivity(req, { action, description = "" }) {
  try {
    await ActivityLog.create({
      user: req.admin?._id,
      userName: req.admin?.name || "System",
      action,
      description,
      ip: req.ip,
      device: req.headers["user-agent"] || "",
    });
  } catch (err) {
    console.error("Failed to log activity:", err.message);
  }
}
