import sharp from "sharp";

/** Keep animated assets intact and avoid expanding already-small still photos. */
export async function optimizePhoto(data: Buffer, name: string, type: string) {
  const original = { data, name, type };
  if (!["image/jpeg", "image/png", "image/webp"].includes(type)) return original;
  if (type === "image/png" && data.includes(Buffer.from("acTL"))) return original;

  const photo = sharp(data, { limitInputPixels: 48_000_000 });
  const { width, height, pages, format } = await photo.metadata();
  if (!width || !height || (pages ?? 1) > 1) return original;

  const needsResize = Math.max(width, height) > 1600;
  if (!needsResize && format === "webp") return original;

  const optimized = await photo.rotate().resize({ width: 1600, height: 1600, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 84 }).toBuffer();
  if (!needsResize && optimized.length >= data.length) return original;
  return { data: optimized, name: name.replace(/\.[^.]+$/, "") + ".webp", type: "image/webp" };
}
