import type { IBusiness } from "@/models/Business";
import type { SocialKey } from "./social";

export const miniSiteThemes = ["ocean", "forest", "plum"] as const;

export const miniSiteDays = [
  { key: "mon", label: "Monday" },
  { key: "tue", label: "Tuesday" },
  { key: "wed", label: "Wednesday" },
  { key: "thu", label: "Thursday" },
  { key: "fri", label: "Friday" },
  { key: "sat", label: "Saturday" },
] as const;

export type MiniSiteHours = Partial<Record<(typeof miniSiteDays)[number]["key"], { opens: string; closes: string }>>;

export type MiniSiteDetails = {
  tagline?: string;
  logo?: { id: string; url: string };
  description?: string;
  mission?: string;
  faqs?: { question: string; answer: string }[];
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
  services?: { title: string; description?: string; price?: number }[];
  media?: { fileId: string; url: string; type: "image" | "video" }[];
};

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
