import { NextResponse } from "next/server";
import { isValidObjectId } from "mongoose";
import { connectDB } from "@/lib/mongodb";
import { User } from "@/models/User";
import { AuditLog } from "@/models/AuditLog";
import { requireSuperAdmin } from "@/lib/admin-guard";
import { bad, readJson } from "@/lib/http";

/** Enable / disable a seller account. */
export async function PATCH(req: Request) {
  const adminId = await requireSuperAdmin();
  if (!adminId) return bad("Only Super Admin can manage accounts.", 403);
  const body = await readJson<{ userId?: string; isActive?: boolean }>(req);
  if (!body?.userId || !isValidObjectId(body.userId) || typeof body.isActive !== "boolean") return bad("Invalid request.");
  if (body.userId === adminId) return bad("You cannot disable your own account.");
  try {
    await connectDB();
    const u = await User.findOneAndUpdate({ _id: body.userId, role: "SELLER" }, { isActive: body.isActive }, { new: true });
    if (!u) return bad("Seller not found.", 404);
    await AuditLog.create({ actorId: adminId, action: body.isActive ? "SELLER_ENABLED" : "SELLER_DISABLED", target: body.userId });
    return NextResponse.json({ success: true, isActive: u.isActive });
  } catch {
    return bad("Could not update the account.", 500);
  }
}
