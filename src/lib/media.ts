import mongoose from "mongoose";
import { connectDB } from "./mongodb";

export const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
export const VIDEO_TYPES = ["video/mp4", "video/webm", "video/quicktime"];
export const MAX_IMAGE = 12 * 1024 * 1024;
export const MAX_VIDEO = 80 * 1024 * 1024;

export async function mediaBucket() {
  await connectDB();
  const db = mongoose.connection.db;
  if (!db) throw new Error("DB not ready");
  return new mongoose.mongo.GridFSBucket(db, { bucketName: "media" });
}
export const mediaUrl = (id: string) => `/api/media/${id}`;
export const kindOf = (contentType?: string): "image" | "video" => (contentType?.startsWith("video/") ? "video" : "image");

/** Resolve a list of uploaded file ids into media items; keeps order, drops unknown ids. */
export async function resolveMedia(ids: string[]) {
  const valid = ids.filter((i) => mongoose.isValidObjectId(i));
  if (!valid.length) return [];
  const bucket = await mediaBucket();
  const files = await bucket.find({ _id: { $in: valid.map((i) => new mongoose.Types.ObjectId(i)) } }).toArray();
  const map = new Map(files.map((f) => [String(f._id), f]));
  return valid.flatMap((id) => {
    const f = map.get(id);
    return f ? [{ fileId: id, url: mediaUrl(id), type: kindOf((f as unknown as { contentType?: string }).contentType) }] : [];
  });
}
export async function markAttached(ids: string[], attached: boolean) {
  await connectDB();
  const files = mongoose.connection.db!.collection("media.files");
  await files.updateMany({ _id: { $in: ids.filter((i) => mongoose.isValidObjectId(i)).map((i) => new mongoose.Types.ObjectId(i)) } }, { $set: { "metadata.attached": attached } });
}
export async function deleteFiles(ids: string[]) {
  const bucket = await mediaBucket();
  for (const id of ids) { try { await bucket.delete(new mongoose.Types.ObjectId(id)); } catch { /* already gone */ } }
}
