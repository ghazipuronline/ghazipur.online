import { NextResponse } from "next/server";
import { Readable } from "node:stream";
import { auth } from "@/lib/auth";
import { bad, clientIp, rateLimit } from "@/lib/http";
import { optimizePhoto } from "@/lib/optimize-photo";
import { IMAGE_TYPES, MAX_IMAGE, MAX_VIDEO, VIDEO_TYPES, mediaBucket, mediaUrl } from "@/lib/media";

export const runtime = "nodejs";

/** Upload one photo or video into MongoDB GridFS. Files stay "unattached" until a listing/page uses them. */
export async function POST(req: Request) {
  const ip = clientIp(req);
  if (!rateLimit(`upload:${ip}`, 80, 60 * 60_000)) return bad("Too many uploads. Please try again later.", 429);
  try {
    const form = await req.formData();
    const file = form.get("file");
    if (!(file instanceof File)) return bad("No file received.");
    const isImage = IMAGE_TYPES.includes(file.type);
    const isVideo = VIDEO_TYPES.includes(file.type);
    if (!isImage && !isVideo) return bad("Only JPG, PNG, WebP, GIF photos or MP4, WebM, MOV videos are allowed.");
    if (isImage && file.size > MAX_IMAGE) return bad("Photo is too large (max 12 MB).");
    if (isVideo && file.size > MAX_VIDEO) return bad("Video is too large (max 80 MB).");
    const session = await auth();
    const uid = (session?.user as { id?: string } | undefined)?.id;
    const bucket = await mediaBucket();
    const data = Buffer.from(await file.arrayBuffer());
    const original = { data, name: file.name, type: file.type };
    const stored = isImage ? await optimizePhoto(data, file.name, file.type).catch(() => original) : original;
    const id = await new Promise<string>((resolve, reject) => {
      const up = bucket.openUploadStream(stored.name.slice(0, 120), { contentType: stored.type, metadata: { attached: false, uploader: uid || null, ip, createdAt: new Date() } });
      Readable.from(stored.data).pipe(up).on("error", reject).on("finish", () => resolve(String(up.id)));
    });
    return NextResponse.json({ id, url: mediaUrl(id), type: isVideo ? "video" : "image" });
  } catch (e) {
    console.error("upload failed", e);
    return bad("Upload failed. Please try again.", 500);
  }
}
