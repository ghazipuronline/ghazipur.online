import { cache } from "react";
import { unstable_cache } from "next/cache";
import { connectDB } from "./mongodb";
import { SiteSettings } from "@/models/SiteSettings";
import { ROYAL_PROMO_GRADIENTS, SITE_DEFAULTS, type SiteContent } from "./site-defaults";

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);

/** Stored content wins over defaults; arrays replace as a whole; only keys never saved fall back to defaults. */
export function deepMerge<T>(base: T, over: unknown): T {
  if (Array.isArray(base)) return (Array.isArray(over) && over.length ? over : base) as T;
  if (isObj(base)) {
    const out: Record<string, unknown> = { ...base };
    if (isObj(over)) for (const k of Object.keys(base)) out[k] = deepMerge((base as Record<string, unknown>)[k], over[k]);
    return out as T;
  }
  if (typeof base === "boolean") return (typeof over === "boolean" ? over : base) as T;
  return (typeof over === "string" ? over : base) as T;
}

const readPublicSiteContent = unstable_cache(async (): Promise<SiteContent> => {
  await connectDB();
  const doc = await SiteSettings.findOne({ key: "main" }).lean();
  const site = deepMerge(SITE_DEFAULTS, doc?.content);
  if (site.contact.email.trim().toLowerCase() === "ghazipuronline@gmail.com") {
    site.contact.email = SITE_DEFAULTS.contact.email;
  }
  if (site.contact.address.en.trim() === "Ghazipur, Uttar Pradesh 233001, India") {
    site.contact.address = SITE_DEFAULTS.contact.address;
  }
  // Older saved About pages can still contain these retired sections.
  const retiredSections = /^##[ \t]+(?:What makes us different|For business owners|\u0939\u092e \u0905\u0932\u0917 \u0915\u0948\u0938\u0947 \u0939\u0948\u0902|\u0935\u094d\u092f\u0935\u0938\u093e\u092f\u093f\u092f\u094b\u0902 \u0915\u0947 \u0932\u093f\u090f)[ \t]*\r?$(?:\r?\n(?!##[ \t])[^\r\n]*)*/gm;
  const about = site.pages.about;
  const body = {
    en: about.body.en.replace(retiredSections, "").trim(),
    hi: about.body.hi.replace(retiredSections, "").trim(),
  };
  const slides = site.home.slides.map((slide) => ({
    ...slide,
    cta: {
      en: /^free listing$/i.test(slide.cta.en) ? "Listing" : slide.cta.en,
      hi: slide.cta.hi === "मुफ़्त लिस्टिंग" ? "लिस्टिंग" : slide.cta.hi,
    },
    title: {
      en: slide.title.en === "List your business for free" ? "List your business" : slide.title.en,
      hi: slide.title.hi === "अपना व्यवसाय मुफ़्त जोड़ें" ? "अपना व्यवसाय जोड़ें" : slide.title.hi,
    },
  }));
  const promos = site.home.promos.map((promo) => {
    const colors = `${promo.from}/${promo.to}`.toLowerCase();
    if (colors === "#1d6fe0/#154db0") return { ...promo, ...ROYAL_PROMO_GRADIENTS.repairs };
    if (colors === "#0f7fd1/#0b5fa8") return { ...promo, ...ROYAL_PROMO_GRADIENTS.quotes };
    return promo;
  });
  const help = site.pages.help;
  const faqs = help.faqs.map((faq) => {
    if (faq.q.en === "Is listing really free?") return SITE_DEFAULTS.pages.help.faqs[1];
    if (faq.q.en === "How do I list my business?" && /^Click (Free )?Listing,/.test(faq.a.en)) {
      return { ...faq, a: SITE_DEFAULTS.pages.help.faqs[0].a };
    }
    return faq;
  });
  return { ...site, home: { ...site.home, slides, promos }, pages: { ...site.pages, about: { ...about, body }, help: { ...help, faqs } } };
}, ["public-site-content"], { tags: ["public-site-content"], revalidate: 60 });

export const getSiteContent = cache(async (): Promise<SiteContent> => {
  try {
    return await readPublicSiteContent();
  } catch {
    return SITE_DEFAULTS;
  }
});

export async function getStoredContent() {
  await connectDB();
  const doc = await SiteSettings.findOne({ key: "main" }).lean();
  return (doc?.content || {}) as Record<string, unknown>;
}
