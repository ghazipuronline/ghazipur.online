import type { MetadataRoute } from "next";
import { connectDB } from "@/lib/mongodb";
import { getCurrentDistrict } from "@/lib/district";
import { Business } from "@/models/Business";
import { Category } from "@/models/Category";
import { liveClause } from "@/lib/live";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL || process.env.NEXTAUTH_URL || "http://localhost:3000";
  const entries: MetadataRoute.Sitemap = [{ url: base, changeFrequency: "daily", priority: 1 }, { url: `${base}/search`, changeFrequency: "daily", priority: 0.8 }];
  try {
    await connectDB();
    const district = await getCurrentDistrict();
    const [businesses, cats] = await Promise.all([
      Business.find({ districtId: district?._id, status: "APPROVED", $and: [liveClause()] }).select("slug updatedAt").limit(5000).lean(),
      Category.find({ isActive: true }).select("slug").lean(),
    ]);
    for (const c of cats) entries.push({ url: `${base}/search?category=${c.slug}`, changeFrequency: "weekly", priority: 0.6 });
    for (const b of businesses) entries.push({ url: `${base}/business/${b.slug}`, lastModified: b.updatedAt, changeFrequency: "weekly", priority: 0.7 });
  } catch { /* serve static entries if DB is down */ }
  return entries;
}
