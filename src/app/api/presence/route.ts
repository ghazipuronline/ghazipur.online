import { NextResponse } from "next/server";
import { clientIp, rateLimit, readJson } from "@/lib/http";

/** In-memory "active now" counter (per server instance). Visitors ping every ~40 s; anyone seen in the last 3 minutes counts. */
const seen = new Map<string, number>();
const WINDOW = 3 * 60_000;
const count = () => { const now = Date.now(); for (const [k, t] of seen) if (now - t > WINDOW) seen.delete(k); return seen.size; };

export async function POST(req: Request) {
  if (!rateLimit(`presence:${clientIp(req)}`, 30, 60_000)) return NextResponse.json({ count: count() });
  const body = await readJson<{ sid?: string }>(req);
  const sid = String(body?.sid || "").slice(0, 40);
  if (sid) seen.set(sid, Date.now());
  return NextResponse.json({ count: count() });
}
export async function GET() { return NextResponse.json({ count: count() }); }
