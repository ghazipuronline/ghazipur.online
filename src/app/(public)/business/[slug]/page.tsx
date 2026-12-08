import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import QRCode from "qrcode";
import { Calendar, ChevronLeft, ExternalLink, Eye, Globe, Mail, MapPin, MessageCircle, Navigation, ShieldCheck, Star, User } from "lucide-react";
import { connectDB } from "@/lib/mongodb";
import { getI18n } from "@/lib/i18n/server";
import { categoryName, districtName, localityLabelFromSlug } from "@/lib/i18n/dict";
import { Business } from "@/models/Business";
import { liveClause } from "@/lib/live";
import SocialLinks from "@/components/SocialLinks";
import "@/models/Category";
import "@/models/District";
import DirectCallButton from "@/components/DirectCallButton";
import { categoryTone } from "@/components/CategoryIcon";
import ShareButton from "@/components/ShareButton";
import Gallery from "@/components/Gallery";
import { mapsLink, satelliteMapSrc } from "@/lib/maps";
import BusinessCard, { type CardBiz } from "@/components/BusinessCard";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  try {
    await connectDB();
    const b = await Business.findOne({ slug, status: "APPROVED", $and: [liveClause()] }).select("name description address localityName").lean();
    if (!b) return {};
    const desc = (b.description || `${b.name}, ${b.localityName || ""} ${b.address}`).slice(0, 160);
    return { title: b.name, description: desc, openGraph: { title: b.name, description: desc, images: ["/brand/og.png"] } };
  } catch { return {}; }
}

