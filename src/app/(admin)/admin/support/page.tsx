import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { SupportMessage } from "@/models/SupportMessage";
import SupportRow from "./SupportRow";

export const dynamic = "force-dynamic";

export default async function AdminSupportPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  await connectDB();
  const rows = await SupportMessage.find().sort({ status: -1, createdAt: -1 }).limit(100).lean();
  const open = rows.filter((r) => r.status === "NEW").length;
  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-8">
      <h1 className="text-3xl font-extrabold"><span className="text-grad-blue">Support inbox</span></h1>
      <p className="mb-6 mt-1 text-soft">{open} open of {rows.length} messages from the Help and Support form.</p>
      <div className="space-y-3">
        {rows.length === 0 && <div className="card p-10 text-center text-soft">No messages yet.</div>}
        {rows.map((m) => <SupportRow key={String(m._id)} id={String(m._id)} name={m.name} email={m.email} phone={m.phone} topic={m.topic} message={m.message} status={m.status} date={new Date(m.createdAt as Date).toLocaleString("en-IN")} />)}
      </div>
    </div>
  );
}
