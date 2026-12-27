import { redirect } from "next/navigation";
import AdminListingPayments from "@/components/AdminListingPayments";
import { requireSuperAdmin } from "@/lib/admin-guard";
import { connectDB } from "@/lib/mongodb";
import { Business } from "@/models/Business";
import { ListingCoupon } from "@/models/ListingCoupon";

export default async function PaymentsPage() {
  if (!await requireSuperAdmin()) redirect("/admin");
  await connectDB();
  const [listings, coupons] = await Promise.all([
    Business.find({ "checkout.status": { $exists: true } }).select("name checkout").sort({ updatedAt: -1 }).lean(),
    ListingCoupon.find().sort({ _id: 1 }).lean(),
  ]);
  const orders = listings.flatMap((listing) => listing.checkout ? [{ id: String(listing._id), name: listing.name, checkout: listing.checkout }] : []);
  return (
    <div className="mx-auto max-w-5xl space-y-5 px-4 py-8 sm:px-8">
      <h1 className="text-3xl font-extrabold">Listing payments and coupons</h1>
      <AdminListingPayments orders={JSON.parse(JSON.stringify(orders))} coupons={coupons.map((coupon) => ({
        code: coupon._id, discount: coupon.discount, limit: coupon.limit, used: coupon.used, active: coupon.active,
        expiresAt: coupon.expiresAt?.toISOString() ?? null,
      }))} />
    </div>
  );
}
