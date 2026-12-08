import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { ArrowLeft, Mail, MapPin, MessageCircle, Navigation, ShieldCheck } from "lucide-react";
import DirectCallButton from "@/components/DirectCallButton";
import Gallery from "@/components/Gallery";
import ShareButton from "@/components/ShareButton";
import SocialLinks from "@/components/SocialLinks";
import { getI18n } from "@/lib/i18n/server";
import { categoryName, districtName, localityLabelFromSlug } from "@/lib/i18n/dict";
import { liveClause } from "@/lib/live";
import { mapsLink } from "@/lib/maps";
import { connectDB } from "@/lib/mongodb";
import { Business } from "@/models/Business";
import "@/models/Category";
import "@/models/District";

const getBusiness = cache(async (slug: string) => {
  await connectDB();
  return Business.findOne({ slug, status: "APPROVED", $and: [liveClause()] })
    .populate("categoryId", "name nameHi").populate("districtId", "name nameHi slug").lean();
});

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const business = await getBusiness((await params).slug);
  if (!business) return {};
  const description = (business.description || business.address).slice(0, 160);
  return { title: business.name, description, openGraph: { title: business.name, description } };
}

export default async function BusinessMiniSite({ params }: Props) {
  const { slug } = await params;
  const [business, { locale, t }] = await Promise.all([getBusiness(slug), getI18n()]);
  if (!business) notFound();

  const category = business.categoryId as unknown as { name: string; nameHi?: string } | null;
  const district = business.districtId as unknown as { name: string; nameHi?: string; slug: string } | null;
  const locality = localityLabelFromSlug(locale, business.localitySlug, business.localityName);
  const address = [business.address, locality, districtName(locale, district), business.pincode].filter(Boolean).join(", ");
  const directions = mapsLink({ lat: business.lat, lng: business.lng, query: `${business.name}, ${address}` });
  const digits = business.publicPhone.replace(/\D/g, "");
  const whatsapp = digits.length === 10 ? `91${digits}` : digits;
  const media = (business.media || []).map(({ url, type }) => ({ url, type }));
  const photo = business.profilePhoto?.url || business.logoUrl;
  const sections = [
    { id: "about", label: t("biz.about") },
    ...(business.services?.length ? [{ id: "services", label: t("biz.services") }] : []),
    { id: "contact", label: t("biz.contact") },
  ];

  return (
    <article className="min-h-dvh bg-bg">
      <section className="grad-hero relative isolate overflow-hidden text-white">
        <div aria-hidden="true" className="jaali pointer-events-none absolute inset-0 -z-10 opacity-[.09]" />
        <div className="wrap py-6 sm:py-10">
          <Link href={`/business/${encodeURIComponent(slug)}`} className="inline-flex items-center gap-2 text-sm font-semibold text-white/80 hover:text-white">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            {locale === "hi" ? "लिस्टिंग पर वापस" : "Back to listing"}
          </Link>
          <div className="flex flex-col items-start gap-5 py-9 sm:flex-row sm:items-center sm:gap-8 sm:py-14">
            {photo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={photo} alt="" className="h-24 w-24 shrink-0 rounded-3xl border border-white/30 object-cover shadow-xl sm:h-36 sm:w-36" />
            ) : (
              <div aria-hidden="true" className="grid h-24 w-24 shrink-0 place-items-center rounded-3xl bg-white/15 text-5xl font-bold sm:h-36 sm:w-36">
                {Array.from(business.name.trim())[0]?.toUpperCase()}
              </div>
            )}
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-sm font-medium">
                {category && <span className="rounded-full bg-white/15 px-3 py-1">{categoryName(locale, category)}</span>}
                {business.isVerified && <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-1"><ShieldCheck className="h-4 w-4" />{t("biz.verified")}</span>}
              </div>
              <h1 className="mt-3 break-words text-4xl font-extrabold leading-tight sm:text-6xl">{business.name}</h1>
              <p className="mt-3 flex items-start gap-2 text-white/85"><MapPin className="mt-1 h-4 w-4 shrink-0 text-sun" aria-hidden="true" />{address}</p>
              <div className="mt-6 flex flex-wrap gap-2">
                <DirectCallButton businessId={String(business._id)} phone={business.publicPhone} />
                {whatsapp.length >= 10 && <a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noopener noreferrer" className="btn-ghost !border-white/25 !bg-white/10 !text-white">
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />{t("common.whatsapp")}
                </a>}
                <ShareButton title={business.name} className="btn-ghost !border-white/25 !bg-white/10 !text-white" />
              </div>
            </div>
          </div>
        </div>
      </section>
      <div className="wrap pb-14">
        <nav aria-label={business.name} className="flex flex-wrap gap-2 py-5">
          {sections.map(({ id, label }) => <a key={id} href={`#${id}`} className="rounded-full border border-line bg-surface px-4 py-2 text-sm font-semibold text-primary hover:border-primary">{label}</a>)}
        </nav>
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="min-w-0 space-y-6">
            <section id="about" className="card scroll-mt-4 p-6 sm:p-8">
              <h2 className="text-2xl font-bold">{t("biz.about")}</h2>
              <p className="mt-3 max-w-prose whitespace-pre-line break-words text-soft">{business.description || t("biz.noDescription")}</p>
              {media.length > 0 && <div className="mt-6"><Gallery items={media} name={business.name} /></div>}
            </section>
            {!!business.services?.length && <section id="services" className="card scroll-mt-4 p-6 sm:p-8">
              <h2 className="text-2xl font-bold">{t("biz.services")}</h2>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {business.services.map((service, i) => (
                  <li key={i} className="rounded-2xl border border-line bg-surface2 p-4">
                    <p className="font-semibold">{service.title}</p>
                    {service.description && <p className="mt-1 text-sm text-soft">{service.description}</p>}
                    {service.price != null && <p className="mt-2 font-semibold text-primary">{new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 }).format(service.price)}</p>}
                  </li>
                ))}
              </ul>
            </section>}
          </div>
          <section id="contact" className="card scroll-mt-4 space-y-4 p-6 lg:sticky lg:top-6">
            <h2 className="text-2xl font-bold">{t("biz.contact")}</h2>
            <p className="text-sm text-soft">{address}</p>
            {business.publicEmail && <a href={`mailto:${business.publicEmail}`} className="flex items-start gap-2 break-all text-sm font-semibold text-primary"><Mail className="h-4 w-4 shrink-0" aria-hidden="true" />{business.publicEmail}</a>}
            {business.socials && Object.values(business.socials).some(Boolean) && <SocialLinks links={business.socials} size="sm" />}
            <a href={directions} target="_blank" rel="noopener noreferrer" className="btn-ghost w-full">
              <Navigation className="h-4 w-4 text-primary" aria-hidden="true" />{t("common.directions")}
            </a>
          </section>
        </div>
      </div>
    </article>
  );
}
