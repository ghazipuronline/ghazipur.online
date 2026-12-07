import { NextResponse } from "next/server";
import { isValidObjectId } from "mongoose";
import { connectDB } from "@/lib/mongodb";
import { SupportMessage } from "@/models/SupportMessage";
import { auth } from "@/lib/auth";
import { canAccessAdminPanel } from "@/lib/rbac";
import { bad, readJson } from "@/lib/http";

export async function PATCH(req: Request) {
  const session = await auth();
  if (!canAccessAdminPanel((session?.user as { role?: string } | undefined)?.role)) return bad("Forbidden", 403);
  const body = await readJson<{ id?: string; status?: "NEW" | "RESOLVED" }>(req);
  if (!body?.id || !isValidObjectId(body.id) || !["NEW", "RESOLVED"].includes(body.status || "")) return bad("Invalid request.");
  await connectDB();
  await SupportMessage.findByIdAndUpdate(body.id, { status: body.status });
  return NextResponse.json({ success: true });
}
