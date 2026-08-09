import Review from "../models/Review.js";
import Product from "../models/Product.js";
import { ApiError } from "../utils/ApiError.js";
import { catchAsync } from "../utils/catchAsync.js";
import { createNotification } from "../utils/notify.js";
import { logActivity } from "../utils/logActivity.js";

async function recalcProductRating(productId) {
  const stats = await Review.aggregate([
    { $match: { product: productId, status: "approved" } },
    { $group: { _id: "$product", avg: { $avg: "$rating" }, count: { $sum: 1 } } },
  ]);
  const { avg = 0, count = 0 } = stats[0] || {};
  await Product.findByIdAndUpdate(productId, { ratingAvg: Math.round(avg * 10) / 10, ratingCount: count });
}

export const getFeaturedReviews = catchAsync(async (req, res) => {
  const reviews = await Review.find({ status: "approved", featured: true })
    .populate("user", "name avatar")
    .populate("product", "name slug")
    .sort({ createdAt: -1 })
    .limit(9);
  res.json({ success: true, reviews });
});

export const getProductReviews = catchAsync(async (req, res) => {
  const reviews = await Review.find({ product: req.params.productId, status: "approved" })
    .populate("user", "name avatar")
    .sort({ createdAt: -1 });
  res.json({ success: true, reviews });
});

export const createReview = catchAsync(async (req, res) => {
  const { productId, rating, title, comment } = req.body;
  const existing = await Review.findOne({ product: productId, user: req.user._id });
  if (existing) throw new ApiError(400, "You have already reviewed this product.");
  const review = await Review.create({ product: productId, user: req.user._id, rating, title, comment });
  await createNotification({
    type: "new-review",
    title: "New product review",
    message: `${req.user.name} left a ${rating}-star review.`,
  });
  res.status(201).json({ success: true, review });
});

export const getAllReviews = catchAsync(async (req, res) => {
  const { status } = req.query;
  const query = status && status !== "all" ? { status } : {};
  const reviews = await Review.find(query)
    .populate("user", "name email avatar")
    .populate("product", "name images slug")
    .sort({ createdAt: -1 });
  res.json({ success: true, reviews });
});

export const updateReviewStatus = catchAsync(async (req, res) => {
  const { status, featured } = req.body;
  const review = await Review.findById(req.params.id);
  if (!review) throw new ApiError(404, "Review not found.");
  if (status) review.status = status;
  if (typeof featured === "boolean") review.featured = featured;
  await review.save();
  await recalcProductRating(review.product);
  await logActivity(req, { action: "Review updated", description: `Review ${status || ""} for product` });
  res.json({ success: true, review });
});

export const deleteReview = catchAsync(async (req, res) => {
  const review = await Review.findByIdAndDelete(req.params.id);
  if (!review) throw new ApiError(404, "Review not found.");
  await recalcProductRating(review.product);
  await logActivity(req, { action: "Review deleted", description: "Deleted a product review" });
  res.json({ success: true, message: "Review deleted." });
});
