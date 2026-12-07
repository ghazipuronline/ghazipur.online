import mongoose, { Schema, Model } from "mongoose";

/** Single document (key "main") holding every editable piece of website content. */
interface ISiteSettings { key: string; content: Record<string, unknown>; updatedBy?: string }

const SiteSettingsSchema = new Schema<ISiteSettings>(
  { key: { type: String, required: true, unique: true }, content: { type: Schema.Types.Mixed, default: {} }, updatedBy: { type: String } },
  { timestamps: true, minimize: false }
);

export const SiteSettings: Model<ISiteSettings> = mongoose.models.SiteSettings || mongoose.model<ISiteSettings>("SiteSettings", SiteSettingsSchema);
