import Link from "next/link";
import { redirect } from "next/navigation";
import { ExternalLink, Plus, Search } from "lucide-react";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { Business } from "@/models/Business";
import "@/models/Category";
import "@/models/User";
import { ListingActions, PlanSelect } from "@/components/AdminActions";
import { Plan } from "@/models/Plan";
import { daysLeft } from "@/lib/live";
import Pagination from "@/components/Pagination";
import { escapeRegex } from "@/lib/http";

export const dynamic = "force-dynamic";
const SIZE = 12;
const STATUSES = ["", "APPROVED", "PENDING_APPROVAL", "CHANGES_REQUESTED", "REJECTED", "SUSPENDED"];
const LABEL: Record<string, string> = { "": "All", APPROVED: "Live", PENDING_APPROVAL: "In review", CHANGES_REQUESTED: "Changes asked", REJECTED: "Rejected", SUSPENDED: "Suspended" };
const TONE: Record<string, string> = { APPROVED: "chip-ok", PENDING_APPROVAL: "chip-warn", CHANGES_REQUESTED: "chip-sun", REJECTED: "chip-bad", SUSPENDED: "chip-bad", DRAFT: "chip-brand" };

export default async function AdminListingsPage({ searchParams }: { searchParams: Promise<{ q?: string; status?: string; page?: string }> }) {
  const session = await auth();
  if (!session?.user) redirect("/login");
  const isSuper = (session.user as { role?: string }).role === "SUPER_ADMIN";
  const sp = await searchParams;
  const q = (sp.q || "").trim().slice(0, 80);
  const status = STATUSES.includes(sp.status || "") ? sp.status || "" : "";
  const page = Math.max(1, parseInt(sp.page || "1", 10) || 1);
  await connectDB();
  const filter: Record<string, unknown> = {};
  if (status) filter.status = status;
  if (q) { const rx = new RegExp(escapeRegex(q), "i"); filter.$or = [{ name: rx }, { publicPhone: rx }, { address: rx }, { localityName: rx }]; }
  const plans = await Plan.find({ isActive: true }).sort({ price: 1 }).select("name price").lean();
  const [total, rows] = await Promise.all([
    Business.countDocuments(filter),
    Business.find(filter).populate("categoryId", "name").populate("ownerId", "name email").populate("planId", "name").sort({ createdAt: -1 }).skip((page - 1) * SIZE).limit(SIZE).lean(),
  ]);
  const pages = Math.max(1, Math.ceil(total / SIZE));
  const tab = (s: string) => `/admin/listings?${new URLSearchParams({ ...(q ? { q } : {}), ...(s ? { status: s } : {}) }).toString()}`;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-extrabold"><span className="text-grad-blue">All listings</span></h1>
          <p className="mt-1 text-soft">{total} listings. {isSuper ? "Sponsoring a live listing moves it to the top of the public results." : "View only."}</p>
        </div>
        {isSuper && <Link href="/admin/listings/new" className="btn-primary"><Plus className="h-4 w-4" />Add listing</Link>}
      </div>

      <form className="card mt-6 flex flex-col gap-2 p-2 sm:flex-row" role="search">
        <label className="relative flex-1"><Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-primary" /><input name="q" defaultValue={q} placeholder="Search name, phone, address…" className="input !border-transparent !pl-10" /></label>
        {status && <input type="hidden" name="status" value={status} />}
        <button className="btn-primary">Search</button>
      </form>
      <div className="mt-4 flex flex-wrap gap-2">
        {STATUSES.map((s) => <Link key={s} href={tab(s)} className={`rounded-full border px-3.5 py-1.5 text-sm font-medium transition ${status === s ? "border-primary bg-primary text-onprimary" : "border-line bg-surface hover:border-primary/60"}`}>{LABEL[s]}</Link>)}
      </div>

      <div className="card mt-5 overflow-x-auto">
        <table className="w-full min-w-[980px] text-left text-sm">
          <thead className="border-b border-line bg-surface2/60 text-soft"><tr>{["Business", "Owner", "Status", "Plan", "Views", "Calls", "Added", "Actions"].map((h) => <th key={h} className="p-4 font-semibold">{h}</th>)}</tr></thead>
          <tbody>
            {rows.length === 0 && <tr><td colSpan={8} className="p-10 text-center text-soft">No listings match.</td></tr>}
            {rows.map((b) => {
              const c = b.categoryId as unknown as { name: string } | null;
              const o = b.ownerId as unknown as { name: string; email: string } | null;
              return (
                <tr key={String(b._id)} className="border-b border-line transition-colors last:border-0 hover:bg-surface2/40">
                  <td className="p-4"><div className="flex items-center gap-2"><b>{b.name}</b>{b.status === "APPROVED" && <Link href={`/business/${b.slug}`} target="_blank" aria-label="Open public page" className="text-soft hover:text-primary"><ExternalLink className="h-3.5 w-3.5" /></Link>}</div><p className="text-xs text-soft">{c?.name} · {b.localityName || "—"} · {b.publicPhone}</p></td>
                  <td className="p-4"><p>{o?.name}</p><p className="text-xs text-soft">{o?.email}</p></td>
                  <td className="p-4"><span className={TONE[b.status] || "chip-brand"}>{LABEL[b.status] || b.status}</span>{b.duplicateFlag && <span className="chip-bad ml-1">Duplicate?</span>}</td>
                  <td className="p-4">{isSuper ? <PlanSelect id={String(b._id)} current={String((b.planId as unknown as { _id?: unknown } | null)?._id || "")} plans={plans.map((p) => ({ id: String(p._id), label: `${p.name} (₹${p.price})` }))} /> : <span className="text-soft">{(b.planId as unknown as { name?: string } | null)?.name || "None"}</span>}{b.planExpiresAt && <p className={`mt-1 text-xs ${(daysLeft(b.planExpiresAt) ?? 0) <= 0 ? "font-semibold text-bad" : "text-soft"}`}>{(daysLeft(b.planExpiresAt) ?? 0) <= 0 ? "Expired" : `${daysLeft(b.planExpiresAt)} days left`}</p>}</td>
                  <td className="p-4 font-semibold">{b.profileViews}</td>
                  <td className="p-4 font-semibold text-ok">{b.callClicks}</td>
                  <td className="whitespace-nowrap p-4 text-soft">{new Date(b.createdAt).toLocaleDateString("en-IN")}</td>
                  <td className="p-4"><ListingActions id={String(b._id)} status={b.status} isVerified={!!b.isVerified} isSponsored={!!b.sponsoredAt} isSuper={isSuper} /></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <Pagination page={page} pages={pages} basePath="/admin/listings" params={{ q, status: status || undefined }} labels={{ prev: "Previous", next: "Next", page: `Page ${page} of ${pages}` }} />
    </div>
  );
}
