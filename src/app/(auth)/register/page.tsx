import { auth } from "@/lib/auth";
import { getPublicCategories } from "@/lib/public-directory";
import { getCurrentDistrict } from "@/lib/district";
import { getI18n } from "@/lib/i18n/server";
import { categoryName, localityName } from "@/lib/i18n/dict";
import { connectDB } from "@/lib/mongodb";
import { User } from "@/models/User";
import RegisterForm from "./RegisterForm";

export const dynamic = "force-dynamic";

export default async function SellerRegisterPage() {
  const [district, { locale }, cats, session] = await Promise.all([
    getCurrentDistrict(), getI18n(), getPublicCategories(), auth(),
  ]);
  const user = session?.user as { id?: string; role?: string } | undefined;
  let seller;
  if (user?.role === "SELLER" && user.id) {
    await connectDB();
    const account = await User.findById(user.id).select("name email phone").lean();
    if (account) seller = { name: account.name, email: account.email, phone: account.phone };
  }
  const localities = (district?.localities || []) as { slug: string; name: string; nameHi?: string; pincode?: string }[];
  return (
    <RegisterForm
      seller={seller}
      categories={cats.map((c) => ({ slug: c.slug, label: categoryName(locale, c) }))}
      localities={localities.map((l) => ({ slug: l.slug, label: localityName(locale, l), pincode: l.pincode || "" }))}
      defaultPincode={localities[0]?.pincode || "233001"}
    />
  );
}
