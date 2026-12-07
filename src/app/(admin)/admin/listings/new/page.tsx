import Link from "next/link";
import { redirect } from "next/navigation";
import { requireSuperAdmin } from "@/lib/admin-guard";
import { getCurrentDistrict } from "@/lib/district";
import { getI18n } from "@/lib/i18n/server";
import { categoryName, localityName } from "@/lib/i18n/dict";
import { Category } from "@/models/Category";
import RegisterForm from "@/app/(auth)/register/RegisterForm";

export default async function NewAdminListingPage() {
  if (!await requireSuperAdmin()) redirect("/admin/listings");
  const [district, { locale }] = await Promise.all([getCurrentDistrict(), getI18n()]);
  const localities = district?.localities as { slug: string; name: string; nameHi?: string; pincode?: string }[] | undefined;
  const categories = district ? await Category.find({ isActive: true }).sort({ sortOrder: 1 }).lean() : [];

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-8">
      <Link href="/admin/listings" className="mb-4 inline-block text-sm font-semibold text-primary">Back to all listings</Link>
      {district ? <RegisterForm
        adminListing
        categories={categories.map((category) => ({ slug: category.slug, label: categoryName(locale, category) }))}
        localities={(localities ?? []).map((locality) => ({ slug: locality.slug, label: localityName(locale, locality), pincode: locality.pincode || "" }))}
        defaultPincode={localities?.[0]?.pincode || "233001"}
      /> : <p className="card p-5">This website needs a district before listings can be published.</p>}
    </div>
  );
}
