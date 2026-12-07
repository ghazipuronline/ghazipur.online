import { connectDB } from "@/lib/mongodb";
import { getCurrentDistrict } from "@/lib/district";
import { getI18n } from "@/lib/i18n/server";
import { categoryName, localityName } from "@/lib/i18n/dict";
import { Category } from "@/models/Category";
import RegisterForm from "./RegisterForm";

export const dynamic = "force-dynamic";

export default async function SellerRegisterPage() {
  await connectDB();
  const [district, { locale }] = await Promise.all([getCurrentDistrict(), getI18n()]);
  const cats = await Category.find({ isActive: true }).sort({ sortOrder: 1 }).lean();
  const localities = (district?.localities || []) as { slug: string; name: string; nameHi?: string; pincode?: string }[];
  return (
    <RegisterForm
      categories={cats.map((c) => ({ slug: c.slug, label: categoryName(locale, c) }))}
      localities={localities.map((l) => ({ slug: l.slug, label: localityName(locale, l), pincode: l.pincode || "" }))}
      defaultPincode={localities[0]?.pincode || "233001"}
    />
  );
}
