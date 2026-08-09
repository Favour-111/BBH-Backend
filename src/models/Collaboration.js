import mongoose from "mongoose";

const collaborationSchema = new mongoose.Schema(
  {
    brand: { type: String, required: true },
    contactPerson: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, default: "" },
    campaign: { type: String, default: "" },
    budget: { type: String, default: "" },
    socialHandle: { type: String, default: "" },
    description: { type: String, default: "" },
    status: { type: String, enum: ["new", "reviewing", "accepted", "rejected", "completed"], default: "new" },
    adminNotes: { type: String, default: "" },
  },
  { timestamps: true }
);

export default mongoose.model("Collaboration", collaborationSchema);