export default async function BusinessProfilePage({ params }: { params: Promise<{ slug: string }> }) {
  await connectDB();
  const { slug } = await params;
  const { locale, t } = await getI18n();

  const business = await Business.findOneAndUpdate({ slug, status: "APPROVED", $and: [liveClause()] }, { $inc: { profileViews: 1 } }, { new: true })
    .populate("categoryId", "name nameHi slug").populate("districtId", "name nameHi slug domain").lean();
  if (!business) notFound();

  const cat = business.categoryId as unknown as { _id: unknown; name: string; nameHi?: string; slug: string } | null;
  const dist = business.districtId as unknown as { name: string; nameHi?: string; slug: string; domain: string } | null;
  const domain = dist?.domain || "ghazipur.in";
  const profileUrl = `https://${domain}/business/${business.slug}`;
  const sitePath = `/site/${encodeURIComponent(business.slug)}`;
  const requestHeaders = await headers();
  const host = requestHeaders.get("host");
  const forwardedProtocol = requestHeaders.get("x-forwarded-proto")?.split(",")[0]?.trim();
  const local = /^(localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/i.test(host || "");
  const protocol = forwardedProtocol === "http" || (!forwardedProtocol && local) ? "http" : "https";
  const origin = host && /^[a-z0-9.:[\]-]+$/i.test(host) ? `${protocol}://${host}` : `https://${domain}`;
  const siteUrl = new URL(sitePath, origin).href;
  const [qr, similar] = await Promise.all([
    QRCode.toDataURL(siteUrl, { width: 320, margin: 4, color: { dark: "#0A1F44", light: "#FFFFFF" } }),
    Business.find({ categoryId: cat?._id, districtId: business.districtId, status: "APPROVED", $and: [liveClause()], _id: { $ne: business._id } })
      .populate("categoryId", "name nameHi slug").sort({ sponsoredAt: -1, isFeatured: -1, createdAt: -1 }).limit(3).lean(),
  ]);

  const loc = localityLabelFromSlug(locale, business.localitySlug, business.localityName);
  const fullAddress = [business.address, loc, districtName(locale, dist), business.pincode].filter(Boolean).join(", ");
  const digits = business.publicPhone.replace(/\D/g, "").slice(-10);
  const wa = `https://wa.me/91${digits}?text=${encodeURIComponent(t("biz.shareText", { name: business.name, domain }))}`;
  const mapQuery = `${business.name}, ${fullAddress}`;
  const maps = mapsLink({ lat: business.lat, lng: business.lng, query: mapQuery });
  const mediaItems = (business.media || []).map((m) => ({ url: m.url, type: m.type }));
  const initial = Array.from(business.name.trim())[0]?.toUpperCase() || "•";

  const jsonLd = {
    "@context": "https://schema.org", "@type": "LocalBusiness", name: business.name, url: profileUrl, telephone: business.publicPhone,
    description: business.description || undefined,
    address: { "@type": "PostalAddress", streetAddress: business.address, addressLocality: business.localityName || dist?.name, postalCode: business.pincode, addressCountry: "IN" },
  };

  return (
    <div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      {/* banner */}
      <div className="grad-hero relative text-white">
        <div className="wrap pb-24 pt-5">
          <Link href="/search" className="inline-flex items-center gap-1 text-sm font-semibold text-white/80 hover:text-white"><ChevronLeft className="h-4 w-4" />{t("biz.back")}</Link>
        </div>
      </div>

      <div className="wrap -mt-20 grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0 space-y-6">
          {mediaItems.length > 0 && <section className="card p-3 shadow-lift sm:p-4"><Gallery items={mediaItems} name={business.name} /></section>}
          <section className="card animate-rise p-6 shadow-lift sm:p-8">
            <div className="flex flex-col gap-5 sm:flex-row">
              {business.profilePhoto?.url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={business.profilePhoto.url} alt={business.name} className="h-28 w-28 shrink-0 rounded-3xl border-4 border-surface object-cover shadow-lift" />
              ) : (
                <div className="grid h-28 w-28 shrink-0 place-items-center rounded-3xl font-display text-6xl font-extrabold text-white" style={{ background: `linear-gradient(150deg, rgb(${categoryTone(cat?.slug)}), rgb(${categoryTone(cat?.slug)} / .7))` }}>{initial}</div>
              )}
              <div className="min-w-0">
                <div className="mb-2 flex flex-wrap items-center gap-1.5">
                  <Link href={`/search?category=${cat?.slug || ""}`} className="chip-brand hover:bg-brand/20">{categoryName(locale, cat, t("common.business"))}</Link>
                  {business.isVerified && <span className="chip-ok"><ShieldCheck className="h-3.5 w-3.5" />{t("biz.verified")}</span>}
                  {(business.sponsoredAt || business.isFeatured) && <span className="chip-sun"><Star className="h-3.5 w-3.5" />{t("biz.sponsored")}</span>}
                </div>
                <h1 className="text-3xl font-extrabold leading-tight text-ink sm:text-4xl">{business.name}</h1>
                <p className="mt-2 flex items-start gap-1.5 text-soft"><MapPin className="mt-1 h-4 w-4 shrink-0 text-saffron" />{fullAddress}</p>
                <p className="mt-2 flex items-center gap-1.5 text-xs text-soft"><Eye className="h-3.5 w-3.5" />{t("biz.views", { n: (business.profileViews || 0).toLocaleString("en-IN") })}</p>
              </div>
            </div>
            <div className="mt-6 flex flex-wrap gap-2.5">
              <DirectCallButton businessId={String(business._id)} phone={business.publicPhone} label={t("common.callNumber", { phone: business.publicPhone })} className="call-pulse !px-6 !py-3 text-base" />
              <a href={wa} target="_blank" rel="noopener noreferrer" className="btn-ghost !py-3"><MessageCircle className="h-4 w-4 text-ok" />{t("common.whatsapp")}</a>
              <a href={maps} target="_blank" rel="noopener noreferrer" className="btn-ghost !py-3"><Navigation className="h-4 w-4 text-saffron" />{t("common.directions")}</a>
              <ShareButton title={business.name} className="btn-ghost !py-3" />
              <Link href={sitePath} className="btn-ghost !py-3">
                <Globe className="h-4 w-4 text-primary" aria-hidden="true" />
                {locale === "hi" ? "वेबसाइट" : "Website"}
              </Link>
            </div>
          </section>

          <section className="card p-6 sm:p-8">
            <h2 className="text-2xl font-bold text-ink">{t("biz.about")}</h2>
            <p className="mt-3 max-w-prose whitespace-pre-line leading-relaxed text-ink/85">{business.description || t("biz.noDescription")}</p>
          </section>

          {business.services?.length > 0 && (
            <section className="card p-6 sm:p-8">
              <h2 className="text-2xl font-bold text-ink">{t("biz.services")}</h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {business.services.map((s, i) => (
                  <div key={i} className="rounded-xl border border-line bg-surface2/50 p-4">
                    <div className="flex items-start justify-between gap-3"><p className="font-semibold">{s.title}</p>{s.price != null && <p className="shrink-0 font-display text-lg font-bold text-saffron">₹{s.price.toLocaleString("en-IN")}</p>}</div>
                    {s.description && <p className="mt-1 text-sm text-soft">{s.description}</p>}
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>

        <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
          <div className="card flex flex-col items-center p-6 text-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={qr} alt="QR code" width={176} height={176} className="rounded-xl border border-line bg-white p-2" />
            <p className="mt-3 text-sm text-soft">{t("biz.qr")}</p>
          </div>
          <div className="card space-y-3.5 p-6 text-sm">
            <h2 className="font-display text-lg font-bold text-ink">{t("biz.details")}</h2>
            <p className="flex gap-2.5"><User className="h-4 w-4 shrink-0 text-saffron" /><span><span className="block text-xs text-soft">{t("biz.contact")}</span>{business.ownerContact}</span></p>
            {business.yearEstablished && <p className="flex gap-2.5"><Calendar className="h-4 w-4 shrink-0 text-saffron" />{t("biz.est", { y: business.yearEstablished })}</p>}
            {business.publicEmail && <p className="flex gap-2.5"><Mail className="h-4 w-4 shrink-0 text-saffron" /><a className="break-all hover:text-saffron" href={`mailto:${business.publicEmail}`}>{business.publicEmail}</a></p>}
            {business.socials && Object.values(business.socials).some(Boolean) && <div className="pt-1"><SocialLinks links={business.socials} size="sm" /></div>}
            {business.websiteUrl && <p className="flex gap-2.5"><Globe className="h-4 w-4 shrink-0 text-saffron" /><a className="break-all hover:text-saffron" href={business.websiteUrl} target="_blank" rel="noopener noreferrer nofollow">{business.websiteUrl.replace(/^https?:\/\//, "")}</a></p>}
          </div>
          <div className="card overflow-hidden">
            <div className="flex items-center justify-between gap-2 p-4 pb-3"><h2 className="font-display text-lg font-bold">{t("biz.map")}</h2><a href={maps} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline">{t("biz.openMap")}<ExternalLink className="h-3.5 w-3.5" /></a></div>
            <iframe title={t("biz.map")} src={satelliteMapSrc({ lat: business.lat, lng: business.lng, query: mapQuery })} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="h-64 w-full border-0 bg-surface2" allowFullScreen />
            <p className="flex items-start gap-1.5 p-4 pt-3 text-xs text-soft"><MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-saffron" />{fullAddress}</p>
          </div>
        </aside>
      </div>

      {similar.length > 0 && (
        <section className="wrap mt-16">
          <h2 className="text-2xl font-extrabold text-ink sm:text-3xl">{t("biz.similar", { cat: categoryName(locale, cat) })}</h2>
          <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {similar.map((b) => <div key={String(b._id)} className="relative h-full"><BusinessCard biz={b as unknown as CardBiz} locale={locale} t={t} domain={domain} /></div>)}
          </div>
        </section>
      )}
    </div>
  );
}
