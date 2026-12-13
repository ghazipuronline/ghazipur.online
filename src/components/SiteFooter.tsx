import Link from "next/link";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { LogoFull } from "./Logo";
import SocialLinks from "./SocialLinks";
import type { Key, Locale } from "@/lib/i18n/dict";
import { L, type SiteContent } from "@/lib/site-defaults";

interface Props { locale: Locale; t: (k: Key, v?: Record<string, string | number>) => string; site: SiteContent; categories: { slug: string; label: string }[]; domain: string }

export default function SiteFooter({ locale, t, site, categories, domain }: Props) {
  const { contact } = site;
  const lk = "text-white/70 transition hover:text-white";
  return (
    <footer className="grad-hero relative mt-20 text-white">
      <div className="jaali pointer-events-none absolute inset-0 opacity-[.06]" />
      <div className="wrap relative grid grid-cols-2 gap-x-5 gap-y-9 py-10 sm:gap-x-9 lg:grid-cols-[1.5fr_.8fr_.9fr_1.3fr] lg:py-12">
        <div className="col-span-2 sm:col-span-1">
          <LogoFull forceDark className="h-14" />
          <p className="mt-3 max-w-xs text-sm text-white/70">{L(site.footer.about, locale)}</p>
          <p className="mb-2 mt-5 text-sm font-semibold">{t("footer.follow")}</p>
          <SocialLinks links={site.social} tone="onDark" />
        </div>
        <div>
          <h3 className="mb-3 font-display text-base font-bold">{t("footer.quick")}</h3>
          <ul className="space-y-2 text-sm">
            <li><Link className={lk} href="/search">{t("nav.browse")}</Link></li>
            <li><Link className={lk} href="/categories">{t("link.categories")}</Link></li>
            <li><Link className={lk} href="/login">{t("nav.freeListing")}</Link></li>
            <li><Link className={lk} href="/login">{t("nav.loginSignup")}</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="mb-3 font-display text-base font-bold">{t("footer.company")}</h3>
          <ul className="space-y-2 text-sm">
            <li><Link className={lk} href="/about">{t("link.about")}</Link></li>
            <li><Link className={lk} href="/help" prefetch={true}>{t("link.help")}</Link></li>
            <li><Link className={lk} href="/privacy">{t("link.privacy")}</Link></li>
            <li><Link className={lk} href="/terms">{t("link.terms")}</Link></li>
            <li><Link className={lk} href="/disclaimer">{t("link.disclaimer")}</Link></li>
          </ul>
        </div>
        <div className="col-span-2 sm:col-span-1">
          <h3 className="mb-3 font-display text-base font-bold">{t("footer.contact")}</h3>
          <ul className="space-y-2.5 text-sm text-white/75">
            <li className="flex gap-2.5"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-sun" />{L(contact.address, locale)}</li>
            <li className="flex gap-2.5"><Phone className="mt-0.5 h-4 w-4 shrink-0 text-sun" /><a className={lk} href={`tel:${contact.phone.replace(/\s/g, "")}`}>{contact.phone}</a></li>
            <li className="flex gap-2.5"><Mail className="mt-0.5 h-4 w-4 shrink-0 text-sun" /><a className={`${lk} break-all`} href={`mailto:${contact.email}`}>{contact.email}</a></li>
            <li className="flex gap-2.5"><Clock className="mt-0.5 h-4 w-4 shrink-0 text-sun" />{L(contact.hours, locale)}</li>
          </ul>
        </div>
      </div>
      {categories.length > 0 && (
        <div className="relative border-t border-white/10">
          <div className="wrap flex flex-wrap items-center gap-x-1 gap-y-1 py-3 text-xs text-white/60">
            <span className="mr-2 font-semibold text-white/80">{t("footer.popularCats")}:</span>
            {categories.map((c, i) => <span key={c.slug}><Link href={`/search?category=${c.slug}`} className="transition hover:text-white">{c.label}</Link>{i < categories.length - 1 && <span className="mx-1.5 text-white/30">|</span>}</span>)}
          </div>
        </div>
      )}
      <div className="relative border-t border-white/10 bg-black/20">
        <div className="wrap flex flex-col justify-between gap-1 py-3.5 text-xs text-white/60 sm:flex-row">
          <span>{t("footer.rights", { y: new Date().getFullYear(), domain })}</span>
          <span>{locale === "hi" && site.general.tagline.hi === "Ghazipur Ka Business, Ab Online." ? "गाज़ीपुर का बिज़नेस, अब ऑनलाइन।" : L(site.general.tagline, locale)}</span>
        </div>
      </div>
    </footer>
  );
}
