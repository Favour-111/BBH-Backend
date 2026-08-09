import mongoose from "mongoose";

const messageSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, default: "" },
    type: {
      type: String,
      enum: ["general", "makeup-booking", "content-creation", "brand-collaboration", "customer-support"],
      default: "general",
    },
    subject: { type: String, default: "" },
    message: { type: String, required: true },
    status: { type: String, enum: ["unread", "read", "replied", "archived"], default: "unread" },
    adminNotes: { type: String, default: "" },
    reply: { type: String, default: "" },
    repliedAt: { type: Date },
  },
  { timestamps: true }
);

export default mongoose.model("Message", messageSchema);
