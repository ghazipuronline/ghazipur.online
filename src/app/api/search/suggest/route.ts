import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { getCurrentDistrict } from "@/lib/district";
import { Business } from "@/models/Business";
import { Category } from "@/models/Category";
import { escapeRegex, rateLimit, clientIp } from "@/lib/http";
import { liveClause } from "@/lib/live";
import { getLocale } from "@/lib/i18n/server";
import { categoryName, localityLabelFromSlug } from "@/lib/i18n/dict";

export async function GET(req: Request) {
  if (!rateLimit(`suggest:${clientIp(req)}`, 60, 60_000)) return NextResponse.json({ businesses: [], categories: [] }, { status: 429 });
  const { searchParams } = new URL(req.url);
  const q = (searchParams.get("q") || "").trim().slice(0, 60);
  const locality = (searchParams.get("locality") || "").trim().slice(0, 60);
  if (q.length < 2) return NextResponse.json({ businesses: [], categories: [] });

  try {
    await connectDB();
    const [district, locale] = await Promise.all([getCurrentDistrict(), getLocale()]);
    const rx = new RegExp(escapeRegex(q), "i");
    const filter: Record<string, unknown> = { districtId: district?._id, status: "APPROVED", $and: [liveClause()], $or: [{ name: rx }, { description: rx }, { "services.title": rx }] };
    if (locality) filter.localitySlug = locality;

    const [businesses, categories] = await Promise.all([
      Business.find(filter).populate("categoryId", "name nameHi slug").sort({ isFeatured: -1, profileViews: -1 }).limit(5).select("name slug localityName localitySlug categoryId").lean(),
      Category.find({ isActive: true, $or: [{ name: rx }, { nameHi: rx }, { slug: rx }] }).limit(3).lean(),
    ]);

    return NextResponse.json({
      businesses: businesses.map((b) => ({
        name: b.name, slug: b.slug,
        category: categoryName(locale, b.categoryId as never),
        locality: localityLabelFromSlug(locale, b.localitySlug, b.localityName),
      })),
      categories: categories.map((c) => ({ name: categoryName(locale, c), slug: c.slug })),
    }, { headers: { "Cache-Control": "private, max-age=20" } });
  } catch {
    return NextResponse.json({ businesses: [], categories: [] }, { status: 503 });
  }
}
