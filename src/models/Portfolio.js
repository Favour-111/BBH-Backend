import mongoose from "mongoose";

const portfolioSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    category: {
      type: String,
      enum: ["makeup", "jewelry", "content", "campaigns"],
      required: true,
    },
    client: { type: String, default: "" },
    platform: { type: String, enum: ["tiktok", "instagram"], required: true },
    url: { type: String, required: true },
    thumbnail: { type: String, required: true },
    caption: { type: String, default: "" },
    date: { type: Date, default: Date.now },
    featured: { type: Boolean, default: false },
    status: { type: String, enum: ["published", "draft"], default: "published" },
  },
  { timestamps: true }
);

export default mongoose.model("Portfolio", portfolioSchema);
