import { auth } from "@/lib/auth";
import { getPublicCategories } from "@/lib/public-directory";
import { getCurrentDistrict } from "@/lib/district";
import { getI18n } from "@/lib/i18n/server";
import { categoryName, localityName } from "@/lib/i18n/dict";
import RegisterForm from "./RegisterForm";

export const dynamic = "force-dynamic";

export default async function SellerRegisterPage() {
  const [district, { locale }, cats, session] = await Promise.all([
    getCurrentDistrict(), getI18n(), getPublicCategories(), auth(),
  ]);
  const user = session?.user;
  const seller = user && (user as { role?: string }).role === "SELLER"
    ? { name: user.name ?? "", email: user.email ?? "" }
    : undefined;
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
