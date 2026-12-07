import mongoose from "mongoose";
import { Readable } from "node:stream";
import { mediaBucket } from "@/lib/media";

export const runtime = "nodejs";

/** Streams a stored photo/video. Supports HTTP Range so videos can seek. */
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) return new Response("Not found", { status: 404 });
  try {
    const bucket = await mediaBucket();
    const oid = new mongoose.Types.ObjectId(id);
    const [file] = await bucket.find({ _id: oid }).limit(1).toArray();
    if (!file) return new Response("Not found", { status: 404 });
    const type = (file as unknown as { contentType?: string }).contentType || "application/octet-stream";
    const size = file.length;
    const headers: Record<string, string> = { "Content-Type": type, "Accept-Ranges": "bytes", "Cache-Control": "public, max-age=31536000, immutable" };
    const range = req.headers.get("range");
    if (range) {
      const m = range.match(/bytes=(\d*)-(\d*)/);
      let start = m?.[1] ? parseInt(m[1], 10) : 0;
      let end = m?.[2] ? parseInt(m[2], 10) : size - 1;
      if (!m?.[1] && m?.[2]) { start = Math.max(0, size - parseInt(m[2], 10)); end = size - 1; }
      end = Math.min(end, size - 1);
      if (start > end || start >= size) return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${size}` } });
      const stream = bucket.openDownloadStream(oid, { start, end: end + 1 });
      return new Response(Readable.toWeb(stream) as unknown as ReadableStream, { status: 206, headers: { ...headers, "Content-Range": `bytes ${start}-${end}/${size}`, "Content-Length": String(end - start + 1) } });
    }
    return new Response(Readable.toWeb(bucket.openDownloadStream(oid)) as unknown as ReadableStream, { headers: { ...headers, "Content-Length": String(size) } });
  } catch {
    return new Response("Error", { status: 500 });
  }
}
