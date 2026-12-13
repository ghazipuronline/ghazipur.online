import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import { sharePreview } from "@/lib/share-preview";
import "./globals.css";
import { getCurrentDistrict } from "@/lib/district";
import { auth } from "@/lib/auth";
import { getI18n, getLocale } from "@/lib/i18n/server";
import { I18nProvider } from "@/components/I18nProvider";
import { ToastProvider } from "@/components/Toast";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import MobileNav from "@/components/MobileNav";
import { getPublicCategories } from "@/lib/public-directory";
import { categoryName } from "@/lib/i18n/dict";
import { getSiteContent } from "@/lib/site-settings";
import { L } from "@/lib/site-defaults";
import AnnouncementBar from "@/components/AnnouncementBar";
import SiteFrame from "@/components/SiteFrame";

export const dynamic = "force-dynamic";

const themeScript = `(function(){try{document.documentElement.dataset.theme=localStorage.getItem('gz-theme')==='dark'?'dark':'light'}catch(e){document.documentElement.dataset.theme='light'}})()`;

export const viewport: Viewport = {
  width: "device-width", initialScale: 1, viewportFit: "cover",
  themeColor: [{ media: "(prefers-color-scheme: light)", color: "#F7F9FC" }, { media: "(prefers-color-scheme: dark)", color: "#050D1F" }],
};

export async function generateMetadata(): Promise<Metadata> {
  const [district, site, locale] = await Promise.all([getCurrentDistrict().catch(() => null), getSiteContent(), getLocale()]);
  const requestHeaders = await headers();
  const host = requestHeaders.get("host");
  const local = /^(localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/i.test(host ?? "");
  const protocol = local ? "http" : "https";
  const validHost = host && /^[a-z0-9.:[\]-]+$/i.test(host) ? host : null;
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  let metadataBase = new URL("https://ghazipur.in");
  try {
    metadataBase = new URL(configured || (validHost ? `${protocol}://${validHost}` : metadataBase.href));
  } catch { /* Retain the public default for malformed URLs. */ }
  const title = L(site.seo.title, locale) || district?.seoTitle || "Ghazipur Online: Local Business Directory";
  const description = L(site.seo.description, locale) || district?.seoDesc || "Discover local shops, doctors, and services in your district.";
  return {
    metadataBase,
    title: { default: title, template: `%s | ${district?.name || "Ghazipur"} Online` },
    description,
    ...sharePreview(title, description),
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [{ locale, t }, site, chrome] = await Promise.all([
    getI18n(),
    getSiteContent(),
    Promise.all([getCurrentDistrict(), auth(), getPublicCategories()]).catch(() => null),
  ]);
  const [district, session, categories] = chrome ?? [null, null, []];
  const navCats = categories.map((category) => ({
    slug: category.slug, label: categoryName(locale, category), icon: category.icon, isSubcategory: !!category.parentId,
  }));
  const role = (session?.user as { role?: string } | undefined)?.role;

  return (
    <html lang={locale} data-theme="light" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@500;600;700;800&family=Inter:wght@400;500;600&family=Poppins:wght@500;600;700&family=Hind:wght@400;500;600&family=Fraunces:ital,opsz,wght@1,9..144,600&family=Tiro+Devanagari+Hindi:ital@1&display=swap"
        />
        <style>{`:root{--font-display:'Plus Jakarta Sans','Poppins';--font-body:'Inter','Hind';--font-accent:'Fraunces','Tiro Devanagari Hindi'}`}</style>
      </head>
      <body className="flex min-h-screen flex-col overflow-x-hidden">
        <I18nProvider locale={locale}>
          <ToastProvider>
            <SiteFrame
              header={<>
                {site.general.announcement.enabled && <AnnouncementBar text={L(site.general.announcement.text, locale)} href={site.general.announcement.link} />}
                <SiteHeader t={t} role={role} signedIn={!!session?.user} />
              </>}
              footer={<>
                <SiteFooter locale={locale} t={t} site={site} categories={navCats.filter((category) => !category.isSubcategory).slice(0, 8)} domain={district?.domain || "ghazipur.in"} />
                <MobileNav categories={navCats} signedIn={!!session?.user} dashHref={role === "SUPER_ADMIN" || role === "STAFF" || role === "SEO_OPERATOR" ? "/admin" : "/dashboard"} />
              </>}
            >{children}</SiteFrame>
          </ToastProvider>
        </I18nProvider>
      </body>
    </html>
  );
}
