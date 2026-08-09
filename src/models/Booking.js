import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, default: "" },
    service: {
      type: String,
      enum: ["bridal-makeup", "photoshoot-makeup", "event-makeup", "makeup-lessons", "other"],
      required: true,
    },
    preferredDate: { type: Date },
    budget: { type: String, default: "" },
    message: { type: String, default: "" },
    status: { type: String, enum: ["pending", "confirmed", "completed", "cancelled"], default: "pending" },
    adminNotes: { type: String, default: "" },
  },
  { timestamps: true }
);

export default mongoose.model("Booking", bookingSchema);
