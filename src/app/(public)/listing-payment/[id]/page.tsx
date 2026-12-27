import { notFound, redirect } from "next/navigation";
import { isValidObjectId } from "mongoose";
import ListingCheckoutForm from "@/components/ListingCheckoutForm";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { getLaunchPackageOffer, packagePricing } from "@/lib/launch-package";
import { Business } from "@/models/Business";

export default async function ListingPaymentPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!isValidObjectId(id)) notFound();
  const session = await auth();
  const ownerId = (session?.user as { id?: string } | undefined)?.id;
  if (!ownerId) redirect("/login?callbackUrl=" + encodeURIComponent("/listing-payment/" + id));
  await connectDB();
  const listing = await Business.findOne({ _id: id, ownerId, $or: [{ paymentRequired: true }, { paymentRequired: { $exists: false }, status: "DRAFT" }] }).select("name checkout").lean();
  if (!listing) notFound();
  const offer = listing.checkout ? null : await getLaunchPackageOffer();
  const basePaise = (offer?.remaining === 0 ? packagePricing.regular : packagePricing.launch) * 100;
  return (
    <div className="wrap py-8 sm:py-12">
      <section className="card mx-auto max-w-xl space-y-4 p-5 sm:p-8">
        <h1 className="text-3xl font-extrabold">Listing payment</h1>
        <p className="break-words text-soft">{listing.name}</p>
        <ListingCheckoutForm id={id} basePaise={basePaise} initial={listing.checkout ? JSON.parse(JSON.stringify(listing.checkout)) : undefined} />
      </section>
    </div>
  );
}
