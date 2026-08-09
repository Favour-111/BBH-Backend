import Portfolio from "../models/Portfolio.js";
import { ApiError } from "../utils/ApiError.js";
import { catchAsync } from "../utils/catchAsync.js";
import { logActivity } from "../utils/logActivity.js";

export const getPortfolio = catchAsync(async (req, res) => {
  const { category, admin } = req.query;
  const query = admin ? {} : { status: "published" };
  if (category && category !== "all") query.category = category;
  const items = await Portfolio.find(query).sort({ featured: -1, date: -1 });
  res.json({ success: true, items });
});

export const getPortfolioItem = catchAsync(async (req, res) => {
  const item = await Portfolio.findById(req.params.id);
  if (!item) throw new ApiError(404, "Portfolio item not found.");
  res.json({ success: true, item });
});

export const createPortfolioItem = catchAsync(async (req, res) => {
  const item = await Portfolio.create(req.body);
  await logActivity(req, { action: "Portfolio item created", description: `Created "${item.title}"` });
  res.status(201).json({ success: true, item });
});

export const updatePortfolioItem = catchAsync(async (req, res) => {
  const item = await Portfolio.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!item) throw new ApiError(404, "Portfolio item not found.");
  await logActivity(req, { action: "Portfolio item updated", description: `Updated "${item.title}"` });
  res.json({ success: true, item });
});

export const deletePortfolioItem = catchAsync(async (req, res) => {
  const item = await Portfolio.findByIdAndDelete(req.params.id);
  if (!item) throw new ApiError(404, "Portfolio item not found.");
  await logActivity(req, { action: "Portfolio item deleted", description: `Deleted "${item.title}"` });
  res.json({ success: true, message: "Portfolio item deleted." });
});
