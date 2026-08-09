import mongoose from "mongoose";

const shippingZoneSchema = new mongoose.Schema(
  {
    state: { type: String, required: true, unique: true },
    fee: { type: Number, required: true, default: 2000 },
    estimatedDays: { type: String, default: "1-3 days" },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model("ShippingZone", shippingZoneSchema);
