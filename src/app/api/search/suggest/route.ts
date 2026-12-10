import { NextResponse } from "next/server";
import { getPublicCategories } from "@/lib/public-directory";
import { getCurrentDistrict } from "@/lib/district";
import { Business } from "@/models/Business";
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
    const [district, locale, catalog] = await Promise.all([getCurrentDistrict(), getLocale(), getPublicCategories()]);
    const rx = new RegExp(escapeRegex(q), "i");
    const filter: Record<string, unknown> = { districtId: district?._id, status: "APPROVED", $and: [liveClause()], $or: [{ name: rx }, { description: rx }, { "services.title": rx }] };
    if (locality) filter.localitySlug = locality;

    const businesses = await Business.find(filter).populate("categoryId", "name nameHi slug")
      .sort({ isFeatured: -1, profileViews: -1 }).limit(5).select("name slug localityName localitySlug categoryId").lean();
    const categories = catalog.filter((category) => rx.test(category.name) || rx.test(category.nameHi ?? "") || rx.test(category.slug)).slice(0, 3);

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
