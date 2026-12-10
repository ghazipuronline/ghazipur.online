import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { isValidObjectId } from "mongoose";
import { z } from "zod";
import { connectDB } from "@/lib/mongodb";
import { Category } from "@/models/Category";
import { AuditLog } from "@/models/AuditLog";
import { requireSuperAdmin } from "@/lib/admin-guard";
import { bad, readJson } from "@/lib/http";

const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
const Create = z.object({
  name: z.string().trim().min(2, "Enter the category name.").max(60),
  nameHi: z.string().trim().max(60).optional().default(""),
  icon: z.string().trim().max(30).optional().default(""),
  sortOrder: z.coerce.number().int().min(0).max(999).optional().default(50),
});

export async function POST(req: Request) {
  const adminId = await requireSuperAdmin();
  if (!adminId) return bad("Only Super Admin can manage categories.", 403);
  const parsed = Create.safeParse(await readJson(req));
  if (!parsed.success) return bad(parsed.error.issues[0].message);
  const f = parsed.data;
  try {
    await connectDB();
    const slug = slugify(f.name);
    if (!slug) return bad("Category name is invalid.");
    if (await Category.exists({ slug })) return bad("A category with this name already exists.", 409);
    const c = await Category.create({ name: f.name, nameHi: f.nameHi || undefined, slug, icon: f.icon || undefined, sortOrder: f.sortOrder, isActive: true });
    revalidateTag("public-categories");
    await AuditLog.create({ actorId: adminId, action: "CATEGORY_CREATED", target: String(c._id), metadata: { name: f.name } });
    return NextResponse.json({ success: true, id: String(c._id) });
  } catch {
    return bad("Could not create the category.", 500);
  }
}

export async function PATCH(req: Request) {
  const adminId = await requireSuperAdmin();
  if (!adminId) return bad("Only Super Admin can manage categories.", 403);
  const body = await readJson<{ categoryId?: string; isActive?: boolean; nameHi?: string }>(req);
  if (!body?.categoryId || !isValidObjectId(body.categoryId)) return bad("Invalid category.");
  const set: Record<string, unknown> = {};
  if (typeof body.isActive === "boolean") set.isActive = body.isActive;
  if (typeof body.nameHi === "string") set.nameHi = body.nameHi.trim().slice(0, 60);
  if (!Object.keys(set).length) return bad("Nothing to update.");
  try {
    await connectDB();
    const c = await Category.findByIdAndUpdate(body.categoryId, { $set: set }, { new: true });
    if (!c) return bad("Category not found.", 404);
    revalidateTag("public-categories");
    await AuditLog.create({ actorId: adminId, action: "CATEGORY_UPDATED", target: body.categoryId, metadata: set });
    return NextResponse.json({ success: true });
  } catch {
    return bad("Could not update the category.", 500);
  }
}
