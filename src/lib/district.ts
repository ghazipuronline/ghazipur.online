import { cache } from "react";
import { headers } from "next/headers";
import { connectDB } from "./mongodb";
import { District } from "@/models/District";

/** Resolves the district from the request host. Cached per request so layout + page share one query. */
export const getCurrentDistrict = cache(async () => {
  await connectDB();
  const hdrs = await headers();
  const host = hdrs.get("x-district-host") || hdrs.get("host") || "ghazipur.in";
  const cleanDomain = host.split(":")[0].replace(/^www\./, "").toLowerCase();

  let district = await District.findOne({ domain: cleanDomain, isActive: true }).lean();
  if (!district) district = await District.findOne({ slug: process.env.DEFAULT_DISTRICT_SLUG || "ghazipur" }).lean();

  return district ? JSON.parse(JSON.stringify(district)) : null;
});
