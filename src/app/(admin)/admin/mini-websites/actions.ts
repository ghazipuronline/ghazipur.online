"use server";

import { isValidObjectId } from "mongoose";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireSuperAdmin } from "@/lib/admin-guard";
import { connectDB } from "@/lib/mongodb";
import { liveClause } from "@/lib/live";
import { markAttached, resolveMedia } from "@/lib/media";
import { googleLocationLink, miniSiteDays, miniSiteDesigns, miniSiteThemes, parseMiniSiteServices, parseMiniSiteTranslations, type MiniSiteDetails, type MiniSiteHours } from "@/lib/mini-site";
import { normalizeSocial, SOCIAL_KEYS, type SocialKey } from "@/lib/social";
import { Business } from "@/models/Business";
import { MiniSite } from "@/models/MiniSite";

const adminPath = "/admin/mini-websites";
const phone = z.string().refine((value) => !value || /^\+?[0-9 ()-]{7,24}$/.test(value) && /\d{7,15}/.test(value.replace(/\D/g, "")) && value.replace(/\D/g, "").length <= 15, "Enter a valid phone or WhatsApp number.");
const fields = z.object({
  name: z.string().min(1, "Enter a website name.").max(80),
  nameHi: z.string().max(80),
  taglineHi: z.string().max(160),
  descriptionHi: z.string().max(6000),
  missionTitleHi: z.string().max(80),
  missionHi: z.string().max(2000),
  addressHi: z.string().max(400),
  hoursHi: z.string().max(140),
  servicesHi: z.string().max(8000),
  faqsHi: z.string().max(6000),
  tagline: z.string().max(160),
  description: z.string().max(6000),
  missionTitle: z.string().max(80),
  mission: z.string().max(2000),
  faqs: z.string().max(6000),
  phone,
  whatsapp: phone,
  email: z.string().email("Enter a valid email address.").max(254).or(z.literal("")),
  address: z.string().max(400),
  hours: z.string().max(140),
  mapUrl: z.string().max(500).refine((value) => !value || !!googleLocationLink(value), "Enter a Google Maps link."),
  googleBusinessUrl: z.string().max(500).refine((value) => !value || !!googleLocationLink(value), "Enter a Google Business Profile link."),
  website: z.string().url("Enter a full website URL.").max(500).refine((value) => /^https?:\/\//i.test(value), "Website links must use HTTPS or HTTP.").or(z.literal("")),
  theme: z.enum(miniSiteThemes),
  design: z.enum(miniSiteDesigns).or(z.literal("")).transform((design) => design || "classic"),
  services: z.string().max(8000),
});

async function authorize() {
  if (!await requireSuperAdmin()) redirect("/admin");
  await connectDB();
}

function finish(status: string, slug?: string): never {
  revalidatePath(adminPath);
  if (slug) {
    revalidatePath(`${adminPath}/${encodeURIComponent(slug)}`);
    revalidatePath(`/site/${encodeURIComponent(slug)}`);
  }
  redirect(`${adminPath}?status=${status}`);
}

export async function saveMiniSite(_state: { error?: string }, form: FormData): Promise<{ error?: string }> {
  await authorize();
  const value = (key: string) => String(form.get(key) ?? "").trim();
  const input = fields.safeParse(Object.fromEntries(Object.keys(fields.shape).map((key) => [
    key, key === "servicesHi" || key === "faqsHi" ? String(form.get(key) ?? "") : value(key),
  ])));
  if (!input.success) return { error: input.error.issues[0].message };
  const {
    name, services: serviceText, faqs: faqText, nameHi, taglineHi, descriptionHi,
    missionTitleHi, missionHi, addressHi, hoursHi, servicesHi, faqsHi, ...details
  } = input.data;
  const hindi = { name: nameHi, tagline: taglineHi, description: descriptionHi, missionTitle: missionTitleHi, mission: missionHi, address: addressHi, hours: hoursHi };
  const faqLines = faqText.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  if (faqLines.length > 12) return { error: "Add up to 12 FAQs." };
  const faqs: NonNullable<MiniSiteDetails["faqs"]> = [];
  for (const [index, line] of faqLines.entries()) {
    const separator = line.indexOf("|");
    const question = line.slice(0, separator).trim();
    const answer = line.slice(separator + 1).trim();
    if (separator < 1 || !question || !answer) return { error: `FAQ line ${index + 1} needs a question and answer separated by |.` };
    faqs.push({ question, answer });
  }
  const openingHours: MiniSiteHours = {};
  const timeFormat = /^(?:[01][0-9]|2[0-3]):[0-5][0-9]$/;
  for (const day of miniSiteDays) {
    const opens = value(`opens-${day.key}`);
    const closes = value(`closes-${day.key}`);
    if (!opens && !closes) continue;
    if (!timeFormat.test(opens) || !timeFormat.test(closes) || opens === closes) {
      return { error: `Choose different opening and closing times for ${day.label}, or leave both blank.` };
    }
    openingHours[day.key] = { opens, closes };
  }
  const existingSlug = value("slug");
  const slug = existingSlug || name.normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, "-").replace(/^-+|-+$/g, "");
  if (!slug || slug.length > 80) return { error: "Use letters or numbers in the website name." };

  const site = existingSlug ? await MiniSite.findById(existingSlug).lean() : null;
  if (existingSlug && !site) return { error: "Mini website not found." };
  const businessId = site ? String(site.businessId ?? "") : value("businessId");
  if (businessId && !isValidObjectId(businessId)) return { error: "Choose a valid business." };
  const intent = value("intent");
  const publish = intent === "publish" || (intent === "save" && !!site?.published);
  if (businessId && !await Business.exists({ _id: businessId, ...(publish ? { status: "APPROVED", $and: [liveClause()] } : {}) })) {
    return { error: publish ? "The linked listing must be approved and active before publishing." : "The linked business could not be found." };
  }
  if (publish && !businessId && !details.phone && !details.whatsapp && !details.email && !details.address) {
    return { error: "Add at least one contact detail before publishing a standalone website." };
  }

  const socials: Partial<Record<SocialKey, string>> = {};
  for (const key of SOCIAL_KEYS) {
    const raw = value(key);
    if (!raw) continue;
    const url = normalizeSocial(key, raw);
    if (!url || raw.length > 500) return { error: `Enter a valid ${key} profile link or username.` };
    socials[key] = url;
  }

  const parsedServices = parseMiniSiteServices(serviceText);
  if ("error" in parsedServices) return parsedServices;
  const { services } = parsedServices;
  const serviceTranslations = parseMiniSiteTranslations(servicesHi);
  const faqTranslations = parseMiniSiteTranslations(faqsHi);
  if (serviceTranslations.slice(services.length).some(({ label, body }) => label || body)) {
    return { error: "Match Hindi service rows to the English service rows." };
  }
  if (faqTranslations.slice(faqs.length).some(({ label, body }) => label || body)) {
    return { error: "Match Hindi FAQ rows to the English FAQ rows." };
  }
  for (const [index, service] of services.entries()) {
    service.titleHi = serviceTranslations[index]?.label;
    service.descriptionHi = serviceTranslations[index]?.body;
  }
  for (const [index, faq] of faqs.entries()) {
    faq.questionHi = faqTranslations[index]?.label;
    faq.answerHi = faqTranslations[index]?.body;
  }

  const mediaIds = [...new Set(form.getAll("mediaId").map(String))];
  if (mediaIds.length > 24 || mediaIds.some((id) => !isValidObjectId(id))) return { error: "Use up to 24 valid uploads." };
  const logoId = value("logoId");
  if (logoId && !isValidObjectId(logoId)) return { error: "Upload a valid logo image." };
  const fileIds = [...new Set(logoId ? [...mediaIds, logoId] : mediaIds)];
  const files = await resolveMedia(fileIds);
  if (files.length !== fileIds.length) return { error: "One or more uploads could not be found. Upload them again." };
  const logo = logoId ? files.find((item) => item.fileId === logoId) : undefined;
  if (logo && logo.type !== "image") return { error: "The logo must be an image." };
  const media = files.filter((item) => mediaIds.includes(item.fileId));
  const doc = {
    name,
    details: { ...details, hindi, openingHours, services, media, socials, faqs, logo: logo ? { id: logo.fileId, url: logo.url } : undefined },
    published: publish,
  };
  try {
    if (fileIds.length) await markAttached(fileIds, true);
    if (site) {
      const result = await MiniSite.updateOne({ _id: slug }, { $set: doc });
      if (!result.matchedCount) return { error: "Mini website no longer exists." };
    } else {
      await MiniSite.create({ _id: slug, businessId: businessId || undefined, ...doc });
    }
  } catch (error) {
    if ((error as { code?: number }).code === 11000) return { error: "That website address is already in use. Choose another name." };
    throw error;
  }
  finish(site && intent === "save" ? "updated" : publish ? "published" : "draft", slug);
}

export async function setMiniSitePublished(form: FormData) {
  await authorize();
  const slug = String(form.get("slug") ?? "");
  if (!slug || slug.length > 80) finish("invalid");
  const site = await MiniSite.findById(slug).lean();
  if (!site) finish("missing");
  const publish = form.get("intent") === "publish";
  if (publish && site.businessId && !await Business.exists({ _id: site.businessId, status: "APPROVED", $and: [liveClause()] })) finish("not-live");
  if (publish && !site.businessId && !site.details?.phone && !site.details?.whatsapp && !site.details?.email && !site.details?.address) finish("no-contact");
  await MiniSite.updateOne({ _id: slug }, { $set: { published: publish } });
  finish(publish ? "published" : "unpublished", slug);
}
