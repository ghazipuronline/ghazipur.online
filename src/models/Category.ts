import mongoose, { Schema, Document, Model, Types } from "mongoose";

export interface ICategory extends Document {
  name: string;
  nameHi?: string;
  slug: string;
  icon?: string;
  parentId?: Types.ObjectId | null;
  requiredFields?: Record<string, unknown>;
  isActive: boolean;
  sortOrder: number;
}

const CategorySchema = new Schema<ICategory>({
  name: { type: String, required: true },
  nameHi: { type: String },
  slug: { type: String, required: true, unique: true },
  icon: { type: String },
  parentId: { type: Schema.Types.ObjectId, ref: "Category", default: null },
  requiredFields: { type: Schema.Types.Mixed },
  isActive: { type: Boolean, default: true },
  sortOrder: { type: Number, default: 0 },
});

export const Category: Model<ICategory> =
  mongoose.models.Category || mongoose.model<ICategory>("Category", CategorySchema);
