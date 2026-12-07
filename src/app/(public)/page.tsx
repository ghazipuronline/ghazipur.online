import Link from "next/link";
import { Types } from "mongoose";
import { ArrowRight, BadgeCheck, Check, ImagePlus, MapPinned, PhoneCall } from "lucide-react";
import { connectDB } from "@/lib/mongodb";
import { getCurrentDistrict } from "@/lib/district";
import { getI18n } from "@/lib/i18n/server";
import { getSiteContent } from "@/lib/site-settings";
import { L } from "@/lib/site-defaults";
import { categoryName, districtName, localityName } from "@/lib/i18n/dict";
import { Category } from "@/models/Category";
import { Business } from "@/models/Business";
import { Plan } from "@/models/Plan";
import { liveClause } from "@/lib/live";
import BusinessCard, { type CardBiz } from "@/components/BusinessCard";
import TrendingCarousel from "@/components/TrendingCarousel";
import CategorySearch from "@/components/CategorySearch";
import HeroCarousel from "@/components/HeroCarousel";
import HelloGhazipu from "@/components/HelloGhazipu";
import PromoCards from "@/components/PromoCards";
import SearchBox from "@/components/SearchBox";
import ActiveUsers from "@/components/ActiveUsers";
import CountUp from "@/components/CountUp";
import Reveal from "@/components/Reveal";
import PlaceImage from "@/components/PlaceImage";
import { PLACES, CITY_ART } from "@/lib/place-images";

export const dynamic = "force-dynamic";

