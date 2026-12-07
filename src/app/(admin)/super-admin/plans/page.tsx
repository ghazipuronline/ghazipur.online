import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { Plan } from "@/models/Plan";
import PlanBuilderClient from "./PlanBuilderClient";
import PlanToggle from "./PlanToggle";

export const dynamic = "force-dynamic";

export default async function AdminPlansPage() {
  const session = await auth();
  if (!session?.user || (session.user as { role: string }).role !== "SUPER_ADMIN") redirect("/admin");
  await connectDB();
  const plans = await Plan.find().sort({ createdAt: -1 }).lean();
  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-8">
      <h1 className="text-3xl font-extrabold text-brand">Plans and pricing</h1>
      <p className="mb-6 mt-1 text-soft">Create Free, One-time, Monthly, Yearly, Lifetime or Custom plans. Visible plans appear on the home page.</p>
      <PlanBuilderClient />
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {plans.map((p) => (
          <div key={String(p._id)} className={`card p-5 transition ${p.isActive ? "" : "opacity-60"}`}>
            <div className="flex items-center justify-between"><span className="chip-brand">{p.type}</span><PlanToggle planId={String(p._id)} active={p.isActive !== false} /></div>
            <h3 className="mt-3 text-xl font-bold">{p.name}</h3>
            <p className="font-display text-3xl font-extrabold text-saffron">₹{p.price}</p>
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
