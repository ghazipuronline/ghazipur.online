import { cache } from "react";
import { unstable_cache } from "next/cache";
import { connectDB } from "./mongodb";
import { Category } from "@/models/Category";
import { Plan } from "@/models/Plan";

export const getPublicCategories = cache(unstable_cache(async () => {
  await connectDB();
  const categories = await Category.find({ isActive: true }).select("name nameHi slug icon parentId").sort({ sortOrder: 1 }).lean();
  return categories.map(({ _id, name, nameHi, slug, icon, parentId }) => ({
    _id: String(_id), name, nameHi, slug, icon, parentId: parentId ? String(parentId) : null,
  }));
}, ["public-categories"], { tags: ["public-categories"], revalidate: 60 }));

export const getPublicHomePlans = cache(unstable_cache(async () => {
  await connectDB();
  const plans = await Plan.find({ isActive: true })
    .select("name price discountPrice durationDays listingLimit mediaLimit isFeatured").sort({ price: 1 }).limit(3).lean();
  return plans.map(({ _id, name, price, discountPrice, durationDays, listingLimit, mediaLimit, isFeatured }) => ({
    _id: String(_id), name, price, discountPrice: discountPrice ?? null, durationDays: durationDays ?? null, listingLimit, mediaLimit, isFeatured,
  }));
}, ["public-home-plans"], { tags: ["public-home-plans"], revalidate: 60 }));