export default async function DistrictHomePage() {
  await connectDB();
  const [district, { locale, t }, site] = await Promise.all([getCurrentDistrict(), getI18n(), getSiteContent()]);
  const dName = districtName(locale, district);
  const districtOid = district?._id ? new Types.ObjectId(district._id) : null; // aggregate() does not auto-cast ids

  const [allCategories, trending, counts, engagement, plans] = await Promise.all([
    Category.find({ isActive: true }).sort({ sortOrder: 1 }).lean(),
    Business.find({ districtId: district?._id, status: "APPROVED", $and: [liveClause()] }).populate("categoryId", "name nameHi slug").sort({ sponsoredAt: -1, isFeatured: -1, callClicks: -1, createdAt: -1 }).limit(6).lean(),
    Business.aggregate([{ $match: { districtId: districtOid, status: "APPROVED", $and: [liveClause()] } }, { $group: { _id: "$categoryId", n: { $sum: 1 } } }]),
    Business.aggregate([{ $match: { districtId: districtOid, status: "APPROVED", $and: [liveClause()] } }, { $group: { _id: null, calls: { $sum: "$callClicks" } } }]),
    Plan.find({ isActive: true }).sort({ price: 1 }).limit(3).lean(),
  ]);
  const categories = allCategories.filter((category) => !category.parentId);

  const totalListings = counts.reduce((s, c) => s + (c.n as number), 0);
  const localities = (district?.localities || []) as { slug: string; name: string; nameHi?: string }[];
  const locOptions = localities.map((l) => ({ slug: l.slug, label: localityName(locale, l) }));
  const chips = categories.slice(0, 5);
  const fmt = locale === "hi" ? "hi-IN" : "en-IN";
  const h = site.home;

  // "Search across {count}+ businesses in {district}": the number gets the accent font
  const tpl = L(h.heroTitle, locale).replaceAll("{district}", dName);
  const [titleA, titleB = ""] = tpl.split("{count}");

  const stats = [
    { v: totalListings, l: t("stats.listings") },
    { v: categories.length, l: t("stats.categories") },
    { v: localities.length, l: t("stats.localities") },
    { v: (engagement[0]?.calls as number) || 0, l: t("stats.calls") },
  ];

  return (
    <div>
      <HelloGhazipu />
      {/* Search band */}
      <section className="grad-hero relative isolate text-white lg:-mt-[78px] lg:pt-[78px]">
        <div className="jaali pointer-events-none absolute inset-0 -z-10 opacity-[.1] [mask-image:linear-gradient(to_right,black,transparent_75%)]" />
        <div className="wrap relative pb-24 pt-8 sm:pt-12">
          <ActiveUsers mode={h.activeUsers.mode} count={parseInt(h.activeUsers.count.replace(/\D/g, ""), 10) || 0} label={L(h.activeUsers.label, locale)} listings={totalListings} listingsLabel={t("stats.listings")} />
          <h1 className="hero-in d1 max-w-4xl lg:max-w-[calc(100%-290px)] text-[1.75rem] font-extrabold leading-tight sm:text-4xl lg:text-5xl">
            {titleA}{tpl.includes("{count}") && <span className="font-accent text-grad px-1">{totalListings.toLocaleString(fmt)}</span>}{titleB.replace(/^\+/, "+")}
          </h1>
          <p className="hero-in d2 mt-2 max-w-2xl text-white/80">{L(h.heroSub, locale)}</p>
          <div className="hero-in d3 mt-6 max-w-3xl text-ink"><SearchBox localities={locOptions} /></div>
          <div className="hero-in d4 mt-4 flex flex-wrap items-center gap-2 text-sm">
            <span className="text-white/70">{t("hero.popular")}:</span>
            {chips.map((c) => <Link key={String(c._id)} href={`/search?category=${c.slug}`} className="rounded-full border border-white/25 bg-white/10 px-3 py-1 font-medium backdrop-blur transition hover:bg-white hover:text-brand">{categoryName(locale, c)}</Link>)}
          </div>
        </div>
      </section>

      {/* Carousel + promo cards */}
      <section className="wrap relative z-10 -mt-16">
        <div className="grid gap-4 lg:grid-cols-[1.3fr_1fr]">
          <HeroCarousel slides={h.slides.map((s) => ({ image: s.image, title: L(s.title, locale), subtitle: L(s.subtitle, locale), cta: L(s.cta, locale), href: s.href }))} />
          <PromoCards items={h.promos.map((p) => ({ image: p.image, title: L(p.title, locale), sub: L(p.sub, locale), href: p.href, from: p.from, to: p.to }))} />
        </div>
      </section>

      {/* Categories + sell card */}
      <section className="wrap mt-10">
        <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
          <Reveal>
            <div className="card p-5 sm:p-7">
              <CategorySearch
                heading={<div className="flex items-center justify-between gap-2">
                  <div><h2 className="text-xl font-extrabold sm:text-2xl">{t("home.catTitle")}</h2><p className="text-sm text-soft">{t("home.catSub")}</p></div>
                  <Link href="/categories" className="hidden shrink-0 items-center gap-1 text-sm font-semibold text-primary hover:underline sm:inline-flex">{t("common.viewAll")}<ArrowRight className="h-4 w-4" /></Link>
                </div>}
                items={allCategories.map((c) => ({ slug: c.slug, label: categoryName(locale, c), icon: c.icon, aliases: [c.name, c.nameHi].filter(Boolean).join(" "), child: !!c.parentId, sub: "" }))}
                moreLabel={t("home.moreCats")}
              />
            </div>
          </Reveal>
          <Reveal delay={120}>
            <aside className="grad-hero relative h-full overflow-hidden rounded-3xl p-6 text-white shadow-lift">
              <div className="jaali absolute inset-0 opacity-[.08]" />
              <div className="relative">
                <h2 className="text-2xl font-extrabold leading-tight">{L(h.sellTitle, locale).replaceAll("{district}", dName)}</h2>
                <p className="mt-3 text-sm text-white/80">{L(h.sellBody, locale)}</p>
                <ul className="mt-5 space-y-2.5 text-sm font-medium">
                  <li className="flex items-center gap-2.5"><ImagePlus className="h-4 w-4 text-sun" />{t("home.sellPerk1")}</li>
                  <li className="flex items-center gap-2.5"><PhoneCall className="h-4 w-4 text-sun" />{t("home.sellPerk2")}</li>
                  <li className="flex items-center gap-2.5"><MapPinned className="h-4 w-4 text-sun" />{t("biz.map")}</li>
                </ul>
                <Link href="/register" className="btn-primary mt-6 w-full !py-3.5 text-base">{t("home.freeCta")}</Link>
              </div>
            </aside>
          </Reveal>
        </div>
      </section>

      {/* Stats */}
      <section className="wrap mt-8">
        <Reveal>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {stats.map((s, i) => (
              <div key={i} className="card flex items-center gap-4 p-5">
                <span className="grid h-12 w-12 place-items-center rounded-xl bg-primary/10 text-primary"><BadgeCheck className="h-6 w-6" /></span>
                <div><p className="font-display text-3xl font-extrabold leading-none"><CountUp value={s.v} locale={fmt} /></p><p className="mt-1 text-xs text-soft">{s.l}</p></div>
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      <TrendingCarousel title={t("home.trending", { district: dName })} description={t("home.trendingSub")}>
        {trending.map((b) => (
          <BusinessCard key={String(b._id)} biz={b as unknown as CardBiz} locale={locale} t={t} domain={district?.domain} />
        ))}
      </TrendingCarousel>

      {/* Discover Ghazipur */}
      <section className="wrap mt-20">
        <Reveal><h2 className="text-2xl font-extrabold sm:text-3xl">{t("explore.title", { district: dName })}</h2><p className="text-sm text-soft">{t("explore.sub")}</p></Reveal>
        <div className="mt-6 grid auto-rows-[220px] gap-4 md:grid-cols-4">
          {PLACES.map((p, i) => (
            <Reveal key={p.key} delay={i * 70} className={`h-full ${i === 0 ? "md:col-span-2 md:row-span-2" : "md:col-span-2"}`}>
              <figure className="group relative h-full overflow-hidden rounded-2xl">
                <PlaceImage src={p.src} hue={p.hue} alt={t(p.title)} className="h-full w-full [&_img]:transition-transform [&_img]:duration-700 group-hover:[&_img]:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
                <figcaption className="absolute inset-x-0 bottom-0 p-4 text-white sm:p-5">
                  <h3 className={`font-display font-bold leading-tight ${i === 0 ? "text-2xl sm:text-3xl" : "text-lg"}`}>{t(p.title)}</h3>
                  <p className={`mt-1 text-white/80 ${i === 0 ? "max-w-md text-sm" : "line-clamp-2 text-xs"}`}>{t(p.text)}</p>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="wrap mt-10">
        <Reveal>
          <div className="group relative overflow-hidden rounded-3xl">
            <PlaceImage src={CITY_ART} hue={200} alt="Ghazipur" className="aspect-[16/8] min-h-[220px] w-full [&_img]:transition-transform [&_img]:duration-[1500ms] group-hover:[&_img]:scale-[1.04]" />
            <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/25 to-transparent" />
            <div className="absolute inset-0 flex flex-col justify-end p-6 text-white sm:max-w-xl sm:justify-center sm:p-12">
              <h3 className="text-2xl font-extrabold sm:text-4xl">{t("city.title")}</h3>
              <p className="mt-2 text-sm text-white/85 sm:text-base">{t("city.sub")}</p>
              <Link href="/search" className="btn-primary mt-5 w-fit">{t("city.cta")}<ArrowRight className="h-4 w-4" /></Link>
            </div>
          </div>
        </Reveal>
      </section>

      {/* Areas */}
      {localities.length > 0 && (
        <section className="wrap mt-16">
          <Reveal>
            <div className="card p-6 sm:p-8">
              <h2 className="text-xl font-extrabold sm:text-2xl">{t("home.areasTitle")}</h2>
              <div className="mt-4 flex flex-wrap gap-2.5">
                {localities.map((l) => <Link key={l.slug} href={`/search?locality=${l.slug}`} className="rounded-full border border-line bg-surface2/60 px-4 py-2 text-sm font-medium transition hover:-translate-y-0.5 hover:border-primary hover:bg-primary hover:text-onprimary">{localityName(locale, l)}</Link>)}
              </div>
            </div>
          </Reveal>
        </section>
      )}

      {/* Plans */}
      {plans.length > 0 && (
        <section className="wrap mt-16">
          <Reveal>
            <div className="grad-hero relative overflow-hidden rounded-3xl p-8 text-white sm:p-12">
              <div className="jaali pointer-events-none absolute inset-0 opacity-[.1]" />
              <div className="relative grid gap-8 lg:grid-cols-[1fr_1.2fr] lg:items-center">
                <div>
                  <h2 className="text-3xl font-extrabold sm:text-4xl">{t("home.sellTitle", { district: dName })}</h2>
                  <p className="mt-3 inline-block rounded-full bg-white/15 px-3 py-1 text-sm font-medium">{t("plan.freeNote")}</p>
                  <ul className="mt-5 space-y-2.5">{(["home.sellPerk1", "home.sellPerk2", "home.sellPerk3"] as const).map((k) => <li key={k} className="flex items-center gap-3 font-medium"><span className="grid h-6 w-6 place-items-center rounded-full bg-saffron text-onsaffron"><Check className="h-3.5 w-3.5" /></span>{t(k)}</li>)}</ul>
                  <Link href="/register" className="btn-primary mt-7 !px-7 !py-3.5 text-base">{t("home.sellCta")}<ArrowRight className="h-4 w-4" /></Link>
                </div>
                <div className="grid gap-3">
                  {plans.map((p) => (
                    <div key={String(p._id)} className="flex items-center justify-between gap-4 rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur transition hover:bg-white/15">
                      <div><p className="font-display text-lg font-bold leading-tight">{p.name}</p><p className="mt-0.5 text-xs text-white/70">{p.durationDays ? t("plan.days", { n: p.durationDays }) : t("plan.lifetime")} · {t("plan.listings", { n: p.listingLimit })} · {t("plan.photos", { n: p.mediaLimit })}{p.isFeatured ? ` · ${t("plan.featured")}` : ""}</p></div>
                      <p className="shrink-0 font-display text-2xl font-extrabold text-sun">{p.price === 0 ? t("plan.free") : `₹${(p.discountPrice ?? p.price).toLocaleString("en-IN")}`}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </Reveal>
        </section>
      )}
    </div>
  );
}
