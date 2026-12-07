import mongoose, { Schema, Document, Model } from "mongoose";

export interface IEmailOtp extends Document {
  email: string;
  codeHash: string;
  expiresAt: Date;
  attempts: number;
  purpose: "REGISTER" | "LOGIN";
  createdAt: Date;
}

const EmailOtpSchema = new Schema<IEmailOtp>({
  email: { type: String, required: true, lowercase: true, index: true },
  codeHash: { type: String, required: true },
  expiresAt: { type: Date, required: true, index: { expires: 0 } },
  attempts: { type: Number, default: 0 },
  purpose: { type: String, enum: ["REGISTER", "LOGIN"], default: "REGISTER", index: true },
  createdAt: { type: Date, default: Date.now },
});

export const EmailOtp: Model<IEmailOtp> =
  mongoose.models.EmailOtp || mongoose.model<IEmailOtp>("EmailOtp", EmailOtpSchema);
