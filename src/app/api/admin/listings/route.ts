import { NextResponse } from "next/server";
import { refreshHomeListings } from "@/lib/home-listings";
import { isValidObjectId } from "mongoose";
import { connectDB } from "@/lib/mongodb";
import { Business } from "@/models/Business";
import { AuditLog } from "@/models/AuditLog";
import { requireSuperAdmin } from "@/lib/admin-guard";
import { bad, readJson } from "@/lib/http";
import { Plan } from "@/models/Plan";

/** Toggle the Verified / Sponsored flags of a listing. */
export async function PATCH(req: Request) {
  const adminId = await requireSuperAdmin();
  if (!adminId) return bad("Only Super Admin can change listing flags.", 403);
  const body = await readJson<{ businessId?: string; sponsored?: boolean; isFeatured?: boolean; isVerified?: boolean; planId?: string }>(req);
  if (!body?.businessId || !isValidObjectId(body.businessId)) return bad("Invalid listing id.");
  const set: Record<string, boolean | Date | null> = {};
  if (typeof body.sponsored === "boolean") set.sponsoredAt = body.sponsored ? new Date() : null;
  if (typeof body.isFeatured === "boolean") set.isFeatured = body.isFeatured;
  if (typeof body.isVerified === "boolean") set.isVerified = body.isVerified;
  if (!Object.keys(set).length && !body.planId) return bad("Nothing to update.");
  try {
    await connectDB();
    if (body.planId) {
      if (!isValidObjectId(body.planId)) return bad("Invalid plan.");
      const plan = await Plan.findById(body.planId).lean();
      if (!plan) return bad("Plan not found.", 404);
      const upd: Record<string, unknown> = { planId: plan._id, planExpiresAt: plan.durationDays ? new Date(Date.now() + plan.durationDays * 86_400_000) : null };
      if (plan.isFeatured) upd.isFeatured = true;
      await Business.findByIdAndUpdate(body.businessId, { $set: upd });
      refreshHomeListings();
      await AuditLog.create({ actorId: adminId, action: "LISTING_PLAN_SET", target: body.businessId, metadata: { plan: plan.name } });
      if (!Object.keys(set).length) return NextResponse.json({ success: true });
    }
    const b = await Business.findByIdAndUpdate(body.businessId, { $set: set }, { new: true });
    if (!b) return bad("Listing not found.", 404);
    refreshHomeListings();
    await AuditLog.create({ actorId: adminId, action: "LISTING_FLAGS", target: body.businessId, metadata: set });
    return NextResponse.json({ success: true, sponsored: !!b.sponsoredAt, isFeatured: b.isFeatured, isVerified: b.isVerified });
  } catch {
    return bad("Could not update the listing.", 500);
  }
}
