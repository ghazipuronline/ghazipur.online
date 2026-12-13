import { NextResponse } from "next/server";
import { refreshHomeListings } from "@/lib/home-listings";
import { isValidObjectId } from "mongoose";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { Business } from "@/models/Business";
import { bad, readJson } from "@/lib/http";
import { deleteFiles, markAttached, resolveMedia } from "@/lib/media";
import { normalizeSocial, SOCIAL_KEYS } from "@/lib/social";

/** Seller replaces the ordered media list of their own listing. At least one photo must remain. */
export async function PATCH(req: Request) {
  const session = await auth();
  const uid = (session?.user as { id?: string } | undefined)?.id;
  if (!uid) return bad("Please sign in.", 401);
  const body = await readJson<{ businessId?: string; mediaIds?: string[]; profileFileId?: string; socials?: Record<string, string> }>(req);
  if (!body?.businessId || !isValidObjectId(body.businessId) || !Array.isArray(body.mediaIds)) return bad("Invalid request.");
  await connectDB();
  const biz = await Business.findOne({ _id: body.businessId, ownerId: uid });
  if (!biz) return bad("Listing not found.", 404);
  const items = await resolveMedia(body.mediaIds.slice(0, 200));
  if (!items.some((m) => m.type === "image")) return bad("At least one photo is required.");
  const old = (biz.media || []).map((m) => m.fileId);
  const removeProfile: string[] = [];
  if (body.profileFileId && body.profileFileId !== biz.profilePhoto?.fileId) {
    const [pp] = await resolveMedia([body.profileFileId]);
    if (!pp || pp.type !== "image") return bad("Profile photo must be an image.");
    if (biz.profilePhoto?.fileId) removeProfile.push(biz.profilePhoto.fileId);
    biz.profilePhoto = { fileId: pp.fileId, url: pp.url };
    await markAttached([pp.fileId], true);
  }
  if (body.socials) {
    const sc: Record<string, string> = {};
    for (const k of SOCIAL_KEYS) { const v = normalizeSocial(k, body.socials[k]); if (v) sc[k] = v; }
    biz.socials = sc;
  }
  const keep = new Set(items.map((m) => m.fileId));
  biz.media = items;
  await biz.save();
  if (biz.status === "APPROVED") refreshHomeListings();
  await markAttached([...keep], true);
  await deleteFiles([...old.filter((i) => !keep.has(i)), ...removeProfile]);
  return NextResponse.json({ success: true, count: items.length });
}
