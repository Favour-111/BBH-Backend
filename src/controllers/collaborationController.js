import Collaboration from "../models/Collaboration.js";
import { ApiError } from "../utils/ApiError.js";
import { catchAsync } from "../utils/catchAsync.js";
import { createNotification } from "../utils/notify.js";
import { logActivity } from "../utils/logActivity.js";

export const createCollaboration = catchAsync(async (req, res) => {
  const collab = await Collaboration.create(req.body);
  await createNotification({
    type: "new-collaboration",
    title: "New brand collaboration request",
    message: `${collab.brand} wants to collaborate.`,
    link: `/admin/collaborations/${collab._id}`,
  });
  res.status(201).json({ success: true, collaboration: collab, message: "Thanks for reaching out! We'll respond within 24 hours." });
});

export const getCollaborations = catchAsync(async (req, res) => {
  const { status } = req.query;
  const query = status && status !== "all" ? { status } : {};
  const collaborations = await Collaboration.find(query).sort({ createdAt: -1 });
  res.json({ success: true, collaborations });
});

export const updateCollaboration = catchAsync(async (req, res) => {
  const collab = await Collaboration.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!collab) throw new ApiError(404, "Collaboration not found.");
  await logActivity(req, { action: "Collaboration updated", description: `${collab.brand} - ${collab.status}` });
  res.json({ success: true, collaboration: collab });
});

export const deleteCollaboration = catchAsync(async (req, res) => {
  const collab = await Collaboration.findByIdAndDelete(req.params.id);
  if (!collab) throw new ApiError(404, "Collaboration not found.");
  res.json({ success: true, message: "Collaboration request deleted." });
});
