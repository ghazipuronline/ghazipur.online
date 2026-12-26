import mongoose, { Schema, Document, Model } from "mongoose";

export const OTP_PURPOSES = ["REGISTER", "LOGIN", "RESET"] as const;
export type OtpPurpose = (typeof OTP_PURPOSES)[number];

export interface IEmailOtp extends Document {
  email: string;
  codeHash: string;
  expiresAt: Date;
  attempts: number;
  purpose: OtpPurpose;
  binding?: string;
  createdAt: Date;
}

const EmailOtpSchema = new Schema<IEmailOtp>({
  email: { type: String, required: true, lowercase: true, index: true },
  codeHash: { type: String, required: true },
  expiresAt: { type: Date, required: true, index: { expires: 0 } },
  attempts: { type: Number, default: 0 },
  purpose: { type: String, enum: OTP_PURPOSES, default: "REGISTER", index: true },
  binding: String,
  createdAt: { type: Date, default: Date.now },
});

export const EmailOtp: Model<IEmailOtp> =
  mongoose.models.EmailOtp || mongoose.model<IEmailOtp>("EmailOtp", EmailOtpSchema);
