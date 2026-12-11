import type { Metadata } from "next";
import { sharePreview } from "@/lib/share-preview";
import Link from "next/link";
import { headers } from "next/headers";
import QRCode from "qrcode";
import { notFound, redirect } from "next/navigation";
import { cache } from "react";
import { ArrowLeft, Clock, Download, ExternalLink, QrCode, Mail, MapPin, MessageCircle, Navigation, Phone, ShieldCheck, Target } from "lucide-react";
import DirectCallButton from "@/components/DirectCallButton";
import Gallery from "@/components/Gallery";
import ShareButton from "@/components/ShareButton";
import SocialLinks from "@/components/SocialLinks";
import { getI18n } from "@/lib/i18n/server";
import { categoryName, districtName, localityLabelFromSlug } from "@/lib/i18n/dict";
import { liveClause } from "@/lib/live";
import { mapsLink } from "@/lib/maps";
import { listingDetails } from "@/lib/mini-site";
import { connectDB } from "@/lib/mongodb";
import { Business } from "@/models/Business";
import { MiniSite } from "@/models/MiniSite";
import "@/models/Category";
import "@/models/District";

const getSite = cache(async (slug: string) => {
  await connectDB();
  const site = await MiniSite.findById(slug).lean();
  const business = site?.published && site.businessId ? await Business.findOne({ _id: site.businessId, status: "APPROVED", $and: [liveClause()] })
    .populate("categoryId", "name nameHi").populate("districtId", "name nameHi slug").lean() : null;
  return { site, business };
});

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { site, business } = await getSite((await params).slug);
  if (!site?.published || (site.businessId && !business)) return {};
  const description = (site.details?.tagline || site.details?.description || business?.description || site.details?.address || business?.address || site.name).slice(0, 160);
  return { title: site.name, description, ...sharePreview(site.name, description) };
}

