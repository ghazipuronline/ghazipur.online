import { cache } from "react";
import { unstable_cache } from "next/cache";
import { headers } from "next/headers";
import { connectDB } from "./mongodb";
import { District } from "@/models/District";

const getDirectoryDistricts = unstable_cache(async (fallbackSlug: string) => {
  await connectDB();
  const districts = await District.find({ $or: [{ isActive: true }, { slug: fallbackSlug }] }).lean();
  return districts.map((district) => ({ ...district, _id: String(district._id) }));
}, ["directory-districts"], { tags: ["directory-districts"], revalidate: 60 });

/** Resolve the request host against the shared district catalog. */
export const getCurrentDistrict = cache(async () => {
  const hdrs = await headers();
  const host = hdrs.get("x-district-host") || hdrs.get("host") || "ghazipur.in";
  const cleanDomain = host.split(":")[0].replace(/^www\./, "").toLowerCase();

  const fallbackSlug = process.env.DEFAULT_DISTRICT_SLUG || "ghazipur";
  const districts = await getDirectoryDistricts(fallbackSlug);
  const district = districts.find((record) => record.domain === cleanDomain && record.isActive)
    ?? districts.find((record) => record.slug === fallbackSlug);

  return district ?? null;
});
