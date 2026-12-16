import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { sharePreview } from "@/lib/share-preview";
import Faq from "./help/Faq";
import { ArrowRight, BadgeCheck, Check, CircleHelp, Globe, ImagePlus, MapPinned, PhoneCall, Search } from "lucide-react";
import { getCurrentDistrict } from "@/lib/district";
import { getI18n } from "@/lib/i18n/server";
import { getSiteContent } from "@/lib/site-settings";
import { L } from "@/lib/site-defaults";
import { categoryName, districtName, localityName } from "@/lib/i18n/dict";
import { getPublicCategories } from "@/lib/public-directory";
import { getHomeListings } from "@/lib/home-listings";
import { getLaunchPackageOffer, packagePricing } from "@/lib/launch-package";
import BusinessCard from "@/components/BusinessCard";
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

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  const title = t("home.seoTitle");
  const description = t("home.seoDescription");
  return { title: { absolute: title }, description, ...sharePreview(title, description) };
}

export default async function DistrictHomePage() {
  const [district, { locale, t }, site] = await Promise.all([getCurrentDistrict(), getI18n(), getSiteContent()]);
  const dName = districtName(locale, district);
  const [allCategories, { trending, recent, listings: totalListings, calls }, offer] = await Promise.all([
    getPublicCategories(), getHomeListings(district?._id ?? null), getLaunchPackageOffer(),
  ]);
  const hasLaunchOffer = offer.remaining !== 0;
  const hasVerifiedAvailability = offer.remaining !== null && offer.remaining > 0;
  const regularPrice = `₹${packagePricing.regular.toLocaleString("en-IN")}`;
  const launchPrice = `₹${packagePricing.launch.toLocaleString("en-IN")}`;
  const savings = `₹${(packagePricing.regular - packagePricing.launch).toLocaleString("en-IN")}`;
  const categories = allCategories.filter((category) => !category.parentId);

  const localities = (district?.localities || []) as { slug: string; name: string; nameHi?: string }[];
  const locOptions = localities.map((l) => ({ slug: l.slug, label: localityName(locale, l) }));
  const chips = categories.slice(0, 5);
  const fmt = locale === "hi" ? "hi-IN" : "en-IN";
  const h = site.home;
  // Upgrade the original headings while still honoring custom copy from the site editor.
  const legacyHero = { en: "Search across {count}+ businesses in {district}", hi: "{district} के {count}+ व्यवसायों में खोजें" };
  const legacySell = { en: "Connect with customers across {district}", hi: "{district} के ग्राहकों से जुड़ें" };
  const heroHeading = h.heroTitle[locale] === legacyHero[locale]
    ? t("home.heroHeading", { district: dName })
    : h.heroTitle[locale].replaceAll("{district}", dName);
  const [heroStart, heroEnd] = heroHeading.split("{count}");
  const listingHeading = h.sellTitle[locale] === legacySell[locale]
    ? t("home.getListed")
    : h.sellTitle[locale].replaceAll("{district}", dName);

  const stats = [
    { v: totalListings, l: t("stats.listings") },
    { v: categories.length, l: t("stats.categories") },
    { v: localities.length, l: t("stats.localities") },
    { v: calls, l: t("stats.calls") },
  ];

  return (
    <div>
      <HelloGhazipu />
      {/* Search band */}
      <section className="grad-hero relative isolate text-white lg:-mt-[78px] lg:pt-[78px]">
        <div className="jaali pointer-events-none absolute inset-0 -z-10 opacity-[.1] [mask-image:linear-gradient(to_right,black,transparent_75%)]" />
        <div className="wrap relative pb-24 pt-8 sm:pt-12 lg:grid lg:grid-cols-[minmax(0,1fr)_250px] lg:items-start lg:gap-10">
          <div className="min-w-0">
            <h1 className="hero-in d1 max-w-4xl text-[1.75rem] font-extrabold leading-tight sm:text-4xl lg:text-5xl">
              {heroStart}{heroEnd !== undefined && <span className="font-accent text-grad px-1">{totalListings.toLocaleString(fmt)}</span>}{heroEnd}
            </h1>
            <p className="hero-in d2 mt-2 max-w-2xl text-white/80">{L(h.heroSub, locale)}</p>
            <div className="hero-in d3 mt-6 max-w-3xl text-ink"><SearchBox localities={locOptions} /></div>
            <div className="mt-3 grid w-full max-w-xs grid-cols-3 gap-2 md:hidden">
              <Link href="/search" className="inline-flex min-h-9 min-w-0 items-center justify-center gap-1 rounded-full border border-white/30 bg-white/10 px-1.5 text-xs font-semibold text-white">
                <Search className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />{t("nav.browse")}
              </Link>
              <Link href="/websites" className="inline-flex min-h-9 min-w-0 items-center justify-center gap-1 rounded-full border border-white/30 bg-white/10 px-1.5 text-xs font-semibold text-white">
                <Globe className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />{t("link.websites")}
              </Link>
              <Link href="/help" className="inline-flex min-h-9 min-w-0 items-center justify-center gap-1 rounded-full border border-white/30 bg-white/10 px-1.5 text-xs font-semibold text-white">
                <CircleHelp className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />{locale === "hi" ? "मदद" : "Help"}
              </Link>
            </div>
            <div className="hero-in d4 mt-4 hidden flex-wrap items-center gap-2 text-sm md:flex">
              <span className="text-white/70">{t("hero.popular")}:</span>
              {chips.map((c) => <Link key={String(c._id)} href={`/search?category=${c.slug}`} className="rounded-full border border-white/25 bg-white/10 px-3 py-1 font-medium backdrop-blur transition hover:bg-white hover:text-brand">{categoryName(locale, c)}</Link>)}
            </div>
          </div>
          <ActiveUsers mode={h.activeUsers.mode} count={parseInt(h.activeUsers.count.replace(/\D/g, ""), 10) || 0} label={L(h.activeUsers.label, locale)} listings={totalListings} listingsLabel={t("stats.listings")} />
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
            <div className="card h-full p-5 sm:p-7">
              <CategorySearch
                heading={<div className="flex items-center justify-between gap-2">
                  <div><h2 className="text-xl font-extrabold sm:text-2xl">{t("home.popularCategories")}</h2><p className="text-sm text-soft">{t("home.catSub")}</p></div>
                  <Link href="/categories" className="hidden shrink-0 items-center gap-1 text-sm font-semibold text-primary hover:underline sm:inline-flex">{t("common.viewAll")}<ArrowRight className="h-4 w-4" /></Link>
                </div>}
                items={allCategories.map((c) => ({ slug: c.slug, label: categoryName(locale, c), icon: c.icon, aliases: [c.name, c.nameHi].filter(Boolean).join(" "), child: !!c.parentId, sub: "" }))}
                moreLabel={t("home.moreCats")}
              />
            </div>
          </Reveal>
          <Reveal delay={120}>
            <aside className="grad-hero flex h-full flex-col overflow-hidden rounded-3xl text-white shadow-lift">
              <div className="p-5 sm:p-6">
                <h2 className="text-2xl font-extrabold leading-tight">{listingHeading}</h2>
                <p className="mt-3 text-sm text-white/80">{L(h.sellBody, locale)}</p>
                <ul className="mt-5 space-y-2.5 text-sm font-medium">
                  <li className="flex items-center gap-2.5"><ImagePlus className="h-4 w-4 text-sun" />{t("home.sellPerk1")}</li>
                  <li className="flex items-center gap-2.5"><PhoneCall className="h-4 w-4 text-sun" />{t("home.sellPerk2")}</li>
                  <li className="flex items-center gap-2.5"><MapPinned className="h-4 w-4 text-sun" />{t("biz.map")}</li>
                </ul>
                <Link href="/login" className="btn-primary mt-6 w-full !py-3.5 text-base">{t("home.freeCta")}</Link>
              </div>
              <div className="relative min-h-36 flex-1 sm:min-h-40">
                <Image src="/login-bazaar.webp" alt="" fill sizes="(min-width: 1024px) 320px, 100vw" className="object-cover object-center" />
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
          <BusinessCard key={String(b._id)} biz={b} locale={locale} t={t} domain={district?.domain} />
        ))}
      </TrendingCarousel>

      <TrendingCarousel title={t("home.recentBusinesses")} description="">
        {recent.map((b) => (
          <BusinessCard key={String(b._id)} biz={b} locale={locale} t={t} domain={district?.domain} />
        ))}
      </TrendingCarousel>

      <section className="wrap mt-16" aria-labelledby="get-listed-title">
        <Reveal>
          <div className="grad-hero relative isolate overflow-hidden rounded-3xl p-6 text-white sm:p-9 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:items-center lg:gap-10">
            <div className="jaali pointer-events-none absolute inset-0 -z-10 opacity-[.1]" />
            <div>
              <h2 id="get-listed-title" className="text-3xl font-extrabold sm:text-4xl">{t("home.getListed")}</h2>
              <p className="mt-3 inline-block rounded-full bg-white/15 px-3 py-1 text-sm font-medium">{t("plan.freeNote")}</p>
              <ul className="mt-5 space-y-2.5 font-medium">
                {(["home.sellPerk1", "home.sellPerk2", "home.sellPerk3"] as const).map((key) => (
                  <li key={key} className="flex items-center gap-3">
                    <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-saffron text-onsaffron"><Check className="h-3.5 w-3.5" aria-hidden="true" /></span>
                    {t(key)}
                  </li>
                ))}
              </ul>
              <Link href="/register" className="btn-primary mt-6 !px-7 !py-3.5 text-base">{t("home.sellCta")}<ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
            </div>
            <Link href="/package" aria-labelledby="digital-package-title package-details-link" className="group mt-7 block rounded-2xl border border-white/20 bg-white/10 p-5 text-center transition-colors hover:border-white/50 hover:bg-white/15 sm:p-7 lg:mt-0">
              {hasLaunchOffer && <p className="mb-4 inline-flex rounded-full bg-sun px-4 py-1.5 text-xs font-extrabold tracking-wide text-onsaffron">{t("package.offer").toUpperCase()}</p>}
              <h2 id="digital-package-title" className="text-3xl font-extrabold sm:text-4xl">{t("package.title")}</h2>
              <p className="mt-2 text-white/85">{t("package.description")}</p>
              <div className="mt-5">
                {hasLaunchOffer && <s className="block text-lg font-semibold text-white/75" aria-label={t("package.regularPrice", { price: regularPrice })}>{regularPrice}</s>}
                <p className="font-display text-5xl font-extrabold leading-tight text-sun sm:text-5xl">{hasLaunchOffer ? launchPrice : regularPrice}</p>
                <p className="mt-2 text-sm font-semibold">{hasLaunchOffer ? t("package.savings", { amount: savings }) : t("package.oneTime")}</p>
                <p className="mt-3 text-sm text-white/85">{t("package.noSubscription")}</p>
                {hasVerifiedAvailability && <div className="mt-4 border-t border-white/20 pt-3 text-sm">
                  <p className="font-semibold">{t("package.eligibility", { count: packagePricing.limit })}</p>
                  <p className="mt-1 text-white/80">{t("package.remaining", { count: offer.remaining ?? 0 })}</p>
                </div>}
                <span id="package-details-link" className="btn-primary mt-5">{t("package.viewDetails")} <ArrowRight className="h-4 w-4" aria-hidden="true" /></span>
              </div>
            </Link>
          </div>
        </Reveal>
      </section>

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
              <h2 className="text-2xl font-extrabold sm:text-4xl">{t("home.localServices", { district: dName })}</h2>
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
              <h2 className="text-xl font-extrabold sm:text-2xl">{t("home.businessesByLocality")}</h2>
              <div className="mt-4 flex flex-wrap gap-2.5">
                {localities.map((l) => <Link key={l.slug} href={`/search?locality=${l.slug}`} className="rounded-full border border-line bg-surface2/60 px-4 py-2 text-sm font-medium transition hover:-translate-y-0.5 hover:border-primary hover:bg-primary hover:text-onprimary">{localityName(locale, l)}</Link>)}
              </div>
            </div>
          </Reveal>
        </section>
      )}

        <section className="wrap mt-16">
          <div className="card p-6 sm:p-8">
            <h2 className="text-2xl font-extrabold">{t("home.faqHeading")}</h2>
            <Faq items={site.pages.help.faqs.map(({ q, a }) => ({ q: L(q, locale), a: L(a, locale) }))} />
          </div>
        </section>
    </div>
  );
}
