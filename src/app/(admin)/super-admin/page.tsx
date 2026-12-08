import Link from "next/link";
import { redirect } from "next/navigation";
import { AlertTriangle, BadgeCheck, Building2, Clock, Eye, IndianRupee, PhoneCall, Users } from "lucide-react";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { Business } from "@/models/Business";
import { Category } from "@/models/Category";
import { Payment } from "@/models/Payment";
import { User } from "@/models/User";
import { AuditLog } from "@/models/AuditLog";
import "@/models/District";
import ApprovalActionsClient from "./ApprovalActionsClient";
import { BarChart, Donut, HBars, Item, Stagger } from "@/components/AdminCharts";
import CountUp from "@/components/CountUp";

export const dynamic = "force-dynamic";

const STATUS_COLORS: Record<string, string> = { APPROVED: "#10b981", PENDING_APPROVAL: "#f59e0b", CHANGES_REQUESTED: "#fb923c", REJECTED: "#ef4444", SUSPENDED: "#8b5cf6", DRAFT: "#94a3b8" };
const STATUS_LABEL: Record<string, string> = { APPROVED: "Live", PENDING_APPROVAL: "In review", CHANGES_REQUESTED: "Changes asked", REJECTED: "Rejected", SUSPENDED: "Suspended", DRAFT: "Draft" };

