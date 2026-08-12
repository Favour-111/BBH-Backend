import Content from "../models/Content.js";
import { ApiError } from "../utils/ApiError.js";
import { catchAsync } from "../utils/catchAsync.js";
import { logActivity } from "../utils/logActivity.js";
import { fetchOEmbed } from "../utils/oembed.js";
import { mirrorImageToLocal } from "../utils/mediaMirror.js";

export const resolveContentPreview = catchAsync(async (req, res) => {
  const { url, platform } = req.query;
  try {
    const preview = await fetchOEmbed(url, platform);
    if (preview.thumbnail) {
      try {
        preview.thumbnail = await mirrorImageToLocal(preview.thumbnail);
      } catch {
        // Mirroring failed (network hiccup, etc.) — fall back to the platform's URL.
        // It'll work immediately but may expire later; better than blocking the fetch.
      }
    }
    res.json({ success: true, ...preview });
  } catch (err) {
    throw new ApiError(400, err.message);
  }
});

export const getContent = catchAsync(async (req, res) => {
  const { platform, category, accountType, admin, limit } = req.query;
  const query = admin ? {} : { status: "published" };
  if (platform) query.platform = platform;
  if (category) query.category = category;
  if (accountType) query.accountType = accountType;
  let q = Content.find(query).sort({ order: 1, publishedAt: -1 });
  if (limit) q = q.limit(Number(limit));
  const items = await q;
  res.json({ success: true, items });
});

export const createContent = catchAsync(async (req, res) => {
  const item = await Content.create(req.body);
  await logActivity(req, { action: "Content published", description: `Added "${item.title}"` });
  res.status(201).json({ success: true, item });
});

export const updateContent = catchAsync(async (req, res) => {
  const item = await Content.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!item) throw new ApiError(404, "Content item not found.");
  await logActivity(req, { action: "Content updated", description: `Updated "${item.title}"` });
  res.json({ success: true, item });
});

export const deleteContent = catchAsync(async (req, res) => {
  const item = await Content.findByIdAndDelete(req.params.id);
  if (!item) throw new ApiError(404, "Content item not found.");
  await logActivity(req, { action: "Content deleted", description: `Deleted "${item.title}"` });
  res.json({ success: true, message: "Content deleted." });
});
