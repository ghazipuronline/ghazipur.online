import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { isValidObjectId } from "mongoose";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { Plan } from "@/models/Plan";
import { AuditLog } from "@/models/AuditLog";
import { canManagePricingAndBilling } from "@/lib/rbac";
import { bad, readJson } from "@/lib/http";

const PlanInput = z.object({
  name: z.string().trim().min(2).max(80),
  type: z.enum(["FREE", "ONE_TIME", "MONTHLY", "YEARLY", "LIFETIME", "CUSTOM"]),
  price: z.coerce.number().min(0).max(1_000_000),
  durationDays: z.coerce.number().int().min(1).max(36500).optional(),
  listingLimit: z.coerce.number().int().min(1).max(1000).default(1),
  mediaLimit: z.coerce.number().int().min(0).max(1000).default(10),
  isFeatured: z.coerce.boolean().default(false),
});

async function guard() {
  const session = await auth();
  const role = (session?.user as { role?: string } | undefined)?.role;
  const adminId = (session?.user as { id?: string } | undefined)?.id;
  return adminId && canManagePricingAndBilling(role) ? adminId : null;
}

export async function POST(req: Request) {
  const adminId = await guard();
  if (!adminId) return bad("Only Super Admin can manage pricing plans.", 403);
  const parsed = PlanInput.safeParse(await readJson(req));
  if (!parsed.success) return bad(parsed.error.issues[0]?.message ? `Check the plan form: ${parsed.error.issues[0].path.join(".")} ${parsed.error.issues[0].message}` : "Invalid plan.");
  const b = parsed.data;
  try {
    await connectDB();
    const plan = await Plan.create({ ...b, durationDays: b.type === "LIFETIME" ? null : b.durationDays ?? 365 });
    revalidateTag("public-home-plans");
    await AuditLog.create({ actorId: adminId, action: "CREATE_PLAN", target: String(plan._id), metadata: b });
    return NextResponse.json(plan);
  } catch {
    return bad("Could not create the plan.", 500);
  }
}

/** Toggle a plan on/off so it shows (or hides) on the public site. */
export async function PATCH(req: Request) {
  const adminId = await guard();
  if (!adminId) return bad("Only Super Admin can manage pricing plans.", 403);
  const body = await readJson<{ planId?: string; isActive?: boolean }>(req);
  if (!body?.planId || !isValidObjectId(body.planId) || typeof body.isActive !== "boolean") return bad("Invalid request.");
  try {
    await connectDB();
    const plan = await Plan.findByIdAndUpdate(body.planId, { isActive: body.isActive }, { new: true });
    if (!plan) return bad("Plan not found.", 404);
    revalidateTag("public-home-plans");
    await AuditLog.create({ actorId: adminId, action: body.isActive ? "ENABLE_PLAN" : "DISABLE_PLAN", target: body.planId });
    return NextResponse.json({ success: true, isActive: plan.isActive });
  } catch {
    return bad("Could not update the plan.", 500);
  }
}
