import { cache } from "react";
import { unstable_cache } from "next/cache";
import { connectDB } from "./mongodb";
import { District } from "@/models/District";

const getGhazipur = unstable_cache(async () => {
  await connectDB();
  const district = await District.findOne({ slug: "ghazipur" }).lean();
  return district ? { ...district, _id: String(district._id) } : null;
}, ["directory-ghazipur"], { tags: ["directory-districts"], revalidate: 60 });

export const getCurrentDistrict = cache(getGhazipur);
