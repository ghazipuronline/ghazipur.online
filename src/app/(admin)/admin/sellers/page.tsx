import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { User } from "@/models/User";
import { Business } from "@/models/Business";
import { ActiveSwitch } from "@/components/AdminActions";

export const dynamic = "force-dynamic";

export default async function AdminSellersPage() {
  const session = await auth();
  if (!session?.user || (session.user as { role?: string }).role !== "SUPER_ADMIN") redirect("/admin");
  await connectDB();
  const [users, counts] = await Promise.all([
    User.find({ role: "SELLER" }).sort({ createdAt: -1 }).limit(200).lean(),
    Business.aggregate([{ $group: { _id: "$ownerId", listings: { $sum: 1 }, live: { $sum: { $cond: [{ $eq: ["$status", "APPROVED"] }, 1, 0] } }, calls: { $sum: "$callClicks" } } }]),
  ]);
  const map = new Map(counts.map((c) => [String(c._id), c]));
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-8">
      <h1 className="text-3xl font-extrabold"><span className="text-grad-blue">Sellers</span></h1>
      <p className="mt-1 text-soft">{users.length} seller accounts. Disable an account to block sign-in.</p>
      <div className="card mt-6 overflow-x-auto">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="border-b border-line bg-surface2/60 text-soft"><tr>{["Seller", "Phone", "Listings", "Live", "Calls", "Joined", "Active"].map((h) => <th key={h} className="p-4 font-semibold">{h}</th>)}</tr></thead>
          <tbody>
            {users.length === 0 && <tr><td colSpan={7} className="p-10 text-center text-soft">No sellers yet.</td></tr>}
            {users.map((u) => {
              const c = map.get(String(u._id));
              return (
                <tr key={String(u._id)} className="border-b border-line last:border-0 hover:bg-surface2/40">
                  <td className="p-4"><div className="flex items-center gap-3"><span className="grid h-9 w-9 place-items-center rounded-full font-bold text-white" style={{ backgroundImage: "linear-gradient(135deg, rgb(var(--primary)), rgb(var(--hero-c)))" }}>{Array.from(u.name)[0]?.toUpperCase()}</span><div><b>{u.name}</b><p className="text-xs text-soft">{u.email}</p></div></div></td>
                  <td className="p-4">{u.phone}</td>
                  <td className="p-4 font-semibold">{c?.listings || 0}</td>
                  <td className="p-4 font-semibold text-ok">{c?.live || 0}</td>
                  <td className="p-4">{c?.calls || 0}</td>
                  <td className="whitespace-nowrap p-4 text-soft">{new Date(u.createdAt).toLocaleDateString("en-IN")}</td>
                  <td className="p-4"><ActiveSwitch url="/api/admin/users" idKey="userId" id={String(u._id)} active={u.isActive !== false} onMsg="Account enabled" offMsg="Account disabled" /></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
