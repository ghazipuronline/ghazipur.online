import { NextResponse } from "next/server";
import { isValidObjectId } from "mongoose";
import { connectDB } from "@/lib/mongodb";
import { Business } from "@/models/Business";
import { clientIp, rateLimit, readJson } from "@/lib/http";

export async function POST(req: Request) {
  const body = await readJson<{ businessId?: string }>(req);
  const id = body?.businessId;
  if (!id || !isValidObjectId(id)) return NextResponse.json({ ok: false }, { status: 400 });
  // one counted click per visitor per business every 30s: stops refresh-spam inflating analytics
  if (!rateLimit(`call:${clientIp(req)}:${id}`, 1, 30_000)) return NextResponse.json({ ok: true, counted: false });
  try {
    await connectDB();
    await Business.updateOne({ _id: id, status: "APPROVED" }, { $inc: { callClicks: 1 } });
    return NextResponse.json({ ok: true, counted: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
