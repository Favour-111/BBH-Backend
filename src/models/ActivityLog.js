import mongoose from "mongoose";

const activityLogSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    userName: { type: String, default: "" },
    action: { type: String, required: true },
    description: { type: String, default: "" },
    ip: { type: String, default: "" },
    device: { type: String, default: "" },
  },
  { timestamps: true }
);

export default mongoose.model("ActivityLog", activityLogSchema);
