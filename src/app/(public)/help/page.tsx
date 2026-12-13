import type { Metadata } from "next";
import { ArrowUpRight, CircleHelp, Clock, Mail, MapPin, MessageCircle, Phone, Send } from "lucide-react";
import { getSiteContent } from "@/lib/site-settings";
import { getI18n } from "@/lib/i18n/server";
import { L } from "@/lib/site-defaults";
import HelpForm from "./HelpForm";
import Faq from "./Faq";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  const [site, { locale }] = await Promise.all([getSiteContent(), getI18n()]);
  return { title: L(site.pages.help.title, locale) };
}

export default async function HelpPage() {
  const [site, { locale, t }] = await Promise.all([getSiteContent(), getI18n()]);
  const h = site.pages.help, c = site.contact;
  const topics = [t("help.t1"), t("help.t2"), t("help.t3"), t("help.t4"), t("help.t5")];
  const contactOptions = [
    { label: t("help.phone"), detail: c.phone, href: "tel:" + c.phone.replace(/[^+\d]/g, ""), Icon: Phone, tone: "bg-primary/10 text-primary" },
    { label: "WhatsApp", detail: c.whatsapp, href: "https://wa.me/" + c.whatsapp.replace(/\D/g, ""), Icon: MessageCircle, tone: "bg-ok/10 text-ok", external: true },
    { label: t("help.email"), detail: c.email, href: "mailto:" + c.email, Icon: Mail, tone: "bg-saffron/15 text-warn" },
  ];

  return (
    <div className="flow-root bg-surface2/40">
      <div
        className="-mt-[63px] bg-slate-900 bg-cover pt-[63px] md:-mt-[69px] md:pt-[69px] lg:-mt-[78px] lg:pt-[78px] bg-[center_57%] text-white"
        style={{ backgroundImage: "linear-gradient(90deg, rgba(15, 23, 42, .94), rgba(15, 23, 42, .76) 55%, rgba(15, 23, 42, .48)), url('/ghazipur/ganga-ghat.jpg')" }}
      >
        <div className="wrap py-9 sm:py-14">
          <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-5xl">{L(h.title, locale)}</h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/85 sm:text-base">{L(h.intro, locale)}</p>
          <a href="#support-message" className="mt-5 inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-slate-900 transition hover:bg-slate-100">
            <Send className="h-4 w-4" aria-hidden="true" />{t("help.send")}
          </a>
        </div>
      </div>

      <div className="wrap space-y-5 py-5 sm:space-y-7 sm:py-8">
        <ul aria-label={t("help.contactInfo")} className="grid gap-2.5 sm:grid-cols-3 sm:gap-4">
          {contactOptions.map(({ label, detail, href, Icon, tone, external }) => (
            <li key={label} className="min-w-0">
              <a href={href} target={external ? "_blank" : undefined} rel={external ? "noopener noreferrer" : undefined} className="card group flex h-full items-center gap-3 p-3.5 transition hover:border-primary/50 hover:shadow-lift">
                <span className={"grid h-10 w-10 shrink-0 place-items-center rounded-xl " + tone}><Icon className="h-5 w-5" aria-hidden="true" /></span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-bold">{label}</span>
                  <span className="block break-words text-xs leading-relaxed text-soft">{detail}</span>
                </span>
                <ArrowUpRight className="h-4 w-4 shrink-0 text-soft transition group-hover:text-primary" aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>

        <div className="grid items-start gap-5 lg:grid-cols-2 lg:gap-7">
          <div className="space-y-4">
            <section className="card p-4 shadow-lift sm:p-6">
              <h2 className="flex items-center gap-2 font-display text-xl font-extrabold sm:text-2xl"><CircleHelp className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" />{t("help.faq")}</h2>
              <Faq items={h.faqs.map((f) => ({ q: L(f.q, locale), a: L(f.a, locale) }))} />
            </section>
            <ul className="card flex flex-col gap-3 p-4 text-sm leading-relaxed text-soft sm:flex-row sm:flex-wrap sm:gap-x-6">
              <li className="flex items-start gap-2"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />{L(c.address, locale)}</li>
              <li className="flex items-start gap-2"><Clock className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />{L(c.hours, locale)}</li>
            </ul>
          </div>

          <section id="support-message" className="card scroll-mt-24 p-4 shadow-lift sm:p-6">
            <h2 className="mb-4 flex items-center gap-2 font-display text-xl font-extrabold sm:text-2xl"><Send className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" />{t("help.send")}</h2>
            <HelpForm topics={topics} web3FormsKey={process.env.WEB3FORMS_ACCESS_KEY?.trim()} />
          </section>
        </div>
      </div>
    </div>
  );
}
