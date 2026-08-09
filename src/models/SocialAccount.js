import mongoose from "mongoose";

const socialAccountSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ["jewelry", "creator"], required: true },
    platform: { type: String, enum: ["instagram", "tiktok", "youtube"], required: true },
    displayName: { type: String, default: "" },
    username: { type: String, required: true },
    url: { type: String, required: true },
    profileImage: { type: String, default: "" },
    description: { type: String, default: "" },
    followers: { type: Number, default: 0 },
    status: { type: String, enum: ["active", "inactive"], default: "active" },
  },
  { timestamps: true }
);

export default mongoose.model("SocialAccount", socialAccountSchema);
