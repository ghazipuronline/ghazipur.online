import mongoose, { Schema, Document, Model } from "mongoose";

export interface ILocality {
  name: string;
  nameHi?: string;
  slug: string;
  pincode?: string;
}

export interface IDistrict extends Document {
  name: string;
  nameHi?: string;
  slug: string;
  domain: string;
  isActive: boolean;
  seoTitle?: string;
  seoDesc?: string;
  localities: ILocality[];
  createdAt: Date;
  updatedAt: Date;
}

const LocalitySchema = new Schema<ILocality>({
  name: { type: String, required: true },
  nameHi: { type: String },
  slug: { type: String, required: true },
  pincode: { type: String },
});

const DistrictSchema = new Schema<IDistrict>(
  {
    name: { type: String, required: true },
    nameHi: { type: String },
    slug: { type: String, required: true, unique: true },
    domain: { type: String, required: true, unique: true, lowercase: true, trim: true },
    isActive: { type: Boolean, default: true },
    seoTitle: { type: String },
    seoDesc: { type: String },
    localities: { type: [LocalitySchema], default: [] },
  },
  { timestamps: true }
);

export const District: Model<IDistrict> =
  mongoose.models.District || mongoose.model<IDistrict>("District", DistrictSchema);
