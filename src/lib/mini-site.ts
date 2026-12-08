import type { IBusiness } from "@/models/Business";

export const miniSiteThemes = ["ocean", "forest", "plum"] as const;

export type MiniSiteDetails = {
  tagline?: string;
  logo?: { id: string; url: string };
  description?: string;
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

export const miniSiteBusinessFields = "name slug localityName status planExpiresAt description publicPhone publicEmail address pincode websiteUrl services media profilePhoto logoUrl";

export function listingDetails(business: Pick<IBusiness, "description" | "publicPhone" | "publicEmail" | "address" | "localityName" | "pincode" | "websiteUrl" | "services">): MiniSiteDetails {
  return {
    description: business.description,
    phone: business.publicPhone,
    email: business.publicEmail,
    address: [business.address, business.localityName, business.pincode].filter(Boolean).join(", "),
    website: business.websiteUrl,
    services: business.services?.map(({ title, description, price }) => ({ title, description, price })),
  };
}
