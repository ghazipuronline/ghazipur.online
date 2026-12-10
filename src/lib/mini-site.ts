import type { IBusiness } from "@/models/Business";
import type { SocialKey } from "./social";

export const miniSiteThemes = ["ocean", "forest", "plum"] as const;

export type MiniSiteDetails = {
  tagline?: string;
  logo?: { id: string; url: string };
  description?: string;
  mission?: string;
  socials?: Partial<Record<SocialKey, string>>;
  phone?: string;
  whatsapp?: string;
  email?: string;
  address?: string;
  hours?: string;
  website?: string;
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
