import { Types } from "mongoose";
import { Plan } from "@/models/Plan";
import { Business } from "@/models/Business";
import { liveClause } from "./live";

export async function getFreePlan() {
  return Plan.findOne({ type: "FREE", isActive: true }).sort({ createdAt: 1 }).lean();
}

/** How many listings a seller may have. Older listings with no plan are grandfathered (unlimited). Otherwise the best live plan wins. */
export async function listingAllowance(ownerId: string | Types.ObjectId): Promise<{ allowed: number; used: number }> {
  const all = await Business.find({ ownerId, status: { $ne: "REJECTED" } }).select("planId planExpiresAt").lean();
  const used = all.length;
  if (all.some((b) => !b.planId)) return { allowed: Infinity, used };
  const now = Date.now();
  const liveIds = all.filter((b) => !b.planExpiresAt || new Date(b.planExpiresAt).getTime() > now).map((b) => b.planId);
  const plans = liveIds.length ? await Plan.find({ _id: { $in: liveIds } }).select("listingLimit").lean() : [];
  const free = await getFreePlan();
  const allowed = Math.max(free?.listingLimit ?? 1, ...plans.map((p) => p.listingLimit || 1));
  return { allowed, used };
}
export { liveClause };
