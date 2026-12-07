import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { District } from "@/models/District";
import { Business } from "@/models/Business";

export const dynamic = "force-dynamic";

export default async function DistrictsManagerPage() {
  const session = await auth();
  if (!session?.user || (session.user as { role: string }).role !== "SUPER_ADMIN") redirect("/admin");
  await connectDB();
  const [districts, counts] = await Promise.all([District.find().lean(), Business.aggregate([{ $group: { _id: "$districtId", count: { $sum: 1 } } }])]);
  const map = new Map(counts.map((c) => [String(c._id), c.count]));
  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-8">
      <h1 className="text-3xl font-extrabold text-brand">Districts and domains</h1>
      <p className="mt-1 text-soft">Each domain opens its own district directory.</p>
      <div className="card mt-6 overflow-x-auto">
        <table className="w-full min-w-[560px] text-left text-sm">
          <thead className="border-b border-line bg-surface2/60 text-soft"><tr>{["District", "Domain", "Localities", "Listings", "Status"].map((h) => <th key={h} className="p-4 font-semibold">{h}</th>)}</tr></thead>
          <tbody>
            {districts.map((d) => (
              <tr key={String(d._id)} className="border-b border-line last:border-0">
                <td className="p-4 font-bold">{d.name}{d.nameHi ? <span className="ml-2 font-normal text-soft">{d.nameHi}</span> : null}</td>
                <td className="p-4 font-mono text-saffron">{d.domain}</td>
                <td className="p-4">{d.localities?.length || 0}</td>
                <td className="p-4">{map.get(String(d._id)) || 0}</td>
                <td className="p-4"><span className={d.isActive ? "chip-ok" : "chip bg-surface2 text-soft"}>{d.isActive ? "Active" : "Disabled"}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
