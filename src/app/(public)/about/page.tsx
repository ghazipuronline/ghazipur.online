import type { Metadata } from "next";
import StoredPhoto from "@/components/StoredPhoto";
import RichText from "@/components/RichText";
import { getSiteContent } from "@/lib/site-settings";
import { getLocale } from "@/lib/i18n/server";
import { L } from "@/lib/site-defaults";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const [site, locale] = await Promise.all([getSiteContent(), getLocale()]);
  return { title: L(site.pages.about.title, locale) };
}

export default async function Page() {
  const [site, locale] = await Promise.all([getSiteContent(), getLocale()]);
  const doc = site.pages.about;
  const name = L(doc.adminName, locale);
  const intro = L(doc.adminIntro, locale);
  const hi = locale === "hi";
  const media = doc.additionalVideo
    ? [{ id: "about-second-video", url: doc.additionalVideo, type: "video" as const }, ...doc.media]
    : doc.media;

  return (
    <div>
      <header className="bg-slate-900 bg-[linear-gradient(90deg,#08152bf0,#08152b78),url(/ghazipur/ganga-ghat.jpg)] bg-cover bg-[center_55%] text-white">
        <div className="wrap pb-20 pt-10 sm:pb-24 sm:pt-14">
          <h1 className="text-3xl font-extrabold sm:text-5xl">{L(doc.title, locale)}</h1>
        </div>
      </header>
      <div className="wrap relative -mt-8 space-y-6 pb-12">
        <div className={doc.featuredVideo ? "grid items-start gap-6 lg:grid-cols-[1.1fr_1fr]" : "mx-auto max-w-3xl"}>
          {doc.featuredVideo && (
            <section className="card overflow-hidden shadow-lift">
              <h2 className="px-5 py-4 text-lg font-extrabold sm:text-xl">{hi ? "ग़ाज़ीपुर ऑनलाइन का परिचय" : "Meet Ghazipur Online"}</h2>
              <video src={doc.featuredVideo} controls playsInline preload="metadata" poster="/ghazipur/ghazipur-city.jpg" className="aspect-video w-full bg-slate-950 object-contain" aria-label={hi ? "परिचय वीडियो" : "Introduction video"} />
            </section>
          )}
          <article className="card p-6 shadow-lift sm:p-8"><RichText text={L(doc.body, locale)} /></article>
        </div>
        {(name || intro || doc.photo || doc.video) && (
          <section className="card grid gap-5 p-5 shadow-lift sm:p-7">
            <div className="flex flex-wrap items-start gap-5 sm:flex-nowrap">
              {doc.photo && <StoredPhoto src={doc.photo} alt={name} width={112} height={112} sizes="112px" className="h-28 w-28 shrink-0 rounded-2xl object-cover" />}
              <div className="min-w-0">
                <h2 className="break-words text-2xl font-extrabold">{name || (hi ? "एडमिन परिचय" : "Meet the admin")}</h2>
                {intro && <p className="mt-3 whitespace-pre-line break-words text-soft">{intro}</p>}
              </div>
            </div>
            {doc.video && <video src={doc.video} controls playsInline preload="none" className="max-h-[28rem] w-full rounded-2xl bg-black" aria-label={hi ? "एडमिन परिचय वीडियो" : "Admin introduction video"} />}
          </section>
        )}
        {media.length > 0 && (
          <section className="card p-5 shadow-lift sm:p-7">
            <h2 className="mb-4 text-2xl font-extrabold">{hi ? "फ़ोटो और वीडियो" : "Photos and videos"}</h2>
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {media.map(({ id, url, type }) => (
                <li key={id} className="overflow-hidden rounded-xl bg-surface2">
                  {type === "video" ? (
                    <video src={url} controls playsInline preload="none" className="aspect-video w-full bg-black object-contain" />
                  ) : (
                    <StoredPhoto src={url} alt="" loading="lazy" sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="aspect-video w-full object-contain" />
                  )}
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
}
