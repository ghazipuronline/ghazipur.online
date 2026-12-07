import type { Metadata } from "next";
import ContentPage from "@/components/ContentPage";
import { getSiteContent } from "@/lib/site-settings";
import { getLocale } from "@/lib/i18n/server";
import { L } from "@/lib/site-defaults";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const [site, locale] = await Promise.all([getSiteContent(), getLocale()]);
  return { title: L(site.pages.disclaimer.title, locale) };
}

export default async function Page() {
  const [site, locale] = await Promise.all([getSiteContent(), getLocale()]);
  const doc = site.pages.disclaimer;
  return <ContentPage title={L(doc.title, locale)} body={L(doc.body, locale)} />;
}
