import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { cache } from "react";
import { ArrowLeft, Clock, ExternalLink, Mail, MapPin, MessageCircle, Navigation, Phone, ShieldCheck } from "lucide-react";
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
  return { title: site.name, description, openGraph: { title: site.name, description } };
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
  const digits = (details.whatsapp ?? details.phone ?? "").replace(/\D/g, "");
  const whatsapp = digits.length === 10 ? `91${digits}` : digits;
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
  const sections = [
    ...(details.description || media.length ? [{ id: "about", label: t("biz.about") }] : []),
    ...(details.services?.length ? [{ id: "services", label: t("biz.services") }] : []),
    { id: "contact", label: t("biz.contact") },
  ];
  const callLabel = t("common.callNow");
  const website = details.website && /^https?:\/\//i.test(details.website) ? details.website : null;
  const money = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 });

  return (
    <article className="min-h-dvh bg-bg">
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
                {whatsapp.length >= 7 && <a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noopener noreferrer" className="btn-ghost !border-white/25 !bg-white/10 !text-white">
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
        <nav aria-label={site.name} className="-mt-4 relative flex w-fit max-w-full flex-wrap gap-1 rounded-2xl border border-line bg-surface p-1.5 shadow-lift">
          {sections.map(({ id, label }) => <a key={id} href={`#${id}`} className="rounded-xl px-3 py-2 text-sm font-semibold text-primary hover:bg-surface2">{label}</a>)}
        </nav>
        <div className="mt-7 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="min-w-0 space-y-6">
            {(details.description || media.length > 0) && <section id="about" className="card scroll-mt-4 p-6 sm:p-8">
              <h2 className="text-2xl font-bold">{t("biz.about")}</h2>
              {details.description && <p className="mt-3 max-w-prose whitespace-pre-line break-words text-soft">{details.description}</p>}
              {media.length > 0 && <div className="mt-6"><Gallery items={media} name={site.name} /></div>}
            </section>}
            {!!details.services?.length && <section id="services" className="card scroll-mt-4 p-6 sm:p-8">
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
          <section id="contact" className="card scroll-mt-4 space-y-4 border-t-4 border-t-primary p-6 lg:col-start-2 lg:sticky lg:top-6">
            <h2 className="text-2xl font-bold">{t("biz.contact")}</h2>
            {address && <p className="text-sm text-soft">{address}</p>}
            {details.hours && <p className="flex items-start gap-2 break-words text-sm text-soft"><Clock className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />{details.hours}</p>}
            {details.email && <a href={`mailto:${details.email}`} className="flex items-start gap-2 break-all text-sm font-semibold text-primary"><Mail className="h-4 w-4 shrink-0" aria-hidden="true" />{details.email}</a>}
            {website && <a href={website} target="_blank" rel="noopener noreferrer" className="flex items-start gap-2 break-all text-sm font-semibold text-primary"><ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />{website.replace(/^https?:\/\//i, "")}</a>}
            {business?.socials && Object.values(business.socials).some(Boolean) && <SocialLinks links={business.socials} size="sm" />}
            {directions && <a href={directions} target="_blank" rel="noopener noreferrer" className="btn-ghost w-full">
              <Navigation className="h-4 w-4 text-primary" aria-hidden="true" />{t("common.directions")}
            </a>}
          </section>
        </div>
      </div>
    </article>
  );
}
