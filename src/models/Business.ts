import mongoose, { Schema, Document, Model, Types } from "mongoose";

export type ApprovalStatus =
  | "DRAFT"
  | "PENDING_APPROVAL"
  | "CHANGES_REQUESTED"
  | "APPROVED"
  | "REJECTED"
  | "SUSPENDED";

export interface IServiceItem {
  title: string;
  description?: string;
  price?: number;
  imageUrl?: string;
}

export interface IApprovalLog {
  action: ApprovalStatus;
  reason?: string;
  adminId: Types.ObjectId;
  createdAt: Date;
}

export interface IMediaItem {
  fileId: string;
  url: string;
  type: "image" | "video";
}

export type ListingCheckout = {
  basePaise: number;
  payablePaise: number;
  coupon?: string;
  status: "AWAITING_PAYMENT" | "PENDING_VERIFICATION" | "VERIFIED" | "WAIVED" | "PROOF_REQUESTED" | "REJECTED";
  utr?: string;
  screenshot?: string;
  hasScreenshot?: boolean;
  reviewedAt?: Date;
};

export interface IBusiness extends Document {
  ownerId: Types.ObjectId;
  districtId: Types.ObjectId;
  localitySlug?: string;
  localityName?: string;
  categoryId: Types.ObjectId;
  name: string;
  slug: string;
  description?: string;
  ownerContact: string;
  publicPhone: string;
  paymentRequired?: boolean;
  checkout?: ListingCheckout;
  publicEmail?: string;
  websiteUrl?: string;
  address: string;
  pincode: string;
  openingHours?: Record<string, string>;
  weeklyOff?: string;
  yearEstablished?: number;
  logoUrl?: string;
  coverUrl?: string;
  gallery: string[];
  media: IMediaItem[];
  lat?: number;
  lng?: number;
  profilePhoto?: { fileId: string; url: string };
  socials?: { facebook?: string; instagram?: string; youtube?: string; x?: string; linkedin?: string };
  status: ApprovalStatus;
  isVerified: boolean;
  isFeatured: boolean;
  sponsoredAt?: Date;
  duplicateFlag: boolean;
  staffNotes?: string;
  callClicks: number;
  profileViews: number;
  services: IServiceItem[];
  approvals: IApprovalLog[];
  planId?: Types.ObjectId;
  planExpiresAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const ServiceItemSchema = new Schema<IServiceItem>({
  title: { type: String, required: true },
  description: { type: String },
  price: { type: Number },
  imageUrl: { type: String },
});

const ApprovalLogSchema = new Schema<IApprovalLog>({
  action: { type: String, required: true },
  reason: { type: String },
  adminId: { type: Schema.Types.ObjectId, ref: "User", required: true },
  createdAt: { type: Date, default: Date.now },
});

const MediaItemSchema = new Schema<IMediaItem>(
  { fileId: { type: String, required: true }, url: { type: String, required: true }, type: { type: String, enum: ["image", "video"], required: true } },
  { _id: false }
);

const BusinessSchema = new Schema<IBusiness>(
  {
    ownerId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    districtId: { type: Schema.Types.ObjectId, ref: "District", required: true },
    localitySlug: { type: String },
    localityName: { type: String },
    categoryId: { type: Schema.Types.ObjectId, ref: "Category", required: true },
    name: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    description: { type: String },
    ownerContact: { type: String, required: true },
    publicPhone: { type: String, required: true },
    paymentRequired: Boolean,
    checkout: { type: new Schema<ListingCheckout>({
      basePaise: Number, payablePaise: Number, coupon: String,
      status: { type: String, enum: ["AWAITING_PAYMENT", "PENDING_VERIFICATION", "VERIFIED", "WAIVED", "PROOF_REQUESTED", "REJECTED"] },
      utr: String, hasScreenshot: Boolean, screenshot: { type: String, select: false }, reviewedAt: Date,
    }, { _id: false }) },
    publicEmail: { type: String },
    websiteUrl: { type: String },
    address: { type: String, default: "" },
    pincode: { type: String, default: "" },
    openingHours: { type: Schema.Types.Mixed },
    weeklyOff: { type: String },
    yearEstablished: { type: Number },
    logoUrl: { type: String },
    coverUrl: { type: String },
    gallery: { type: [String], default: [] },
    media: { type: [MediaItemSchema], default: [] },
    lat: { type: Number },
    lng: { type: Number },
    profilePhoto: { type: new Schema({ fileId: String, url: String }, { _id: false }) },
    socials: { type: new Schema({ facebook: String, instagram: String, youtube: String, x: String, linkedin: String }, { _id: false }) },
    status: {
      type: String,
      enum: ["DRAFT", "PENDING_APPROVAL", "CHANGES_REQUESTED", "APPROVED", "REJECTED", "SUSPENDED"],
      default: "PENDING_APPROVAL",
    },
    isVerified: { type: Boolean, default: false },
    isFeatured: { type: Boolean, default: false },
    sponsoredAt: Date,
    duplicateFlag: { type: Boolean, default: false },
    staffNotes: { type: String },
    callClicks: { type: Number, default: 0 },
    profileViews: { type: Number, default: 0 },
    services: { type: [ServiceItemSchema], default: [] },
    approvals: { type: [ApprovalLogSchema], default: [] },
    planId: { type: Schema.Types.ObjectId, ref: "Plan" },
    planExpiresAt: { type: Date },
  },
  { timestamps: true }
);

BusinessSchema.index({ districtId: 1, status: 1 });
BusinessSchema.index({ categoryId: 1, status: 1 });
BusinessSchema.index({ districtId: 1, status: 1, localitySlug: 1 });
BusinessSchema.index({ ownerId: 1, createdAt: -1 });
BusinessSchema.index({ name: "text", description: "text", address: "text" });

BusinessSchema.index({ "checkout.utr": 1 }, { unique: true, partialFilterExpression: { "checkout.utr": { $type: "string" } } });
BusinessSchema.index({ "checkout.status": 1, "checkout.basePaise": 1 });

// Next dev can retain a model compiled before checkout fields were added.
if (process.env.NODE_ENV === "development" && mongoose.models.Business && !mongoose.models.Business.schema.path("checkout")) {
  mongoose.deleteModel("Business");
}

export const Business: Model<IBusiness> =
  mongoose.models.Business || mongoose.model<IBusiness>("Business", BusinessSchema);
