export type SocialKey = "facebook" | "instagram" | "youtube" | "x" | "linkedin";
export const SOCIAL_KEYS: SocialKey[] = ["facebook", "instagram", "youtube", "x", "linkedin"];

const BASE: Record<SocialKey, string> = {
  facebook: "https://www.facebook.com/", instagram: "https://www.instagram.com/", youtube: "https://www.youtube.com/@",
  x: "https://x.com/", linkedin: "https://www.linkedin.com/company/",
};
const DOMAIN: Record<SocialKey, RegExp> = {
  facebook: /(facebook\.com|fb\.com|fb\.me)/i, instagram: /instagram\.com/i, youtube: /(youtube\.com|youtu\.be)/i, x: /(x\.com|twitter\.com)/i, linkedin: /linkedin\.com/i,
};

/** Accepts a full link, "instagram.com/name", "@name" or just "name" and returns a clean https URL ("" if empty/invalid). */
export function normalizeSocial(key: SocialKey, raw?: string | null): string {
  const v = (raw || "").trim();
  if (!v) return "";
  let url = "";
  if (/^https?:\/\//i.test(v)) url = v;
  else if (DOMAIN[key].test(v)) url = `https://${v.replace(/^\/+/, "")}`;
  else url = BASE[key] + v.replace(/^@/, "").replace(/^\/+/, "");
  try {
    const u = new URL(url);
    if (!/^https?:$/.test(u.protocol) || !DOMAIN[key].test(u.hostname)) return "";
    return u.toString();
  } catch { return ""; }
}
