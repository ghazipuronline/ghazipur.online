import type { IBusiness } from "@/models/Business";
import type { SocialKey } from "./social";

export const miniSiteThemes = [
  "ocean", "forest", "plum", "royal", "teal", "sunset", "ruby",
  "rose", "gold", "olive", "slate",
] as const;

export const miniSitePalettes: Record<(typeof miniSiteThemes)[number], {
  name: string; from: string; to: string; lightAccent: string; darkAccent: string;
}> = {
  ocean: { name: "Ocean blue", from: "#06162f", to: "#176677", lightAccent: "29 78 170", darkAccent: "165 243 252" },
  forest: { name: "Forest green", from: "#08261f", to: "#326348", lightAccent: "20 103 67", darkAccent: "167 243 208" },
  plum: { name: "Plum purple", from: "#241234", to: "#844067", lightAccent: "112 47 133", darkAccent: "245 208 254" },
  royal: { name: "Royal indigo", from: "#191440", to: "#4940a0", lightAccent: "67 56 159", darkAccent: "199 210 254" },
  teal: { name: "Lagoon teal", from: "#082d32", to: "#126969", lightAccent: "15 103 107", darkAccent: "153 246 228" },
  sunset: { name: "Sunset orange", from: "#431c14", to: "#9c4b25", lightAccent: "154 52 18", darkAccent: "254 215 170" },
  ruby: { name: "Ruby red", from: "#360f1c", to: "#8b2638", lightAccent: "159 27 54", darkAccent: "254 205 211" },
  rose: { name: "Dusty rose", from: "#382031", to: "#854666", lightAccent: "139 56 100", darkAccent: "251 207 232" },
  gold: { name: "Antique gold", from: "#382713", to: "#785720", lightAccent: "123 75 18", darkAccent: "253 230 138" },
  olive: { name: "Olive green", from: "#242c17", to: "#56652d", lightAccent: "70 93 30", darkAccent: "217 249 157" },
  slate: { name: "Slate charcoal", from: "#101827", to: "#475569", lightAccent: "51 65 85", darkAccent: "203 213 225" },
};

export const miniSiteDesigns = ["classic", "spotlight", "editorial", "showcase", "minimal", "mosaic", "boutique"] as const;
export const miniSiteDesignNames: Record<(typeof miniSiteDesigns)[number], string> = {
  classic: "Classic split",
  spotlight: "Centered spotlight",
  editorial: "Editorial",
  showcase: "Photo showcase",
  minimal: "Minimal",
  mosaic: "Modern Mosaic",
  boutique: "Boutique Editorial",
};

export const miniSiteDays = [
  { key: "mon", label: "Monday", labelHi: "सोमवार" },
  { key: "tue", label: "Tuesday", labelHi: "मंगलवार" },
  { key: "wed", label: "Wednesday", labelHi: "बुधवार" },
  { key: "thu", label: "Thursday", labelHi: "गुरुवार" },
  { key: "fri", label: "Friday", labelHi: "शुक्रवार" },
  { key: "sat", label: "Saturday", labelHi: "शनिवार" },
] as const;

export type MiniSiteHours = Partial<Record<(typeof miniSiteDays)[number]["key"], { opens: string; closes: string }>>;

export type MiniSiteDetails = {
  hindi?: { name?: string; tagline?: string; description?: string; missionTitle?: string; mission?: string; address?: string; hours?: string };
  tagline?: string;
  logo?: { id: string; url: string };
  description?: string;
  missionTitle?: string;
  mission?: string;
  faqs?: { question: string; answer: string; questionHi?: string; answerHi?: string }[];
  socials?: Partial<Record<SocialKey, string>>;
  phone?: string;
  whatsapp?: string;
  email?: string;
  address?: string;
  hours?: string;
  openingHours?: MiniSiteHours;
  website?: string;
  mapUrl?: string;
  googleBusinessUrl?: string;
  theme?: (typeof miniSiteThemes)[number];
  design?: (typeof miniSiteDesigns)[number];
  services?: { title: string; description?: string; price?: number; titleHi?: string; descriptionHi?: string }[];
  media?: { fileId: string; url: string; type: "image" | "video" }[];
};

