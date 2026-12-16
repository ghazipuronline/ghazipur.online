import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import StoredPhoto from "@/components/StoredPhoto";
import { getLocale } from "@/lib/i18n/server";
import { liveClause } from "@/lib/live";
import { listingDetails, localizeMiniSite, miniSitePalettes } from "@/lib/mini-site";
import { connectDB } from "@/lib/mongodb";
import { Business } from "@/models/Business";
import { MiniSite } from "@/models/MiniSite";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getLocale()) === "hi" ? "ग्राहकों की वेबसाइट्स" : "Customer websites" };
}

export default async function WebsitesPage() {
  const [locale] = await Promise.all([getLocale(), connectDB()]);
  const hindi = locale === "hi";
  const sites = await MiniSite.find({ published: true }).sort({ createdAt: -1 }).lean();
  const businessIds = sites.flatMap((site) => site.businessId ? [site.businessId] : []);
  const businesses = businessIds.length ? await Business.find({
    _id: { $in: businessIds }, status: "APPROVED", $and: [liveClause()],
  }).select("description publicPhone publicEmail address localityName pincode websiteUrl services socials media profilePhoto logoUrl").lean() : [];
  const businessById = new Map(businesses.map((business) => [String(business._id), business]));
  const cards = sites.flatMap((site) => {
    const business = site.businessId ? businessById.get(String(site.businessId)) : undefined;
    if (site.businessId && !business) return [];
    const { name, details } = localizeMiniSite(site.name, site.details ?? (business ? listingDetails(business) : {}), locale);
    const photo = details.media?.find((item) => item.type === "image")?.url
      || business?.media?.find((item) => item.type === "image")?.url;
    const logo = details.logo?.url || business?.logoUrl || business?.profilePhoto?.url;
    return [{ slug: site._id, name, details, photo, logo }];
  });

  return (
    <div>
      <header className="grad-hero text-white bg-[linear-gradient(90deg,#08152be8,#08152b65),url(/login-bazaar.webp)] bg-cover bg-center">
        <div className="wrap py-12 lg:py-16">
          <h1 className="text-3xl font-extrabold sm:text-5xl">{hindi ? "ग्राहकों की वेबसाइट्स" : "Customer websites"}</h1>
          <p className="mt-3 max-w-xl text-white/85">{hindi ? "गाज़ीपुर के स्थानीय व्यवसायों की वेबसाइट्स देखें। वहाँ उनकी सेवाएँ, फ़ोटो और संपर्क की जानकारी मिलेगी।" : "Explore websites we have built for local businesses in Ghazipur. See their services, photos and contact details."}</p>
        </div>
      </header>
      <section className="wrap py-8 lg:py-10">
        {cards.length ? (
          <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {cards.map(({ slug, name, details, photo, logo }) => {
              const palette = miniSitePalettes[details.theme ?? "ocean"] ?? miniSitePalettes.ocean;
              return (
                <li key={slug} className="card card-hover overflow-hidden">
                  <Link href={"/site/" + encodeURIComponent(slug)} className="group flex h-full flex-col">
                    <div className="grid aspect-[16/9] place-items-center overflow-hidden text-white" style={{ backgroundImage: "linear-gradient(135deg," + palette.from + "," + palette.to + ")" }}>
                      {photo ? (
                        <StoredPhoto src={photo} alt="" sizes="(min-width: 1280px) 400px, (min-width: 640px) 50vw, 100vw" loading="lazy" className="h-full w-full min-h-0 object-cover" />
                      ) : logo ? (
                        <StoredPhoto src={logo} alt="" width={96} height={96} sizes="96px" loading="lazy" className="h-24 w-24 rounded-2xl bg-white p-2 object-contain" />
                      ) : (
                        <span aria-hidden="true" className="text-5xl font-extrabold">{Array.from(name.trim()).slice(0, 1).join("")}</span>
                      )}
                    </div>
                    <div className="flex flex-1 flex-col p-5">
                      <h2 className="break-words text-xl font-extrabold">{name}</h2>
                      <p className="mb-4 mt-2 line-clamp-3 break-words text-sm leading-relaxed text-soft">{details.tagline || details.description || details.address || (hindi ? "सेवाओं और संपर्क की जानकारी वेबसाइट पर देखें।" : "Visit the website for services and contact details.")}</p>
                      <span className="mt-auto inline-flex items-center gap-2 text-sm font-semibold text-primary">{hindi ? "वेबसाइट देखें" : "Visit website"} <ArrowUpRight className="h-4 w-4" aria-hidden="true" /></span>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="card p-6 text-soft">{hindi ? "अभी कोई ग्राहक वेबसाइट प्रकाशित नहीं हुई है।" : "Customer websites will appear here after they are published."}</p>
        )}
      </section>
    </div>
  );
}
