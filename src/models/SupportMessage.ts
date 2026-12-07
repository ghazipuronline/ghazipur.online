import mongoose, { Schema, Model } from "mongoose";

interface ISupportMessage { createdAt?: Date; name: string; email?: string; phone?: string; topic: string; message: string; status: "NEW" | "RESOLVED"; ip?: string }

const SupportMessageSchema = new Schema<ISupportMessage>(
  {
    name: { type: String, required: true },
    email: { type: String },
    phone: { type: String },
    topic: { type: String, default: "General" },
    message: { type: String, required: true },
    status: { type: String, enum: ["NEW", "RESOLVED"], default: "NEW", index: true },
    ip: { type: String },
  },
  { timestamps: true }
);

export const SupportMessage: Model<ISupportMessage> = mongoose.models.SupportMessage || mongoose.model<ISupportMessage>("SupportMessage", SupportMessageSchema);
