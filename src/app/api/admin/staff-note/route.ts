import { NextResponse } from "next/server";
import { isValidObjectId } from "mongoose";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { Business } from "@/models/Business";
import { AuditLog } from "@/models/AuditLog";
import { canAccessAdminPanel } from "@/lib/rbac";
import { bad, readJson } from "@/lib/http";

export async function POST(req: Request) {
  const session = await auth();
  const role = (session?.user as { role?: string } | undefined)?.role;
  const actorId = (session?.user as { id?: string } | undefined)?.id;
  if (!actorId || !canAccessAdminPanel(role)) return bad("Unauthorized", 403);

  const body = await readJson<{ businessId?: string; note?: string }>(req);
  const note = String(body?.note || "").trim().slice(0, 800);
  if (!body?.businessId || !isValidObjectId(body.businessId) || !note) return bad("A listing and a note are required.");

  try {
    await connectDB();
    const res = await Business.findByIdAndUpdate(body.businessId, { staffNotes: note });
    if (!res) return bad("Listing not found.", 404);
    await AuditLog.create({ actorId, action: "STAFF_VERIFICATION_NOTE", target: body.businessId, metadata: { note } });
    return NextResponse.json({ success: true });
  } catch {
    return bad("Could not save the note.", 500);
  }
}
