import { Types } from "mongoose";
import { revalidateTag, unstable_cache } from "next/cache";
import type { CardBiz } from "@/components/BusinessCard";
import { Business } from "@/models/Business";
import "@/models/Category";
import { liveClause } from "./live";
import { connectDB } from "./mongodb";

const tag = "home-listings";

export function refreshHomeListings() {
  revalidateTag(tag);
}

export const getHomeListings = unstable_cache(async (districtId: string | null) => {
  if (!districtId) return { trending: [], recent: [], listings: 0, calls: 0 };
  await connectDB();

  const filter = { districtId: new Types.ObjectId(districtId), status: "APPROVED", $and: [liveClause()] };
  const cards = () => Business.find(filter)
    .select("name slug description address publicPhone localityName localitySlug isFeatured isVerified sponsoredAt callClicks categoryId media.url media.type profilePhoto.url")
    .populate("categoryId", "name nameHi slug").limit(6);
  const [trending, recent, [engagement]] = await Promise.all([
    cards().sort({ sponsoredAt: -1, isFeatured: -1, callClicks: -1, createdAt: -1 }).lean(),
    cards().sort({ createdAt: -1, _id: -1 }).lean(),
    Business.aggregate<{ listings: number; calls: number }>([
      { $match: filter },
      { $group: { _id: null, listings: { $sum: 1 }, calls: { $sum: "$callClicks" } } },
    ]),
  ]);

  return {
    trending: JSON.parse(JSON.stringify(trending)) as CardBiz[],
    recent: JSON.parse(JSON.stringify(recent)) as CardBiz[],
    listings: engagement?.listings ?? 0,
    calls: engagement?.calls ?? 0,
  };
}, ["home-listings-v1"], { tags: [tag, "public-categories"], revalidate: 30 });
