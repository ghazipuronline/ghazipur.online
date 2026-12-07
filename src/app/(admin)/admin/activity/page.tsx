import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { AuditLog } from "@/models/AuditLog";
import "@/models/User";
import Pagination from "@/components/Pagination";

export const dynamic = "force-dynamic";
const SIZE = 25;

export default async function AdminActivityPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const session = await auth();
  if (!session?.user) redirect("/login");
  const sp = await searchParams;
  const page = Math.max(1, parseInt(sp.page || "1", 10) || 1);
  await connectDB();
  const [total, rows] = await Promise.all([AuditLog.countDocuments(), AuditLog.find().sort({ createdAt: -1 }).skip((page - 1) * SIZE).limit(SIZE).populate("actorId", "name role").lean()]);
  const pages = Math.max(1, Math.ceil(total / SIZE));
  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-8">
      <h1 className="text-3xl font-extrabold"><span className="text-grad-blue">Activity log</span></h1>
      <p className="mb-6 mt-1 text-soft">Every approval, plan and account change, newest first. {total} entries.</p>
      <div className="card divide-y divide-line">
        {rows.length === 0 && <p className="p-10 text-center text-soft">No activity yet.</p>}
        {rows.map((a) => {
          const actor = a.actorId as unknown as { name?: string; role?: string } | null;
          const reason = (a.metadata as { reason?: string } | undefined)?.reason;
          return (
            <div key={String(a._id)} className="flex items-start gap-4 p-4">
              <span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundImage: "linear-gradient(135deg, rgb(var(--primary)), rgb(var(--saffron)))" }} />
              <div className="min-w-0 flex-1"><p><b>{actor?.name || "Admin"}</b> <span className="chip-brand ml-1">{a.action.toLowerCase().replace(/_/g, " ")}</span></p>{reason && <p className="mt-0.5 text-sm text-soft">“{reason}”</p>}<p className="mt-0.5 break-all font-mono text-[11px] text-soft">{a.target}</p></div>
              <time className="shrink-0 text-xs text-soft">{new Date(a.createdAt).toLocaleString("en-IN")}</time>
            </div>
          );
        })}
      </div>
      <Pagination page={page} pages={pages} basePath="/admin/activity" params={{}} labels={{ prev: "Previous", next: "Next", page: `Page ${page} of ${pages}` }} />
    </div>
  );
}
