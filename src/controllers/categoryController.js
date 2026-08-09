import Category from "../models/Category.js";
import Product from "../models/Product.js";
import { ApiError } from "../utils/ApiError.js";
import { catchAsync } from "../utils/catchAsync.js";
import { logActivity } from "../utils/logActivity.js";

export const getCategories = catchAsync(async (req, res) => {
  const categories = await Category.find(req.query.admin ? {} : { status: "active" }).sort({ order: 1, name: 1 });
  const counts = await Product.aggregate([{ $group: { _id: "$category", count: { $sum: 1 } } }]);
  const countMap = Object.fromEntries(counts.map((c) => [String(c._id), c.count]));
  res.json({
    success: true,
    categories: categories.map((c) => ({ ...c.toObject(), productCount: countMap[String(c._id)] || 0 })),
  });
});

export const getCategory = catchAsync(async (req, res) => {
  const category = await Category.findOne({ slug: req.params.slug });
  if (!category) throw new ApiError(404, "Category not found.");
  res.json({ success: true, category });
});

export const createCategory = catchAsync(async (req, res) => {
  const category = await Category.create(req.body);
  await logActivity(req, { action: "Category created", description: `Created category "${category.name}"` });
  res.status(201).json({ success: true, category });
});

export const updateCategory = catchAsync(async (req, res) => {
  const category = await Category.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!category) throw new ApiError(404, "Category not found.");
  await logActivity(req, { action: "Category edited", description: `Edited category "${category.name}"` });
  res.json({ success: true, category });
});

export const deleteCategory = catchAsync(async (req, res) => {
  const inUse = await Product.countDocuments({ category: req.params.id });
  if (inUse > 0) throw new ApiError(400, `Cannot delete: ${inUse} product(s) use this category.`);
  const category = await Category.findByIdAndDelete(req.params.id);
  if (!category) throw new ApiError(404, "Category not found.");
  await logActivity(req, { action: "Category deleted", description: `Deleted category "${category.name}"` });
  res.json({ success: true, message: "Category deleted." });
});