export default async function BusinessMiniSite({ params }: Props) {
  const { slug } = await params;
  const [{ site, business }, { locale, t }] = await Promise.all([getSite(slug), getI18n()]);
  if (!site) {
    const legacyListing = await Business.exists({ slug, status: "APPROVED", $and: [liveClause()] });
    if (legacyListing) redirect(`/business/${encodeURIComponent(slug)}`);
  }
  if (!site?.published || (site.businessId && !business)) notFound();

  const details = site.details ?? (business ? listingDetails(business) : {});
  const category = business?.categoryId as unknown as { name: string; nameHi?: string } | null;
  const district = business?.districtId as unknown as { name: string; nameHi?: string; slug: string } | null;
  const locality = localityLabelFromSlug(locale, business?.localitySlug, business?.localityName);
  const address = site.details ? details.address : business
    ? [business.address, locality, districtName(locale, district), business.pincode].filter(Boolean).join(", ")
    : undefined;
  const originalAddress = business ? listingDetails(business).address : undefined;
  const mapCoords = business && (!site.details || address === originalAddress) ? { lat: business.lat, lng: business.lng } : {};
  const directions = address ? mapsLink({ ...mapCoords, query: `${site.name}, ${address}` }) : null;
  const digits = (details.whatsapp || details.phone || "").replace(/\D/g, "");
  const whatsapp = digits.length === 10 ? `91${digits}` : digits;
  const whatsappUrl = whatsapp.length >= 7 ? `https://wa.me/${whatsapp}` : null;
  const callUrl = details.phone ? `tel:${details.phone.replace(/[^+\d]/g, "")}` : null;
  const socials = details.socials ?? business?.socials;
  const media = [...(details.media ?? []), ...(business?.media ?? [])]
    .filter((item, index, all) => all.findIndex((other) => other.url === item.url) === index)
    .map(({ url, type }) => ({ url, type }));
  const logo = details.logo?.url || business?.logoUrl || business?.profilePhoto?.url;
  const cover = media.find((item) => item.type === "image")?.url;
  const theme = {
    ocean: { hero: "from-[#06162f] via-[#103771] to-[#176677]", accent: "text-cyan-200" },
    forest: { hero: "from-[#08261f] via-[#145648] to-[#326348]", accent: "text-emerald-200" },
    plum: { hero: "from-[#241234] via-[#542968] to-[#844067]", accent: "text-fuchsia-200" },
  }[details.theme ?? "ocean"];
  const requestHeaders = await headers();
  const host = requestHeaders.get("host");
  const forwardedProtocol = requestHeaders.get("x-forwarded-proto")?.split(",")[0]?.trim();
  const local = /^(localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/i.test(host || "");
  const protocol = forwardedProtocol === "http" || (!forwardedProtocol && local) ? "http" : "https";
  const origin = host && /^[a-z0-9.:[\]-]+$/i.test(host) ? `${protocol}://${host}` : "https://ghazipur.in";
  const siteLink = new URL(`/site/${encodeURIComponent(site._id)}`, origin).href;
  const qr = await QRCode.toDataURL(siteLink, { width: 320, margin: 4 });
  const hi = locale === "hi";
  const qrLabel = hi ? "\u0935\u0947\u092c\u0938\u093e\u0907\u091f QR" : "Website QR";
  const missionLabel = hi ? "हमारा उद्देश्य" : "Our mission";
  const sections = [
    { id: "home", label: t("nav.home") },
    { id: "about", label: t("biz.about") },
    ...(details.mission ? [{ id: "mission", label: missionLabel }] : []),
    ...(details.services?.length ? [{ id: "services", label: t("biz.services") }] : []),
    { id: "contact", label: t("biz.contact") },
    { id: "website-qr", label: qrLabel },
  ];
  const callLabel = t("common.callNow");
  const website = details.website && /^https?:\/\//i.test(details.website) ? details.website : null;
  const money = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 });

  return (
    <article id="home" className="min-h-dvh bg-bg">
      <header className="sticky top-0 z-30 border-b border-line bg-surface/95 backdrop-blur">
        <div className="wrap flex flex-col gap-2 py-2.5 sm:flex-row sm:items-center sm:justify-between">
          <a href="#home" className="flex min-w-0 items-center gap-2 font-display font-bold">
            {logo && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={logo} alt="" width={32} height={32} className="h-8 w-8 shrink-0 rounded-lg bg-white object-contain" />
            )}
            <span className="truncate">{site.name}</span>
          </a>
          <nav aria-label={site.name} className="flex max-w-full gap-1 overflow-x-auto">
            {sections.map(({ id, label }) => <a key={id} href={`#${id}`} className="shrink-0 rounded-lg px-3 py-1.5 text-sm font-semibold hover:bg-surface2 hover:text-primary">{label}</a>)}
          </nav>
        </div>
      </header>
      <section className={`relative isolate overflow-hidden bg-gradient-to-br text-white ${theme.hero}`}>
        <div aria-hidden="true" className="jaali pointer-events-none absolute inset-0 -z-10 opacity-[.07]" />
        <div className="wrap py-7 sm:py-10">
          <Link href={business ? `/business/${encodeURIComponent(business.slug)}` : "/"} className="inline-flex items-center gap-2 text-sm font-semibold text-white/80 hover:text-white">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            {business ? (locale === "hi" ? "\u0932\u093f\u0938\u094d\u091f\u093f\u0902\u0917 \u092a\u0930 \u0935\u093e\u092a\u0938" : "Back to listing") : "Ghazipur Online"}
          </Link>
          <div className={`grid items-center gap-8 py-8 sm:py-12 ${cover ? "lg:grid-cols-[1.05fr_.95fr] lg:gap-12" : ""}`}>
            <div className="min-w-0">
              {logo && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={logo} alt="" width={88} height={88} className="mb-4 h-[88px] w-[88px] rounded-2xl border border-white/20 bg-white p-2 object-contain shadow-lg" />
              )}
              <div className="flex flex-wrap items-center gap-2 text-sm font-medium">
                {category && <span className="rounded-full bg-white/10 px-3 py-1">{categoryName(locale, category)}</span>}
                {business?.isVerified && <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-1"><ShieldCheck className="h-4 w-4" />{t("biz.verified")}</span>}
              </div>
              <h1 className="mt-3 max-w-4xl break-words text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl">{site.name}</h1>
              {details.tagline && <p className={`mt-4 max-w-2xl break-words text-lg font-medium sm:text-xl ${theme.accent}`}>{details.tagline}</p>}
              {address && <p className="mt-4 flex items-start gap-2 text-white/85"><MapPin className="mt-1 h-4 w-4 shrink-0" aria-hidden="true" />{address}</p>}
              <div className="mt-6 flex flex-wrap gap-2">
                {details.phone && (business
                  ? <DirectCallButton businessId={String(business._id)} phone={details.phone} />
                  : <a href={`tel:${details.phone.replace(/[^+\d]/g, "")}`} className="btn-call"><Phone className="h-4 w-4" aria-hidden="true" />{callLabel}</a>)}
                {whatsappUrl && <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="btn-ghost !border-white/25 !bg-white/10 !text-white">
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />{t("common.whatsapp")}
                </a>}
                <ShareButton title={site.name} className="btn-ghost !border-white/25 !bg-white/10 !text-white" />
              </div>
            </div>
            {cover && (
              <div className="overflow-hidden rounded-[2rem] border border-white/20 bg-white/10 p-2 shadow-2xl">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={cover} alt={site.name} className="aspect-[4/3] w-full rounded-[1.6rem] object-cover sm:aspect-[16/10]" />
              </div>
            )}
          </div>
        </div>
      </section>
      <div className="wrap pb-14">
        <div className="mt-7 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="min-w-0 space-y-6">
            <section id="about" className="card scroll-mt-28 p-6 sm:p-8">
              <h2 className="text-2xl font-bold">{t("biz.about")}</h2>
              <p className="mt-3 max-w-prose whitespace-pre-line break-words text-soft">{details.description || details.tagline || site.name}</p>
              {media.length > 0 && <div className="mt-6"><Gallery items={media} name={site.name} /></div>}
            </section>
            {details.mission && <section id="mission" className="card scroll-mt-28 p-6 sm:p-8">
              <h2 className="flex items-center gap-2 text-2xl font-bold"><Target className="h-5 w-5 text-primary" aria-hidden="true" />{missionLabel}</h2>
              <p className="mt-3 max-w-prose whitespace-pre-line break-words text-soft">{details.mission}</p>
            </section>}
            {!!details.services?.length && <section id="services" className="card scroll-mt-28 p-6 sm:p-8">
              <h2 className="text-2xl font-bold">{t("biz.services")}</h2>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {details.services.map((service, i) => (
                  <li key={i} className="rounded-2xl border border-line bg-surface2/60 p-4">
                    <p className="break-words font-semibold">{service.title}</p>
                    {service.description && <p className="mt-1 break-words text-sm text-soft">{service.description}</p>}
                    {service.price != null && <p className="mt-2 font-semibold text-primary">{money.format(service.price)}</p>}
                  </li>
                ))}
              </ul>
            </section>}
          </div>
          <section id="contact" className="card scroll-mt-28 space-y-4 border-t-4 border-t-primary p-6 lg:col-start-2 lg:sticky lg:top-24">
            <h2 className="text-2xl font-bold">{t("biz.contact")}</h2>
            {address && <p className="text-sm text-soft">{address}</p>}
            {details.hours && <p className="flex items-start gap-2 break-words text-sm text-soft"><Clock className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />{details.hours}</p>}
            {details.email && <a href={`mailto:${details.email}`} className="flex items-start gap-2 break-all text-sm font-semibold text-primary"><Mail className="h-4 w-4 shrink-0" aria-hidden="true" />{details.email}</a>}
            {website && <a href={website} target="_blank" rel="noopener noreferrer" className="flex items-start gap-2 break-all text-sm font-semibold text-primary"><ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />{website.replace(/^https?:\/\//i, "")}</a>}
            {socials && <SocialLinks links={socials} size="sm" />}
            {directions && <a href={directions} target="_blank" rel="noopener noreferrer" className="btn-ghost w-full">
              <Navigation className="h-4 w-4 text-primary" aria-hidden="true" />{t("common.directions")}
            </a>}
          </section>
        </div>
        <section id="website-qr" className="card mt-7 flex scroll-mt-28 flex-col items-center gap-5 p-5 sm:flex-row sm:p-7">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={qr} width={144} height={144} alt={qrLabel} loading="lazy" className="h-36 w-36 rounded-xl border border-line bg-white" />
          <div className="min-w-0 text-center sm:text-left">
            <h2 className="flex items-center justify-center gap-2 text-xl font-bold sm:justify-start"><QrCode className="h-5 w-5 text-primary" aria-hidden="true" />{qrLabel}</h2>
            <a href={siteLink} className="mt-1 block break-all text-sm text-primary hover:underline">{siteLink}</a>
            <a href={qr} download={`${site._id}-qr.png`} className="btn-ghost mt-3">
              <Download className="h-4 w-4" aria-hidden="true" />{hi ? "QR \u0921\u093e\u0909\u0928\u0932\u094b\u0921 \u0915\u0930\u0947\u0902" : "Download QR"}
            </a>
          </div>
        </section>
      </div>
      <footer className="grad-hero text-white">
        <div className="wrap grid gap-6 pb-24 pt-8 sm:grid-cols-3">
          <div>
            <p className="break-words text-lg font-bold">{site.name}</p>
            {details.tagline && <p className="mb-3 text-sm text-white/75">{details.tagline}</p>}
            {socials && <SocialLinks links={socials} tone="onDark" size="sm" />}
          </div>
          <nav aria-label={hi ? "Footer" : "Footer navigation"} className="flex flex-wrap content-start gap-x-4 gap-y-2 text-sm">
            {sections.map(({ id, label }) => <a key={id} href={`#${id}`} className="text-white/80 hover:text-white hover:underline">{label}</a>)}
          </nav>
          <div className="space-y-1 break-words text-sm text-white/80">
            {address && <p>{address}</p>}
            {callUrl && <a href={callUrl} className="block hover:underline">{details.phone}</a>}
            {details.email && <a href={`mailto:${details.email}`} className="block break-all hover:underline">{details.email}</a>}
          </div>
        </div>
      </footer>
      {(callUrl || whatsappUrl) && (
        <details className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-4 z-40">
          <summary className="btn-primary cursor-pointer list-none rounded-full shadow-xl [&::-webkit-details-marker]:hidden">
            <MessageCircle className="h-5 w-5" aria-hidden="true" />{t("biz.contact")}
          </summary>
          <div className="card absolute bottom-full right-0 mb-2 grid min-w-44 gap-2 p-2 shadow-xl">
            {callUrl && <a href={callUrl} className="btn-ghost"><Phone className="h-4 w-4" aria-hidden="true" />{callLabel}</a>}
            {whatsappUrl && <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="btn-ghost"><MessageCircle className="h-4 w-4" aria-hidden="true" />{t("common.whatsapp")}</a>}
          </div>
        </details>
      )}
    </article>
  );
}
