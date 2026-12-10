import type { Metadata } from "next";
import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { getSiteContent } from "@/lib/site-settings";
import { getI18n } from "@/lib/i18n/server";
import { L } from "@/lib/site-defaults";
import HelpForm from "./HelpForm";
import Faq from "./Faq";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Help and Support" };

export default async function HelpPage() {
  const [site, { locale, t }] = await Promise.all([getSiteContent(), getI18n()]);
  const h = site.pages.help, c = site.contact;
  const topics = [t("help.t1"), t("help.t2"), t("help.t3"), t("help.t4"), t("help.t5")];
  return (
    <div>
      <div className="grad-hero text-white"><div className="wrap py-14 sm:py-16"><h1 className="text-3xl font-extrabold sm:text-5xl">{L(h.title, locale)}</h1><p className="mt-3 max-w-2xl text-white/80">{L(h.intro, locale)}</p></div></div>
      <div className="wrap -mt-6 grid gap-6 pb-6 lg:grid-cols-[1.2fr_1fr]">
        <section className="card p-6 shadow-lift sm:p-8">
          <h2 className="text-2xl font-extrabold">{t("help.faq")}</h2>
          <Faq items={h.faqs.map((f) => ({ q: L(f.q, locale), a: L(f.a, locale) }))} />
        </section>
        <div className="space-y-6">
          <section className="card p-6 shadow-lift sm:p-8"><h2 className="mb-4 text-2xl font-extrabold">{t("help.send")}</h2><HelpForm topics={topics} web3FormsKey={process.env.WEB3FORMS_ACCESS_KEY?.trim()} /></section>
          <section className="card p-6">
            <h2 className="mb-4 font-display text-lg font-bold">{t("help.contactInfo")}</h2>
            <ul className="space-y-3 text-sm">
              <li className="flex gap-3"><Phone className="h-4 w-4 shrink-0 text-saffron" /><a href={`tel:${c.phone.replace(/\s/g, "")}`} className="hover:text-primary">{c.phone}</a></li>
              <li className="flex gap-3"><MessageCircle className="h-4 w-4 shrink-0 text-ok" /><a href={`https://wa.me/${c.whatsapp}`} target="_blank" rel="noopener noreferrer" className="hover:text-primary">WhatsApp</a></li>
              <li className="flex gap-3"><Mail className="h-4 w-4 shrink-0 text-saffron" /><a href={`mailto:${c.email}`} className="break-all hover:text-primary">{c.email}</a></li>
              <li className="flex gap-3"><MapPin className="h-4 w-4 shrink-0 text-saffron" />{L(c.address, locale)}</li>
              <li className="flex gap-3"><Clock className="h-4 w-4 shrink-0 text-saffron" />{L(c.hours, locale)}</li>
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
