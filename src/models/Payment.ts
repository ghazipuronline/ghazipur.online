import mongoose, { Schema, Document, Model, Types } from "mongoose";

export interface IPayment extends Document {
  businessId: Types.ObjectId;
  sellerId: Types.ObjectId;
  planId: Types.ObjectId;
  amount: number;
  gatewayRef?: string;
  launchVerified?: boolean;
  mode: string;
  status: "PENDING" | "SUCCESS" | "FAILED" | "REFUNDED" | "CANCELLED";
  invoiceNumber: string;
  adminNote?: string;
  createdAt: Date;
}

const PaymentSchema = new Schema<IPayment>(
  {
    businessId: { type: Schema.Types.ObjectId, ref: "Business", required: true },
    sellerId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    planId: { type: Schema.Types.ObjectId, ref: "Plan", required: true },
    amount: { type: Number, required: true },
    gatewayRef: { type: String, index: true },
    launchVerified: { type: Boolean },
    mode: { type: String, default: "RAZORPAY" },
    status: {
      type: String,
      enum: ["PENDING", "SUCCESS", "FAILED", "REFUNDED", "CANCELLED"],
      default: "PENDING",
    },
    invoiceNumber: { type: String, required: true, unique: true },
    adminNote: { type: String },
  },
  { timestamps: true }
);

PaymentSchema.index({ planId: 1, launchVerified: 1, status: 1, amount: 1, businessId: 1 });

export const Payment: Model<IPayment> =
  mongoose.models.Payment || mongoose.model<IPayment>("Payment", PaymentSchema);
