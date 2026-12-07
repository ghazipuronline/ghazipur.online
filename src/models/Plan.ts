import mongoose, { Schema, Document, Model } from "mongoose";

export type PlanType = "FREE" | "ONE_TIME" | "MONTHLY" | "YEARLY" | "LIFETIME" | "CUSTOM";

export interface IPlan extends Document {
  name: string;
  type: PlanType;
  price: number;
  discountPrice?: number;
  durationDays?: number | null;
  listingLimit: number;
  mediaLimit: number;
  isFeatured: boolean;
  districtScope: string[];
  isActive: boolean;
  createdAt: Date;
}

const PlanSchema = new Schema<IPlan>(
  {
    name: { type: String, required: true },
    type: {
      type: String,
      enum: ["FREE", "ONE_TIME", "MONTHLY", "YEARLY", "LIFETIME", "CUSTOM"],
      default: "MONTHLY",
    },
    price: { type: Number, required: true, default: 0 },
    discountPrice: { type: Number },
    durationDays: { type: Number, default: 365 },
    listingLimit: { type: Number, default: 1 },
    mediaLimit: { type: Number, default: 5 },
    isFeatured: { type: Boolean, default: false },
    districtScope: { type: [String], default: [] },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Plan: Model<IPlan> =
  mongoose.models.Plan || mongoose.model<IPlan>("Plan", PlanSchema);