export function localizeMiniSite(name: string, details: MiniSiteDetails, locale: "en" | "hi") {
  if (locale !== "hi") return { name, details };
  const hindi = details.hindi;
  return {
    name: hindi?.name?.trim() || name,
    details: {
      ...details,
      tagline: hindi?.tagline?.trim() || details.tagline,
      description: hindi?.description?.trim() || details.description,
      missionTitle: hindi?.missionTitle?.trim() || details.missionTitle,
      mission: hindi?.mission?.trim() || details.mission,
      address: hindi?.address?.trim() || details.address,
      hours: hindi?.hours?.trim() || details.hours,
      services: details.services?.map((service) => ({
        ...service, title: service.titleHi?.trim() || service.title,
        description: service.descriptionHi?.trim() || service.description,
      })),
      faqs: details.faqs?.map((faq) => ({
        ...faq, question: faq.questionHi?.trim() || faq.question,
        answer: faq.answerHi?.trim() || faq.answer,
      })),
    },
  };
}

// Preserve empty lines so a missing translation never shifts the rows after it.
export function parseMiniSiteTranslations(text: string) {
  return text.trimEnd().split(/\r?\n/).map((line) => {
    const [label, ...body] = line.split("|");
    return { label: label.trim() || undefined, body: body.join("|").trim() || undefined };
  });
}

export const miniSiteBusinessFields = "name slug localityName status planExpiresAt description publicPhone publicEmail address pincode websiteUrl services media profilePhoto logoUrl socials";

export function listingDetails(business: Pick<IBusiness, "description" | "publicPhone" | "publicEmail" | "address" | "localityName" | "pincode" | "websiteUrl" | "services" | "socials">): MiniSiteDetails {
  return {
    description: business.description,
    phone: business.publicPhone,
    email: business.publicEmail,
    address: [business.address, business.localityName, business.pincode].filter(Boolean).join(", "),
    website: business.websiteUrl,
    socials: business.socials,
    services: business.services?.map(({ title, description, price }) => ({ title, description, price })),
  };
}

export function parseMiniSiteServices(text: string): { services: NonNullable<MiniSiteDetails["services"]> } | { error: string } {
  const lines = text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  if (lines.length > 30) return { error: "Add up to 30 services." };
  const services: NonNullable<MiniSiteDetails["services"]> = [];

  for (const [index, line] of lines.entries()) {
    const [title, second = "", ...rest] = line.split("|").map((part) => part.trim());
    if (!title) return { error: `Enter a service name on line ${index + 1}.` };
    const amount = second.replace(/^(?:\u20b9|INR\b|Rs\.?\s*)\s*/i, "").replace(/,/g, "");
    const price = /^-?\d+(?:\.\d+)?$/.test(amount) ? Number(amount) : undefined;
    if (price !== undefined && (!Number.isFinite(price) || price < 0)) {
      return { error: `Enter a valid non-negative price on line ${index + 1}.` };
    }
    const description = (price === undefined && second ? [second, ...rest] : rest).join(" | ").trim();
    services.push({ title, price, description: description || undefined });
  }
  return { services };
}

export function googleLocationLink(value?: string) {
  if (!value) return null;
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" || url.username || url.password || url.port) return null;
    const host = url.hostname;
    if (host === "maps.app.goo.gl" || host === "share.google" ||
        ((host === "goo.gl") && url.pathname.startsWith("/maps/")) ||
        /^(?:(?:www|maps|business)[.])?google[.](?:com|co[.]in|in)$/.test(host)) return url.href;
  } catch { /* Invalid link. */ }
  return null;
}
