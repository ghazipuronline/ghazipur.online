import Link from "next/link";
import Form from "next/form";
import { Search as SearchIcon, SlidersHorizontal, X } from "lucide-react";
import { getPublicCategories } from "@/lib/public-directory";
import { getCurrentDistrict } from "@/lib/district";
import { getI18n } from "@/lib/i18n/server";
import { categoryName, districtName, localityName } from "@/lib/i18n/dict";
import { Business } from "@/models/Business";
import { Category } from "@/models/Category";
import BusinessCard, { type CardBiz } from "@/components/BusinessCard";
import CategoryIcon, { categoryTone } from "@/components/CategoryIcon";
import Pagination from "@/components/Pagination";
import { escapeRegex } from "@/lib/http";
import { liveClause } from "@/lib/live";

export const dynamic = "force-dynamic";
const PAGE_SIZE = 10;

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string; category?: string; locality?: string; sort?: string; page?: string }> }) {
  const [sp, district, { locale, t }, categories] = await Promise.all([
    searchParams, getCurrentDistrict(), getI18n(), getPublicCategories(),
  ]);
  const q = (sp.q || "").trim().slice(0, 80);
  const page = Math.max(1, parseInt(sp.page || "1", 10) || 1);
  const sort = sp.sort === "new" || sp.sort === "name" ? sp.sort : "best";

  const filter: Record<string, unknown> = { districtId: district?._id, status: "APPROVED", $and: [liveClause()] };
  if (q) {
    const rx = new RegExp(escapeRegex(q), "i");
    filter.$or = [{ name: rx }, { description: rx }, { address: rx }, { localityName: rx }, { "services.title": rx }];
  }
  if (sp.category) {
    const cat = categories.find((category) => category.slug === sp.category)
      ?? await Category.findOne({ slug: sp.category }).select("_id").lean();
    filter.categoryId = cat?._id ?? null;
  }
  if (sp.locality) filter.localitySlug = sp.locality;

  const sortSpec: Record<string, 1 | -1> = {
    sponsoredAt: -1,
    ...(sort === "new" ? { createdAt: -1 } : sort === "name" ? { name: 1 } : { isFeatured: -1, isVerified: -1, callClicks: -1, createdAt: -1 }),
  };

  const [total, rows] = await Promise.all([
    Business.countDocuments(filter),
    Business.find(filter)
      .select("name slug description address publicPhone localityName localitySlug isFeatured isVerified sponsoredAt callClicks categoryId media.url media.type profilePhoto.url")
      .sort(sortSpec).skip((page - 1) * PAGE_SIZE).limit(PAGE_SIZE).lean(),
  ]);
  const byId = new Map<string, NonNullable<CardBiz["categoryId"]>>(categories.map((category) => [category._id, category]));
  const missing = [...new Set(rows.map((row) => String(row.categoryId)).filter((id) => !byId.has(id)))];
  if (missing.length) {
    const extra = await Category.find({ _id: { $in: missing.filter((id) => /^[a-f\d]{24}$/i.test(id)) } }).select("name nameHi slug").lean();
    extra.forEach((category) => byId.set(String(category._id), category));
  }
  const results: CardBiz[] = rows.map((row) => ({ ...row, categoryId: byId.get(String(row.categoryId)) ?? null }));
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const localities = (district?.localities || []) as { slug: string; name: string; nameHi?: string }[];
  const hasFilters = !!(q || sp.category || sp.locality);
  const params = { q, category: sp.category, locality: sp.locality, sort: sort === "best" ? undefined : sort };

  const href = (over: Record<string, string | undefined>) => {
    const p = new URLSearchParams();
    const merged = { q, category: sp.category, locality: sp.locality, sort: sort === "best" ? undefined : sort, ...over };
    for (const [k, v] of Object.entries(merged)) if (v) p.set(k, v);
    const s = p.toString();
    return s ? `/search?${s}` : "/search";
  };
  const activeCat = categories.find((c) => c.slug === sp.category);
  const activeLoc = localities.find((l) => l.slug === sp.locality);

  const filters = (
    <div className="space-y-6">
      <div>
        <h3 className="mb-2 font-display text-base font-bold">{t("search.category")}</h3>
        <ul className="space-y-0.5">
          {categories.map((c) => {
            const on = sp.category === c.slug, tone = categoryTone(c.slug);
            return (
              <li key={String(c._id)}>
                <Link href={href({ category: on ? undefined : c.slug, page: undefined })} className={`flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm transition ${on ? "bg-primary/10 font-semibold text-primary" : "hover:bg-surface2"}`}>
                  <span className="grid h-7 w-7 place-items-center rounded-lg" style={{ background: `rgb(${tone} / .14)`, color: `rgb(${tone})` }}><CategoryIcon name={c.icon} className="h-4 w-4" /></span>
                  {categoryName(locale, c)}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
      <div>
        <h3 className="mb-2 font-display text-base font-bold">{t("search.area")}</h3>
        <div className="flex flex-wrap gap-2">
          {localities.map((l) => {
            const on = sp.locality === l.slug;
            return <Link key={l.slug} href={href({ locality: on ? undefined : l.slug, page: undefined })} className={`rounded-full border px-3 py-1 text-sm transition ${on ? "border-primary bg-primary text-onprimary" : "border-line hover:border-primary/60"}`}>{localityName(locale, l)}</Link>;
          })}
        </div>
      </div>
    </div>
  );

  return (
    <div className="wrap py-8">
      <Form action="/search" className="card flex flex-col gap-2 p-2 shadow-sm sm:flex-row sm:items-center" role="search">
        <label className="relative flex-1">
          <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-primary" />
          <input name="q" defaultValue={q} placeholder={t("search.q")} className="input !border-transparent !pl-11 !text-base" />
        </label>
        {sp.category && <input type="hidden" name="category" value={sp.category} />}
        {sp.locality && <input type="hidden" name="locality" value={sp.locality} />}
        <select name="sort" defaultValue={sort} className="input sm:!w-44" aria-label={t("search.sort")}>
          <option value="best">{t("search.sortBest")}</option>
          <option value="new">{t("search.sortNew")}</option>
          <option value="name">{t("search.sortName")}</option>
        </select>
        <button type="submit" className="btn-primary !rounded-xl !py-3"><SearchIcon className="h-4 w-4" />{t("common.search")}</button>
      </Form>

      <div className="mt-6 grid gap-6 lg:grid-cols-[270px_1fr]">
        <aside className="hidden lg:block"><div className="card sticky top-24 p-5">{filters}</div></aside>
        <details className="card p-4 lg:hidden"><summary className="flex cursor-pointer items-center gap-2 font-semibold"><SlidersHorizontal className="h-4 w-4 text-primary" />{t("search.filters")}</summary><div className="mt-4">{filters}</div></details>

        <div>
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <h1 className="mr-auto text-xl font-extrabold sm:text-2xl">{activeCat ? categoryName(locale, activeCat) : t("search.title", { district: districtName(locale, district) })}<span className="ml-2 text-sm font-medium text-soft">{t("search.found", { n: total })}</span></h1>
            {activeLoc && <Link href={href({ locality: undefined })} className="chip-brand !px-3 !py-1 text-sm">{localityName(locale, activeLoc)}<X className="h-3.5 w-3.5" /></Link>}
            {q && <Link href={href({ q: undefined })} className="chip-brand !px-3 !py-1 text-sm">“{q}”<X className="h-3.5 w-3.5" /></Link>}
            {hasFilters && <Link href="/search" className="text-sm font-semibold text-bad hover:underline">{t("search.clear")}</Link>}
          </div>

          {results.length === 0 ? (
            <div className="card flex flex-col items-center px-6 py-16 text-center">
              <span className="grid h-20 w-20 place-items-center rounded-full bg-primary/10 text-primary"><SearchIcon className="h-8 w-8" /></span>
              <h2 className="mt-5 text-2xl font-bold">{t("search.emptyTitle")}</h2>
              <p className="mt-1 max-w-sm text-soft">{t("search.emptyBody")}</p>
              {hasFilters && <Link href="/search" className="btn-primary mt-6">{t("search.clear")}</Link>}
            </div>
          ) : (
            <div className="space-y-3.5">
              {results.map((b, i) => (
                <div key={String(b._id)} className="animate-rise" style={{ animationDelay: `${i * 45}ms` }}>
                  <BusinessCard biz={b} locale={locale} t={t} layout="row" domain={district?.domain} />
                </div>
              ))}
            </div>
          )}
          <Pagination page={page} pages={pages} params={params} labels={{ prev: t("common.prev"), next: t("common.next"), page: t("common.page", { a: page, b: pages }) }} />
        </div>
      </div>
    </div>
  );
}
