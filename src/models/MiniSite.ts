import mongoose, { Schema, type Model, type Types } from "mongoose";

import type { MiniSiteDetails } from "@/lib/mini-site";

interface MiniSiteRecord {
  _id: string;
  name: string;
  businessId?: Types.ObjectId;
  details?: MiniSiteDetails;
  published: boolean;
  createdAt: Date;
}

const miniSiteSchema = new Schema<MiniSiteRecord>({
  _id: { type: String, required: true },
  name: { type: String, required: true },
  businessId: { type: Schema.Types.ObjectId, ref: "Business" },
  details: { type: Schema.Types.Mixed },
  published: { type: Boolean, default: false },
}, { timestamps: true });

export const MiniSite: Model<MiniSiteRecord> =
  mongoose.models.MiniSite || mongoose.model<MiniSiteRecord>("MiniSite", miniSiteSchema);
