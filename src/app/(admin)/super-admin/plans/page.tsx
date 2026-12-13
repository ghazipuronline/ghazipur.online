import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { getLaunchPackageOffer, packagePricing } from "@/lib/launch-package";
import { Plan } from "@/models/Plan";
import PlanBuilderClient from "./PlanBuilderClient";
import PlanToggle from "./PlanToggle";

export const dynamic = "force-dynamic";

export default async function AdminPlansPage() {
  const session = await auth();
  if (!session?.user || (session.user as { role: string }).role !== "SUPER_ADMIN") redirect("/admin");
  await connectDB();
  const [plans, offer] = await Promise.all([
    Plan.find().sort({ createdAt: -1 }).lean(),
    getLaunchPackageOffer(),
  ]);
  const launch = offer.remaining !== 0;
  const price = (amount: number) => "₹" + amount.toLocaleString("en-IN");
  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-8">
      <h1 className="text-3xl font-extrabold text-brand">Plans and pricing</h1>
      <section className="grad-hero mt-5 rounded-2xl p-5 text-white shadow-lift sm:p-7" aria-labelledby="package-title">
        <div className="flex flex-col gap-5 sm:flex-row sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-white/80">Public homepage pricing</p>
            <h2 id="package-title" className="mt-1 font-display text-2xl font-extrabold">Complete Digital Business Package</h2>
            <p className="mt-2 text-sm text-white/85">One-time payment. No monthly listing subscription fee.</p>
          </div>
          <div className="shrink-0 sm:text-right">
            {launch && <p className="text-sm font-bold text-sun">Special launch offer</p>}
            {launch && <s className="block text-sm text-white/80">{price(packagePricing.regular)}</s>}
            <p className="font-display text-4xl font-extrabold text-sun">{price(launch ? packagePricing.launch : packagePricing.regular)}</p>
            {launch && <p className="mt-1 text-sm">Save {price(packagePricing.regular - packagePricing.launch)}</p>}
          </div>
        </div>
        {offer.remaining !== null && offer.remaining > 0 && (
          <div className="mt-5 border-t border-white/20 pt-3 text-sm">
            <p>First {packagePricing.limit} successful paid registrations only.</p>
            <p className="mt-1 font-semibold">{offer.remaining} launch registrations remaining, based on verified payments.</p>
          </div>
        )}
      </section>

      <section className="mt-8" aria-labelledby="listing-plans-title">
        <h2 id="listing-plans-title" className="text-xl font-extrabold">Listing plans</h2>
        <p className="mb-4 mt-1 text-sm text-soft">Manage listing limits, duration and sponsored placement.</p>
        <PlanBuilderClient />
      </section>
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {plans.map((p) => (
          <div key={String(p._id)} className={`card p-5 transition ${p.isActive ? "" : "opacity-60"}`}>
            <div className="flex items-center justify-between"><span className="chip-brand">{p.type}</span><PlanToggle planId={String(p._id)} active={p.isActive !== false} /></div>
            <h3 className="mt-3 text-xl font-bold">{p.name}</h3>
            <p className="font-display text-3xl font-extrabold text-saffron">{price(p.price)}</p>
            <ul className="mt-3 space-y-1 text-sm text-soft">
              <li>Duration: {p.durationDays ? `${p.durationDays} days` : "Lifetime"}</li>
              <li>Listings: {p.listingLimit}</li>
              <li>Photos: {p.mediaLimit}</li>
              <li>Sponsored badge: {p.isFeatured ? "Yes" : "No"}</li>
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
