import { NextResponse } from "next/server";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { randomUUID } from "node:crypto";
import { connectDB } from "@/lib/mongodb";
import { User } from "@/models/User";
import { Category } from "@/models/Category";
import { Business } from "@/models/Business";
import { AuditLog } from "@/models/AuditLog";
import { checkDuplicateBusiness } from "@/lib/duplicate-check";
import { getCurrentDistrict } from "@/lib/district";
import { auth } from "@/lib/auth";
import { parseLatLng } from "@/lib/maps";
import { markAttached, resolveMedia } from "@/lib/media";
import { normalizeSocial, SOCIAL_KEYS } from "@/lib/social";
import { getFreePlan, listingAllowance } from "@/lib/plans";
import { bad, clientIp, rateLimit, readJson } from "@/lib/http";

const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

const Input = z.object({
  ownerName: z.string().trim().min(2, "Enter the owner or contact name.").max(80),
  businessName: z.string().trim().min(2, "Enter the business name.").max(120),
  email: z.string().trim().toLowerCase().email("Enter a valid email address.").or(z.literal("")),
  adminListing: z.boolean().optional(),
  phone: z.string().trim().regex(/^\+?[0-9\s()-]{10,16}$/, "Enter a valid phone number."),
  password: z.string().max(100).optional(),
  categorySlug: z.string().trim().min(1, "Choose a category."),
  address: z.string().trim().min(5, "Enter the full address.").max(300),
  pincode: z.string().trim().regex(/^\d{6}$/, "Pincode must be 6 digits.").default("233001"),
  description: z.string().trim().max(2000).optional().default(""),
  publicEmail: z.string().trim().email("Business email looks invalid.").optional().or(z.literal("")),
  websiteUrl: z.string().trim().url("Website must start with https://").optional().or(z.literal("")),
  localitySlug: z.string().trim().max(80).optional().default(""),
  mapLocation: z.string().trim().max(500).optional().default(""),
  profilePhotoId: z.string().min(1, "Please add a profile photo or logo."),
  socials: z.record(z.string(), z.string().max(300)).optional().default({}),
  mediaIds: z.array(z.string()).min(1, "Add at least one photo of your business.").max(200),
});

export async function POST(req: Request) {
  try {
    const body = await readJson(req);
    const adminListing = body?.adminListing === true;
    if (!adminListing && !rateLimit(`register:${clientIp(req)}`, 12, 10 * 60_000)) return bad("Too many attempts. Please wait a few minutes.", 429);
    const parsed = Input.safeParse(body);
    if (!parsed.success) return bad(parsed.error.issues[0].message);
    const f = parsed.data;

    const session = await auth();
    const sessionRole = (session?.user as { role?: string } | undefined)?.role;
    const sessionId = (session?.user as { id?: string } | undefined)?.id;
    const isAdding = sessionRole === "SELLER" && !!sessionId;
    if (adminListing && (sessionRole !== "SUPER_ADMIN" || !sessionId)) return bad("Only Super Admin can publish admin listings.", 403);
    if (!adminListing && !f.email) return bad("Enter a valid email address.");

    if (!adminListing && !isAdding && (f.password || "").length < 8) {
      return bad("Password must be at least 8 characters.");
    }

    await connectDB();
    const [district, category] = await Promise.all([getCurrentDistrict(), Category.findOne({ slug: f.categorySlug, isActive: true }).lean()]);
    if (!district) return bad("This district is not configured yet.");
    if (!category) return bad("Choose a valid category.");

    const media = await resolveMedia(f.mediaIds);
    if (!media.some((m) => m.type === "image")) return bad("Add at least one photo of your business.");
    const coords = parseLatLng(f.mapLocation);
    const [profile] = await resolveMedia([f.profilePhotoId]);
    if (!profile || profile.type !== "image") return bad("Please add a profile photo or logo.");
    const socials: Record<string, string> = {};
    for (const k of SOCIAL_KEYS) { const v = normalizeSocial(k, f.socials[k]); if (v) socials[k] = v; }

    let user;
    if (adminListing) {
      user = await User.findOne({ _id: sessionId, role: "SUPER_ADMIN", isActive: true });
      if (!user) return bad("Only an active Super Admin can publish listings.", 403);
    } else if (isAdding) {
      user = await User.findById(sessionId);
      if (!user || user.role !== "SELLER") return bad("Seller account not found. Please sign in again.", 401);
      const { allowed, used } = await listingAllowance(user._id);
      if (used >= allowed) return bad(`Your plan allows ${allowed} listing(s). Upgrade your plan to add more.`, 403);
    } else {
      if (await User.exists({ email: f.email })) return bad("An account with this email already exists. Sign in to add a business.", 409);
      user = await User.create({
        name: f.ownerName, email: f.email, phone: f.phone,
        passwordHash: await bcrypt.hash(String(f.password), 12), role: "SELLER",
      });
    }

    const loc = (district.localities || []).find((l: { slug: string }) => l.slug === f.localitySlug) || null;
    const duplicate = await checkDuplicateBusiness({ districtId: district._id, name: f.businessName, publicPhone: f.phone });
    const slug = `${slugify(`${f.businessName}-${district.slug}`)}-${randomUUID().slice(0, 12)}`;

    const freePlan = adminListing ? null : await getFreePlan();
    const business = await Business.create({
      ownerId: user._id, districtId: district._id, categoryId: category._id,
      name: f.businessName, slug, description: f.description,
      ownerContact: f.ownerName, publicPhone: f.phone,
      publicEmail: f.publicEmail || undefined, websiteUrl: f.websiteUrl || undefined,
      localitySlug: loc?.slug, localityName: loc?.name,
      address: f.address, pincode: f.pincode, status: adminListing ? "APPROVED" : "PENDING_APPROVAL", duplicateFlag: duplicate,
      media, lat: coords?.lat, lng: coords?.lng,
      profilePhoto: { fileId: profile.fileId, url: profile.url }, socials, planId: freePlan?._id,
    });

    await markAttached([...media.map((m) => m.fileId), profile.fileId], true);
    if (adminListing) {
      await AuditLog.create({ actorId: user._id, action: "LISTING_CREATED", target: String(business._id) });
    }
    return NextResponse.json({ id: String(business._id), status: business.status });
  } catch (err) {
    console.error("register failed", err);
    return bad("Registration failed. Please try again.", 500);
  }
}
