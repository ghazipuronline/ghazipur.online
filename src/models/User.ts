import mongoose, { Schema, Document, Model } from "mongoose";

export type UserRole = "VISITOR" | "SELLER" | "STAFF" | "SEO_OPERATOR" | "SUPER_ADMIN";

export interface IUser extends Document {
  name: string;
  email: string;
  phone: string;
  passwordHash: string;
  passwordChangedAt?: Date;
  role: UserRole;
  emailVerified?: Date;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: { type: String, required: true },
    passwordHash: { type: String, required: true },
    passwordChangedAt: Date,
    role: {
      type: String,
      enum: ["VISITOR", "SELLER", "STAFF", "SEO_OPERATOR", "SUPER_ADMIN"],
      default: "SELLER",
    },
    emailVerified: { type: Date },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const User: Model<IUser> =
  mongoose.models.User || mongoose.model<IUser>("User", UserSchema);