export default async function AdminOverviewPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  await connectDB();
  const role = (session.user as { role: string }).role;
  const isSuperAdmin = role === "SUPER_ADMIN";

  const since = new Date(); since.setHours(0, 0, 0, 0); since.setDate(since.getDate() - 13);
  const [revenueAgg, queue, sellers, byStatus, daily, byCategory, topCalls, activity, engagement, dupes] = await Promise.all([
    Payment.aggregate([{ $match: { status: "SUCCESS" } }, { $group: { _id: null, total: { $sum: "$amount" } } }]),
    Business.find({ status: { $in: ["PENDING_APPROVAL", "CHANGES_REQUESTED"] } }).populate("districtId", "name").populate("categoryId", "name").populate("ownerId", "name email").sort({ createdAt: 1 }).lean(),
    User.countDocuments({ role: "SELLER" }),
    Business.aggregate([{ $group: { _id: "$status", n: { $sum: 1 } } }]),
    Business.aggregate([{ $match: { createdAt: { $gte: since } } }, { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } }, n: { $sum: 1 } } }]),
    Business.aggregate([{ $match: { status: "APPROVED" } }, { $group: { _id: "$categoryId", n: { $sum: 1 } } }, { $sort: { n: -1 } }, { $limit: 6 }]),
    Business.find({ status: "APPROVED" }).sort({ callClicks: -1 }).limit(5).select("name callClicks profileViews").lean(),
    AuditLog.find().sort({ createdAt: -1 }).limit(7).populate("actorId", "name").lean(),
    Business.aggregate([{ $group: { _id: null, views: { $sum: "$profileViews" }, calls: { $sum: "$callClicks" } } }]),
    Business.countDocuments({ duplicateFlag: true }),
  ]);

  const statusMap = new Map(byStatus.map((s) => [s._id as string, s.n as number]));
  const total = byStatus.reduce((s, x) => s + (x.n as number), 0);
  const pending = statusMap.get("PENDING_APPROVAL") || 0;
  const live = statusMap.get("APPROVED") || 0;
  const eng = engagement[0] || { views: 0, calls: 0 };
  const dayMap = new Map(daily.map((d) => [d._id as string, d.n as number]));
  const days = Array.from({ length: 14 }, (_, i) => { const d = new Date(since); d.setDate(since.getDate() + i); const key = d.toISOString().slice(0, 10); return { label: String(d.getDate()), value: dayMap.get(key) || 0 }; });
  const cats = await Category.find({ _id: { $in: byCategory.map((c) => c._id) } }).select("name").lean();
  const catName = new Map(cats.map((c) => [String(c._id), c.name]));

  const kpis = [
    { l: "Total listings", v: total, Icon: Building2, g: "from-[rgb(var(--royal))] to-[rgb(var(--royal-deep))]" },
    { l: "Pending approvals", v: pending, Icon: Clock, g: "from-amber-400 to-orange-500" },
    { l: "Live on site", v: live, Icon: BadgeCheck, g: "from-emerald-400 to-teal-500" },
    { l: "Revenue (₹)", v: revenueAgg[0]?.total || 0, Icon: IndianRupee, g: "from-fuchsia-500 to-pink-500" },
    { l: "Seller accounts", v: sellers, Icon: Users, g: "from-[#3458c4] to-[rgb(var(--royal-deep))]" },
    { l: "Profile views", v: eng.views, Icon: Eye, g: "from-violet-500 to-purple-600" },
    { l: "Direct calls", v: eng.calls, Icon: PhoneCall, g: "from-green-400 to-emerald-600" },
    { l: "Duplicate flags", v: dupes, Icon: AlertTriangle, g: "from-rose-400 to-red-500" },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-8">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div><h1 className="text-3xl font-extrabold"><span className="text-grad-blue">Admin overview</span></h1><p className="mt-1 text-soft">Listings, seller activity and traffic at a glance.</p></div>
        {isSuperAdmin && <div className="flex flex-wrap gap-2"><Link href="/admin/listings" className="btn-primary">Manage listings</Link><Link href="/admin/mini-websites" className="btn-ghost">Mini Website Creator</Link><Link href="/admin/plans" className="btn-ghost">Pricing plans</Link></div>}
      </div>

      <Stagger className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {kpis.map(({ l, v, Icon, g }) => (
          <Item key={l}>
            <div className="card gborder relative overflow-hidden p-5">
              <span className={`absolute -right-6 -top-6 h-24 w-24 rounded-full bg-gradient-to-br ${g} opacity-20 blur-xl`} />
              <span className={`grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br ${g} text-white shadow-lg`}><Icon className="h-5 w-5" /></span>
              <p className="mt-4 font-display text-3xl font-extrabold"><CountUp value={v} /></p>
              <p className="text-sm text-soft">{l}</p>
            </div>
          </Item>
        ))}
      </Stagger>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="card p-6 lg:col-span-2">
          <h2 className="font-display text-xl font-bold">New listings, last 14 days</h2>
          <p className="mb-5 text-sm text-soft">Daily submissions from sellers.</p>
          <BarChart data={days} />
        </div>
        <div className="card p-6">
          <h2 className="font-display text-xl font-bold">Status breakdown</h2>
          <p className="mb-5 text-sm text-soft">Where every listing stands.</p>
          <Donut total={total} label="listings" parts={Object.keys(STATUS_LABEL).map((k) => ({ label: STATUS_LABEL[k], value: statusMap.get(k) || 0, color: STATUS_COLORS[k] }))} />
        </div>
        <div className="card p-6 lg:col-span-1">
          <h2 className="font-display text-xl font-bold">Top categories</h2>
          <p className="mb-5 text-sm text-soft">By live listings.</p>
          {byCategory.length ? <HBars rows={byCategory.map((c) => ({ label: catName.get(String(c._id)) || "Other", value: c.n as number }))} /> : <p className="text-sm text-soft">No live listings yet.</p>}
        </div>
        <div className="card p-6">
          <h2 className="font-display text-xl font-bold">Most called</h2>
          <p className="mb-5 text-sm text-soft">Top businesses by call clicks.</p>
          {topCalls.length ? <HBars unit=" calls" rows={topCalls.map((b) => ({ label: b.name, value: b.callClicks || 0, color: "linear-gradient(90deg, #10b981, #14b8a6)" }))} /> : <p className="text-sm text-soft">No data yet.</p>}
        </div>
        <div className="card p-6">
          <h2 className="font-display text-xl font-bold">Recent activity</h2>
          <ul className="mt-4 space-y-3 text-sm">
            {activity.length === 0 && <li className="text-soft">Nothing yet.</li>}
            {activity.map((a) => (
              <li key={String(a._id)} className="flex gap-3"><span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-primary" /><span><b>{(a.actorId as unknown as { name?: string } | null)?.name || "Admin"}</b> <span className="text-soft">{a.action.toLowerCase().replace(/_/g, " ")}</span><br /><span className="text-xs text-soft">{new Date(a.createdAt).toLocaleString("en-IN")}</span></span></li>
            ))}
          </ul>
          <Link href="/admin/activity" className="mt-4 inline-block text-sm font-semibold text-primary hover:underline">View all activity</Link>
        </div>
      </div>

      <section id="approval-queue" className="card mt-6 scroll-mt-24 p-6">
        <h2 className="font-display text-2xl font-bold">Approval queue <span className="chip-warn ml-2 align-middle">{queue.length}</span></h2>
        <p className="mt-0.5 text-sm text-soft">Only Super Admin can approve or publish. Staff can add verification notes.</p>
        {queue.length === 0 ? (
          <div className="mt-6 flex flex-col items-center rounded-xl border border-dashed border-line py-12 text-center"><BadgeCheck className="h-10 w-10 text-ok" /><p className="mt-2 font-semibold">All caught up</p><p className="text-sm text-soft">No listings are waiting for review.</p></div>
        ) : (
          <Stagger className="mt-5 space-y-4">
            {queue.map((b) => {
              const d = b.districtId as unknown as { name: string } | null;
              const c = b.categoryId as unknown as { name: string } | null;
              const o = b.ownerId as unknown as { name: string; email: string } | null;
              return (
                <Item key={String(b._id)}>
                  <div className="flex flex-col justify-between gap-4 rounded-xl border border-line bg-surface2/40 p-5 lg:flex-row">
                    <div className="min-w-0">
                      {(b.media || []).length > 0 && <div className="mb-3 flex gap-2 overflow-x-auto">{b.media.slice(0, 6).map((m, k) => m.type === "image" ? /* eslint-disable-next-line @next/next/no-img-element */ <img key={k} src={m.url} alt="" className="h-16 w-16 shrink-0 rounded-lg border border-line object-cover" /> : <span key={k} className="grid h-16 w-16 shrink-0 place-items-center rounded-lg bg-surface2 text-xs text-soft">Video</span>)}</div>}
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="chip-brand">{d?.name}</span><span className="chip bg-surface2 text-soft">{c?.name}</span>
                        {b.status === "CHANGES_REQUESTED" && <span className="chip-sun">Awaiting seller changes</span>}
                        {b.duplicateFlag && <span className="chip-bad"><AlertTriangle className="h-3 w-3" />Suspected duplicate</span>}
                      </div>
                      <h3 className="mt-2 text-xl font-bold">{b.name}</h3>
                      <p className="mt-1 text-sm text-soft">Owner: <strong className="text-ink">{o?.name}</strong> ({o?.email}) · Phone: <strong className="text-ink">{b.publicPhone}</strong></p>
                      <p className="text-sm text-soft">{b.address} - {b.pincode}</p>
                      {b.staffNotes && <p className="mt-2 rounded-lg border border-sun/40 bg-sun/15 p-2 text-sm"><strong>Staff note:</strong> {b.staffNotes}</p>}
                    </div>
                    <ApprovalActionsClient businessId={String(b._id)} isSuperAdmin={isSuperAdmin} />
                  </div>
                </Item>
              );
            })}
          </Stagger>
        )}
      </section>
    </div>
  );
}
