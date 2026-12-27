import { redirect } from "next/navigation";
import { Plus } from "lucide-react";
import { Plan } from "@/models/Plan";
import PlanBuilderClient from "./PlanBuilderClient";
import PlanToggle from "./PlanToggle";
import { auth } from "@/lib/auth";
import { getLaunchPackageOffer, packagePricing } from "@/lib/launch-package";

export const dynamic = "force-dynamic";

export default async function AdminPlansPage() {
  const session = await auth();
  if (!session?.user || (session.user as { role: string }).role !== "SUPER_ADMIN") redirect("/admin");
  const offer = await getLaunchPackageOffer();
  const plans = await Plan.find({
    name: { $nin: ["Business Quarterly", "Business Monthly", "Free Trial Listing"] },
    price: { $gt: 0 }, type: { $ne: "FREE" },
  }).sort({ createdAt: -1 }).lean();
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
      <section className="mt-6 space-y-4" aria-label="Additional pricing">
        <details className="group">
          <summary className="btn-primary w-fit cursor-pointer list-none [&::-webkit-details-marker]:hidden">
            <Plus className="h-4 w-4" aria-hidden="true" />Add new pricing
          </summary>
          <div className="mt-4"><PlanBuilderClient /></div>
        </details>
        {plans.length > 0 && (
          <div className="grid gap-4 md:grid-cols-3">
            {plans.map((plan) => (
              <article key={String(plan._id)} className="card p-5">
                <div className="flex items-center justify-between gap-2">
                  <span className="chip-brand">{plan.type}</span>
                  <PlanToggle planId={String(plan._id)} active={plan.isActive !== false} />
                </div>
                <h3 className="mt-3 text-xl font-bold">{plan.name}</h3>
                <p className="font-display text-2xl font-extrabold text-primary">{price(plan.price)}</p>
                <ul className="mt-2 space-y-1 text-sm text-soft">
                  <li>{plan.durationDays ? plan.durationDays + " days" : "Lifetime"}</li>
                  <li>Listings {plan.listingLimit} ? Photos {plan.mediaLimit}</li>
                  <li>Sponsored placement {plan.isFeatured ? "included" : "unavailable"}</li>
                </ul>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
