import type { Metadata } from "next";
import { connectDB } from "@/lib/mongodb";
import { getCurrentDistrict } from "@/lib/district";
import { getI18n } from "@/lib/i18n/server";
import { categoryName, districtName } from "@/lib/i18n/dict";
import { getPublicCategories } from "@/lib/public-directory";
import { Business } from "@/models/Business";
import CategorySearch from "@/components/CategorySearch";
import { Types } from "mongoose";
import { liveClause } from "@/lib/live";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t("cats.title") };
}

export default async function CategoriesPage() {
  await connectDB();
  const [district, { locale, t }] = await Promise.all([getCurrentDistrict(), getI18n()]);
  const oid = district?._id ? new Types.ObjectId(district._id) : null;
  const [cats, counts] = await Promise.all([
    getPublicCategories(),
    Business.aggregate([{ $match: { districtId: oid, status: "APPROVED", $and: [liveClause()] } }, { $group: { _id: "$categoryId", n: { $sum: 1 } } }]),
  ]);
  const map = new Map(counts.map((c) => [String(c._id), c.n as number]));
  return (
    <div className="flow-root">
      <div
        className="-mt-[63px] bg-slate-900 bg-cover pt-[63px] md:-mt-[69px] md:pt-[69px] lg:-mt-[78px] lg:pt-[78px] bg-[center_47%] text-white"
        style={{ backgroundImage: "linear-gradient(90deg, rgba(15, 23, 42, .92), rgba(15, 23, 42, .72) 52%, rgba(15, 23, 42, .32)), url('/ghazipur/city-art.webp')" }}
      >
        <div className="wrap py-12 sm:py-14">
          <h1 className="text-3xl font-extrabold sm:text-5xl">{t("cats.title")}</h1>
          <p className="mt-2 text-white/90">{t("cats.sub", { district: districtName(locale, district) })}</p>
        </div>
      </div>
      <div className="wrap -mt-6 pb-6"><div className="card p-5 shadow-lift sm:p-8">
        <CategorySearch items={cats.map((c) => {
          const n = map.get(String(c._id)) || 0;
          return { slug: c.slug, label: categoryName(locale, c), icon: c.icon, aliases: [c.name, c.nameHi].filter(Boolean).join(" "), child: !!c.parentId, sub: n === 0 ? t("home.noListings") : n === 1 ? t("home.listingsOne") : t("home.listings", { n }) };
        })} />
      </div></div>
    </div>
  );
}
