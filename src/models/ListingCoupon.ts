import mongoose, { Schema, type Model } from "mongoose";

interface Coupon {
  _id: string;
  discount: number;
  active: boolean;
  expiresAt?: Date | null;
  limit: number;
  used: number;
}

const schema = new Schema<Coupon>({
  _id: { type: String, required: true },
  discount: { type: Number, required: true, enum: [10, 20, 50, 100] },
  active: { type: Boolean, default: true },
  expiresAt: Date,
  limit: { type: Number, required: true, min: 1 },
  used: { type: Number, default: 0 },
}, { timestamps: true });

export const ListingCoupon: Model<Coupon> = mongoose.models.ListingCoupon || mongoose.model<Coupon>("ListingCoupon", schema);
