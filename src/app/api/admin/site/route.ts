import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { SiteSettings } from "@/models/SiteSettings";
import { AuditLog } from "@/models/AuditLog";
import { requireSuperAdmin } from "@/lib/admin-guard";
import { bad, readJson } from "@/lib/http";
import { SITE_DEFAULTS } from "@/lib/site-defaults";

/** Save website content. Only known top-level sections are accepted. */
export async function PUT(req: Request) {
  const adminId = await requireSuperAdmin();
  if (!adminId) return bad("Only Super Admin can edit the website.", 403);
  const body = await readJson<{ content?: Record<string, unknown> }>(req);
  const content = body?.content;
  if (!content || typeof content !== "object") return bad("Invalid content.");
  const clean: Record<string, unknown> = {};
  for (const k of Object.keys(SITE_DEFAULTS)) if (k in content) clean[k] = (content as Record<string, unknown>)[k];
  if (JSON.stringify(clean).length > 400_000) return bad("Content is too large.");
  try {
    await connectDB();
    await SiteSettings.findOneAndUpdate({ key: "main" }, { content: clean, updatedBy: adminId }, { upsert: true });
    revalidateTag("public-site-content");
    await AuditLog.create({ actorId: adminId, action: "WEBSITE_CONTENT_UPDATED", target: "site:main", metadata: { sections: Object.keys(clean) } });
    return NextResponse.json({ success: true });
  } catch {
    return bad("Could not save.", 500);
  }
}
