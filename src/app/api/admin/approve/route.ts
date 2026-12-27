import { NextResponse } from "next/server";
import { refreshHomeListings } from "@/lib/home-listings";
import { isValidObjectId } from "mongoose";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { Business, ApprovalStatus } from "@/models/Business";
import { AuditLog } from "@/models/AuditLog";
import { canApproveListings } from "@/lib/rbac";
import { Plan } from "@/models/Plan";
import { bad, readJson } from "@/lib/http";

export async function POST(req: Request) {
  const session = await auth();
  const role = (session?.user as { role?: string } | undefined)?.role;
  const adminId = (session?.user as { id?: string } | undefined)?.id;
  if (!adminId || !canApproveListings(role)) return bad("Forbidden: only Super Admin can approve or reject listings.", 403);

  const body = await readJson<{ businessId?: string; action?: ApprovalStatus; reason?: string }>(req);
  const allowed: ApprovalStatus[] = ["APPROVED", "REJECTED", "CHANGES_REQUESTED", "SUSPENDED"];
  if (!body?.businessId || !isValidObjectId(body.businessId)) return bad("Invalid listing id.");
  if (!body.action || !allowed.includes(body.action)) return bad("Invalid approval action.");
  const reason = String(body.reason || "").trim().slice(0, 500);

  try {
    await connectDB();
    // the plan clock starts when a listing first goes live
    const existing = await Business.findById(body.businessId).select("planId planExpiresAt").lean();
    const startClock: Record<string, unknown> = {};
    if (body.action === "APPROVED" && existing?.planId && !existing.planExpiresAt) {
      const plan = await Plan.findById(existing.planId).select("durationDays").lean();
      if (plan?.durationDays) startClock.planExpiresAt = new Date(Date.now() + plan.durationDays * 86_400_000);
    }
    const updated = await Business.findOneAndUpdate(
      { _id: body.businessId, ...(body.action === "APPROVED" ? {
        $or: [
          { paymentRequired: { $ne: true }, status: { $ne: "DRAFT" } },
          { "checkout.status": { $in: ["VERIFIED", "WAIVED"] } },
        ],
      } : {}) },
      {
         $set: { ...startClock, status: body.action, isVerified: body.action === "APPROVED" },
        $push: { approvals: { action: body.action, reason: reason || undefined, adminId, createdAt: new Date() } },
      },
      { new: true, runValidators: true }
    );
    if (!updated) return bad(existing ? "Verify payment before publishing this listing." : "Listing not found.", existing ? 409 : 404);
    refreshHomeListings();
    await AuditLog.create({ actorId: adminId, action: `LISTING_${body.action}`, target: body.businessId, metadata: { reason } });
    return NextResponse.json({ success: true, status: updated.status });
  } catch (e) {
    console.error("approve failed", e);
    return bad("Could not update the listing. Try again.", 500);
  }
}
