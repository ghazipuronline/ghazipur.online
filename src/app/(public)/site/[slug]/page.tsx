import type { Metadata } from "next";
import { sharePreview } from "@/lib/share-preview";
import Link from "next/link";
import { headers } from "next/headers";
import QRCode from "qrcode";
import { notFound, redirect } from "next/navigation";
import { cache } from "react";
import { ArrowLeft, ChevronDown, Clock, ContactRound, Download, ExternalLink, QrCode, Mail, MapPin, MessageCircle, Navigation, Phone, ShieldCheck, Target } from "lucide-react";
import DirectCallButton from "@/components/DirectCallButton";
import Gallery from "@/components/Gallery";
import ShareButton from "@/components/ShareButton";
import SocialLinks from "@/components/SocialLinks";
import { getI18n } from "@/lib/i18n/server";
import { categoryName, districtName, localityLabelFromSlug } from "@/lib/i18n/dict";
import { liveClause } from "@/lib/live";
import { mapsLink } from "@/lib/maps";
import ScrollAwareHeader from "@/components/ScrollAwareHeader";
import MiniSiteContactForm from "@/components/MiniSiteContactForm";
import MiniSiteMobileNav from "@/components/MiniSiteMobileNav";
import { MiniSiteFrame, MiniSiteThemeToggle } from "@/components/MiniSiteFrame";
import { googleLocationLink, listingDetails, miniSiteDays } from "@/lib/mini-site";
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
  const directions = googleLocationLink(details.mapUrl) || (address ? mapsLink({ ...mapCoords, query: `${site.name}, ${address}` }) : null);
  const googleBusiness = googleLocationLink(details.googleBusinessUrl);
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
  const contactPhone = callUrl?.slice(4) || (whatsappUrl ? `+${whatsapp}` : "");
  const cardValue = (value: string) => value.replace(/\\/g, "\\\\").replace(/\r\n|\r|\n/g, "\\n").replace(/[;,]/g, "\\$&");
  const vcard = contactPhone || details.email ? [
    "BEGIN:VCARD", "VERSION:3.0", `FN:${cardValue(site.name)}`, `N:;${cardValue(site.name)};;;`,
    contactPhone ? `TEL;TYPE=WORK:${cardValue(contactPhone)}` : "",
    details.email ? `EMAIL;TYPE=WORK:${cardValue(details.email)}` : "",
    address ? `ADR;TYPE=WORK:;;${cardValue(address)};;;;` : "",
    `URL:${cardValue(siteLink)}`, "END:VCARD", "",
  ].filter((line, index, lines) => line || index === lines.length - 1).join("\r\n") : null;
  const qr = await QRCode.toDataURL(siteLink, { width: 320, margin: 4 });
  const hi = locale === "hi";
  const listedHours = miniSiteDays.flatMap((day) => {
    const hours = details.openingHours?.[day.key];
    return hours ? [{ ...day, ...hours }] : [];
  });
  const timeFormatter = new Intl.DateTimeFormat(hi ? "hi-IN" : "en-IN", { hour: "numeric", minute: "2-digit", hour12: true, timeZone: "UTC" });
  const formatTime = (time: string) => timeFormatter.format(new Date(`2000-01-01T${time}:00Z`));
  const hoursLabel = hi ? "खुलने का समय" : "Opening hours";
  const qrLabel = hi ? "\u0935\u0947\u092c\u0938\u093e\u0907\u091f QR" : "Website QR";
  const missionLabel = hi ? "हमारा उद्देश्य" : "Our mission";
  const sections = [
    { id: "home", label: t("nav.home") },
    { id: "about", label: t("biz.about") },
    ...(details.mission ? [{ id: "mission", label: missionLabel }] : []),
    ...(details.services?.length ? [{ id: "services", label: t("biz.services") }] : []),
    ...(media.length ? [{ id: "gallery", label: hi ? "गैलरी" : "Gallery" }] : []),
    ...(details.faqs?.length ? [{ id: "faq", label: "FAQs" }] : []),
    { id: "contact", label: t("biz.contact") },
    { id: "website-qr", label: qrLabel },
  ];
  const callLabel = t("common.callNow");
  const website = details.website && /^https?:\/\//i.test(details.website) ? details.website : null;
  const money = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 });

  return (
    <MiniSiteFrame>
      <ScrollAwareHeader miniSite>
        <div className="wrap flex items-center justify-between gap-2 py-2.5 lg:min-h-[66px] lg:px-5">
          <a href="#home" className="flex min-w-0 items-center gap-2 font-display text-base font-extrabold lg:max-w-[29%]">
            {logo && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={logo} alt="" width={32} height={32} className="h-8 w-8 shrink-0 rounded-lg bg-white object-contain" />
            )}
            <span className="truncate">{site.name}</span>
          </a>
          <div className="flex min-w-0 items-center gap-2">
          <nav aria-label={site.name} className="hidden min-w-0 flex-1 gap-1 overflow-x-auto [scrollbar-width:none] lg:flex [&::-webkit-scrollbar]:hidden">
            {sections.map(({ id, label }) => <a key={id} href={`#${id}`} className="shrink-0 rounded-full px-3 py-2 text-sm font-semibold text-soft transition-colors hover:bg-surface2 hover:text-primary">{label}</a>)}
          </nav>
          <a href="#contact" className="btn-primary hidden shrink-0 !rounded-full !px-4 !py-2 lg:inline-flex">{t("biz.contact")}</a>
          <MiniSiteThemeToggle />
          </div>
        </div>
      </ScrollAwareHeader>
      <section className={`relative isolate mx-auto mt-3 max-w-[78rem] overflow-hidden rounded-[1.75rem] bg-gradient-to-br text-white shadow-xl sm:mt-5 sm:rounded-[2.5rem] ${theme.hero}`}>
        <div aria-hidden="true" className="mini-hero-glow pointer-events-none absolute inset-0 -z-10" />
        <div aria-hidden="true" className="jaali pointer-events-none absolute inset-0 -z-10 opacity-[.07]" />
        <div className="wrap px-6 py-6 sm:px-10 sm:py-9 lg:px-14">
          <Link href={business ? `/business/${encodeURIComponent(business.slug)}` : "/"} className="inline-flex items-center gap-2 text-sm font-semibold text-white/80 hover:text-white">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            {business ? (locale === "hi" ? "\u0932\u093f\u0938\u094d\u091f\u093f\u0902\u0917 \u092a\u0930 \u0935\u093e\u092a\u0938" : "Back to listing") : "Ghazipur Online"}
          </Link>
          <div className={`grid items-center gap-8 py-8 sm:py-12 lg:py-16 ${cover ? "lg:grid-cols-[1.05fr_.95fr] lg:gap-12" : "mx-auto max-w-3xl"}`}>
            <div className="mini-enter min-w-0">
              {logo && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={logo} alt="" width={88} height={88} className="mb-4 h-[88px] w-[88px] rounded-2xl border border-white/20 bg-white p-2 object-contain shadow-lg" />
              )}
              <div className="flex flex-wrap items-center gap-2 text-sm font-medium">
                {category && <span className="rounded-full bg-white/10 px-3 py-1">{categoryName(locale, category)}</span>}
                {business?.isVerified && <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-1"><ShieldCheck className="h-4 w-4" />{t("biz.verified")}</span>}
              </div>
              <h1 className="mt-3 max-w-4xl break-words text-[clamp(2.3rem,5.3vw,4.7rem)] font-extrabold leading-[1.03] tracking-tight">{site.name}</h1>
              {details.tagline && <p className={`mt-4 max-w-2xl break-words text-lg font-medium sm:text-xl ${theme.accent}`}>{details.tagline}</p>}
              {!details.tagline && details.description && <p className="mt-4 line-clamp-3 max-w-xl break-words text-base leading-relaxed text-white/80">{details.description}</p>}
              {address && <p className="mt-4 flex items-start gap-2 text-white/85"><MapPin className="mt-1 h-4 w-4 shrink-0" aria-hidden="true" />{address}</p>}
              <div className="mt-7 flex flex-wrap gap-2.5">
                <a href="#contact" className="btn-ghost !rounded-full !border-transparent !bg-white !px-5 !text-slate-950 hover:!bg-white/90"><MessageCircle className="h-4 w-4" aria-hidden="true" />{t("biz.contact")}</a>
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
              <div className="mini-enter mini-enter-later mini-cover-enter overflow-hidden rounded-[2rem] border border-white/20 bg-white/10 p-2 shadow-2xl">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={cover} alt={site.name} className="aspect-[4/3] w-full rounded-[1.6rem] object-cover sm:aspect-[16/10]" fetchPriority="high" />
              </div>
            )}
          </div>
        </div>
      </section>
      <div className="wrap pb-14">
        {(directions || listedHours.length > 0 || details.hours || socials && Object.values(socials).some(Boolean)) && (
          <div className="mini-enter mini-enter-later mt-5 flex flex-wrap items-center gap-x-6 gap-y-3 rounded-2xl border border-line bg-surface px-5 py-4 shadow-sm">
            {directions && <a href={directions} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"><Navigation className="h-4 w-4" aria-hidden="true" />{t("common.directions")}</a>}
            {listedHours.length > 0 ? <a href="#contact" className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"><Clock className="h-4 w-4" aria-hidden="true" />{hoursLabel}</a>
              : details.hours && <span className="inline-flex items-center gap-2 text-sm text-soft"><Clock className="h-4 w-4 text-primary" aria-hidden="true" />{details.hours}</span>}
            {socials && <SocialLinks links={socials} size="sm" />}
          </div>
        )}
        <div className="mt-7 grid items-start gap-6">
          <div className="min-w-0 space-y-6">
            <section id="about" className="mini-scroll-in card scroll-mt-28 border-l-4 border-l-primary p-6 sm:p-8">
              <h2 className="text-2xl font-bold">{t("biz.about")}</h2>
              <p className="mt-3 max-w-prose whitespace-pre-line break-words text-soft">{details.description || details.tagline || site.name}</p>
              {media.length > 0 && <div id="gallery" className="mt-6 scroll-mt-28"><Gallery items={media} name={site.name} /></div>}
            </section>
            {details.mission && <section id="mission" className="mini-scroll-in card scroll-mt-28 p-6 sm:p-8">
              <h2 className="flex items-center gap-2 text-2xl font-bold"><Target className="h-5 w-5 text-primary" aria-hidden="true" />{missionLabel}</h2>
              <p className="mt-3 max-w-prose whitespace-pre-line break-words text-soft">{details.mission}</p>
            </section>}
            {!!details.services?.length && <section id="services" className="mini-scroll-in card scroll-mt-28 p-6 sm:p-8">
              <h2 className="text-2xl font-bold">{t("biz.services")}</h2>
              <ul className="mini-service-grid mt-4 grid gap-3 sm:grid-cols-2">
                {details.services.map((service, i) => (
                  <li key={i} className="mini-service-card rounded-2xl border border-line bg-surface2/60 p-5 motion-safe:transition-transform motion-safe:hover:-translate-y-1 hover:border-primary">
                    <p className="break-words font-semibold">{service.title}</p>
                    {service.description && <p className="mt-1 break-words text-sm text-soft">{service.description}</p>}
                    {service.price != null && <p className="mt-2 font-semibold text-primary">{money.format(service.price)}</p>}
                  </li>
                ))}
              </ul>
            </section>}
          </div>
        </div>
        {!!details.faqs?.length && (
          <section id="faq" className="mini-scroll-in card mt-7 scroll-mt-28 p-6 sm:p-8">
            <h2 className="mb-4 text-2xl font-bold">{hi ? "अक्सर पूछे गए सवाल" : "Frequently asked questions"}</h2>
            <div className="divide-y divide-line">
              {details.faqs.map(({ question, answer }, index) => (
                <details key={`${index}-${question}`} className="group py-3">
                  <summary className="flex cursor-pointer list-none items-start justify-between gap-3 font-semibold [&::-webkit-details-marker]:hidden">
                    <span className="min-w-0 break-words">{question}</span><ChevronDown className="h-5 w-5 shrink-0 text-primary group-open:rotate-180" aria-hidden="true" />
                  </summary>
                  <p className="mt-2 max-w-prose break-words text-sm text-soft">{answer}</p>
                </details>
              ))}
            </div>
          </section>
        )}
        <section id="contact" className="mini-scroll-in mt-8 grid scroll-mt-28 gap-5 lg:grid-cols-[.85fr_1.15fr]">
          <div className="card space-y-4 border-t-4 border-t-primary p-6 sm:p-8">
            <h2 className="text-2xl font-bold">{t("biz.contact")}</h2>
            {address && <p className="text-sm text-soft">{address}</p>}
            {callUrl && <a href={callUrl} className="flex items-center gap-2 text-sm font-semibold text-primary"><Phone className="h-4 w-4" aria-hidden="true" />{details.phone}</a>}
            {whatsappUrl && <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-sm font-semibold text-primary"><MessageCircle className="h-4 w-4" aria-hidden="true" />{t("common.whatsapp")}</a>}
            {listedHours.length > 0 ? (
              <div className="rounded-xl border border-line bg-surface2/50 p-3 text-sm">
                <h3 className="mb-2 flex items-center gap-2 font-semibold"><Clock className="h-4 w-4 text-primary" aria-hidden="true" />{hoursLabel}</h3>
                <dl className="space-y-1.5">
                  {listedHours.map(({ key, label, opens, closes }) => (
                    <div key={key} className="flex flex-wrap justify-between gap-x-3">
                      <dt>{label}</dt>
                      <dd className="text-soft">{formatTime(opens)} - {formatTime(closes)}{closes < opens ? " (+1 day)" : ""}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            ) : details.hours && <p className="flex items-start gap-2 break-words text-sm text-soft"><Clock className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />{details.hours}</p>}
            {details.email && <a href={`mailto:${details.email}`} className="flex items-start gap-2 break-all text-sm font-semibold text-primary"><Mail className="h-4 w-4 shrink-0" aria-hidden="true" />{details.email}</a>}
            {website && <a href={website} target="_blank" rel="noopener noreferrer" className="flex items-start gap-2 break-all text-sm font-semibold text-primary"><ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />{website.replace(/^https?:\/\//i, "")}</a>}
            {socials && <SocialLinks links={socials} size="sm" />}
            {directions && <a href={directions} target="_blank" rel="noopener noreferrer" className="btn-ghost w-full">
              <Navigation className="h-4 w-4 text-primary" aria-hidden="true" />{t("common.directions")}
            </a>}
            {vcard && <a href={`data:text/vcard;charset=utf-8,${encodeURIComponent(vcard)}`} download={`${site._id}.vcf`} className="btn-ghost w-full">
              <ContactRound className="h-4 w-4 text-primary" aria-hidden="true" />{hi ? "संपर्क सेव करें" : "Save contact"}
            </a>}
            {googleBusiness && <a href={googleBusiness} target="_blank" rel="noopener noreferrer" className="btn-ghost w-full"><ExternalLink className="h-4 w-4" aria-hidden="true" />Google Business Profile</a>}
          </div>
          {whatsappUrl && (
            <div className="card p-6 sm:p-8">
              <h2 className="mb-4 text-2xl font-bold">{hi ? "संदेश भेजें" : "Send an enquiry"}</h2>
              <MiniSiteContactForm number={whatsapp} name={site.name} hi={hi} />
            </div>
          )}
        </section>
        <section id="website-qr" className="mini-scroll-in card mt-7 flex scroll-mt-28 flex-col items-center gap-5 p-5 sm:flex-row sm:p-7">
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
      <footer className="border-t border-white/10 bg-[#0b1425] text-white">
        <div className="wrap pt-9 sm:pt-12">
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-8 lg:grid-cols-[1.2fr_.8fr_1fr]">
            <div className="col-span-2 lg:col-span-1">
              <a href="#home" className="inline-flex min-w-0 items-center gap-3 font-display text-xl font-extrabold hover:text-white/85">
                {logo && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={logo} alt="" width={44} height={44} loading="lazy" className="h-11 w-11 shrink-0 rounded-xl bg-white p-1 object-contain" />
                )}
                <span className="min-w-0 break-words">{site.name}</span>
              </a>
              {details.tagline && <p className="mt-2 max-w-xs break-words text-sm leading-relaxed text-slate-300">{details.tagline}</p>}
              {socials && <div className="mt-4"><SocialLinks links={socials} tone="onDark" size="sm" /></div>}
            </div>
            <nav aria-label={hi ? "\u091d\u091f\u092a\u091f \u0932\u093f\u0902\u0915" : "Quick links"} className="min-w-0">
              <h2 className="mb-3 text-base font-bold">{hi ? "\u091d\u091f\u092a\u091f \u0932\u093f\u0902\u0915" : "Quick links"}</h2>
              <ul className="space-y-2 text-sm text-slate-300">
                {sections.map(({ id, label }) => <li key={id}><a href={`#${id}`} className="hover:text-white hover:underline">{label}</a></li>)}
              </ul>
            </nav>
            <div className="min-w-0">
              <h2 className="mb-3 text-base font-bold">{t("biz.contact")}</h2>
              <ul className="space-y-3 break-words text-sm text-slate-300">
                {address && <li className="flex gap-2"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-sky-300" aria-hidden="true" /><span className="min-w-0">{address}</span></li>}
                {callUrl && <li><a href={callUrl} className="flex items-start gap-2 hover:text-white hover:underline"><Phone className="mt-0.5 h-4 w-4 shrink-0 text-sky-300" aria-hidden="true" />{details.phone}</a></li>}
                {whatsappUrl && <li><a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="flex items-start gap-2 hover:text-white hover:underline"><MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" aria-hidden="true" />{t("common.whatsapp")}</a></li>}
                {details.email && <li><a href={`mailto:${details.email}`} className="flex items-start gap-2 hover:text-white hover:underline"><Mail className="mt-0.5 h-4 w-4 shrink-0 text-sky-300" aria-hidden="true" /><span className="min-w-0 break-all">{details.email}</span></a></li>}
                {directions && <li><a href={directions} target="_blank" rel="noopener noreferrer" className="flex items-start gap-2 hover:text-white hover:underline"><Navigation className="mt-0.5 h-4 w-4 shrink-0 text-sky-300" aria-hidden="true" />{t("common.directions")}</a></li>}
              </ul>
            </div>
          </div>
          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/5 p-4 sm:mt-10 sm:px-6">
            <Link href="/" className="text-sm font-semibold text-slate-100 hover:underline">Built with Ghazipur Online</Link>
            <Link href="/help" className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-bold text-slate-950 hover:bg-sky-100">
              Get a mini website <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
          <div className={`mt-6 border-t border-white/10 pt-4 text-xs text-slate-400 max-lg:pb-[calc(4.75rem+env(safe-area-inset-bottom,0px))] ${callUrl || whatsappUrl ? "pb-6 pr-32" : "pb-5"}`}>
            &copy; {new Date().getFullYear()} {site.name}
          </div>
        </div>
      </footer>
      <MiniSiteMobileNav sections={sections} label={site.name} />
      {(callUrl || whatsappUrl) && (
        <details className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-4 z-40 max-lg:bottom-[calc(4.5rem+env(safe-area-inset-bottom,0px))]">
          <summary aria-label={t("biz.contact")} title={t("biz.contact")} className="flex cursor-pointer list-none flex-col items-center gap-1.5 rounded-full border border-line bg-surface p-1.5 shadow-xl transition hover:border-primary [&::-webkit-details-marker]:hidden">
            {callUrl && <span className="grid h-10 w-10 place-items-center rounded-full bg-primary text-onprimary"><Phone className="h-5 w-5" aria-hidden="true" /></span>}
            {whatsappUrl && (
              <span className="relative grid h-10 w-10 place-items-center rounded-full bg-[#087f5b] text-white" aria-hidden="true">
                <MessageCircle className="h-6 w-6" />
                <Phone className="absolute left-1/2 top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2" />
              </span>
            )}
          </summary>
          <div className="card absolute bottom-full right-0 mb-2 grid min-w-44 gap-2 p-2 shadow-xl">
            {callUrl && <a href={callUrl} className="btn-ghost"><Phone className="h-4 w-4" aria-hidden="true" />{callLabel}</a>}
            {whatsappUrl && <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="btn-ghost"><MessageCircle className="h-4 w-4" aria-hidden="true" />{t("common.whatsapp")}</a>}
          </div>
        </details>
      )}
    </MiniSiteFrame>
  );
}
