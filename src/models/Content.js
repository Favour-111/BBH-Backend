import mongoose from "mongoose";

const contentSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    platform: { type: String, enum: ["instagram", "tiktok", "youtube"], required: true },
    accountType: { type: String, enum: ["jewelry", "creator"], default: "creator" },
    url: { type: String, required: true },
    thumbnail: { type: String, default: "" },
    video: { type: String, default: "" },
    caption: { type: String, default: "" },
    category: {
      type: String,
      enum: ["jewelry", "creator", "beauty-makeup", "lifestyle", "business", "tips"],
      default: "creator",
    },
    likes: { type: Number, default: 0 },
    comments: { type: Number, default: 0 },
    views: { type: Number, default: 0 },
    publishedAt: { type: Date, default: Date.now },
    featured: { type: Boolean, default: false },
    status: { type: String, enum: ["published", "draft"], default: "published" },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

contentSchema.pre("validate", function (next) {
  if (!this.thumbnail && !this.video) {
    const err = new Error("Add either a thumbnail image or a video URL.");
    err.statusCode = 400;
    return next(err);
  }
  next();
});

export default mongoose.model("Content", contentSchema);
