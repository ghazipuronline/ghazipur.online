import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { Category } from "@/models/Category";
import { Business } from "@/models/Business";
import CategoryForm from "@/components/CategoryForm";
import CategoryIcon, { categoryTone } from "@/components/CategoryIcon";
import { ActiveSwitch } from "@/components/AdminActions";

export const dynamic = "force-dynamic";

export default async function AdminCategoriesPage() {
  const session = await auth();
  if (!session?.user || (session.user as { role?: string }).role !== "SUPER_ADMIN") redirect("/admin");
  await connectDB();
  const [cats, counts] = await Promise.all([Category.find().sort({ sortOrder: 1 }).lean(), Business.aggregate([{ $group: { _id: "$categoryId", n: { $sum: 1 } } }])]);
  const map = new Map(counts.map((c) => [String(c._id), c.n as number]));
  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-8">
      <h1 className="text-3xl font-extrabold"><span className="text-grad-blue">Categories</span></h1>
      <p className="mb-6 mt-1 text-soft">Add categories with a Hindi name. Hidden categories disappear from the site and the seller form.</p>
      <CategoryForm />
      <div className="card mt-6 divide-y divide-line">
        {cats.map((c) => (
          <div key={String(c._id)} className="flex items-center gap-4 p-4">
            <span className="grid h-11 w-11 place-items-center rounded-xl" style={{ background: `rgb(${categoryTone(c.slug)} / .15)`, color: `rgb(${categoryTone(c.slug)})` }}><CategoryIcon name={c.icon} /></span>
            <div className="min-w-0 flex-1"><p className="font-semibold">{c.name} <span className="font-normal text-soft">{c.nameHi}</span></p><p className="text-xs text-soft">/{c.slug} · order {c.sortOrder} · {map.get(String(c._id)) || 0} listings</p></div>
            <ActiveSwitch url="/api/admin/categories" idKey="categoryId" id={String(c._id)} active={c.isActive !== false} onMsg="Category visible" offMsg="Category hidden" />
          </div>
        ))}
      </div>
    </div>
  );
}
