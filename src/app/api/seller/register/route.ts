import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { refreshHomeListings } from "@/lib/home-listings";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { createHash, randomUUID } from "node:crypto";
import { connectDB } from "@/lib/mongodb";
import { User } from "@/models/User";
import { Category } from "@/models/Category";
import { District } from "@/models/District";
import { Business } from "@/models/Business";
import { AuditLog } from "@/models/AuditLog";
import { checkDuplicateBusiness } from "@/lib/duplicate-check";
import { getCurrentDistrict } from "@/lib/district";
import { auth } from "@/lib/auth";
import { consumeEmailOtp } from "@/lib/email-otp";
import { parseLatLng } from "@/lib/maps";
import { markAttached, resolveMedia } from "@/lib/media";
import { normalizeSocial, SOCIAL_KEYS } from "@/lib/social";
import { getFreePlan, listingAllowance } from "@/lib/plans";
import { bad, clientIp, rateLimit, readJson } from "@/lib/http";

const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

// Keep existing Latin slugs, and give names in other scripts stable URL-safe keys.
function catalogSlug(name: string) {
  const normalized = name.normalize("NFKC").trim().toLowerCase().replace(/\s+/g, " ");
  const slug = slugify(normalized);
  if (/^[\x00-\x7F]+$/.test(normalized) && slug) return slug;
  return "name-" + createHash("sha256").update(normalized).digest("hex").slice(0, 24);
}

const Input = z.object({
  ownerName: z.string().trim().min(2, "Enter the owner or contact name.").max(80).or(z.literal("")).optional(),
  businessName: z.string().trim().min(2, "Enter the business name.").max(120),
  email: z.string().trim().toLowerCase().email("Enter a valid email address.").or(z.literal("")).default(""),
  adminListing: z.boolean().optional(),
  emailCode: z.string().trim().max(6).optional(),
  phone: z.string().trim().regex(/^\+?[0-9\s()-]{10,16}$/, "Enter a valid phone number."),
  password: z.string().max(100).refine((value) => Buffer.byteLength(value, "utf8") <= 72, "Password is too long.").optional(),
  customCategory: z.string().trim().max(60).optional(),
  customLocality: z.string().trim().max(80).optional(),
  categorySlug: z.string().trim().max(80).default(""),
  address: z.string().trim().min(5, "Enter the full address.").max(300).or(z.literal("")).default(""),
  pincode: z.string().trim().regex(/^\d{6}$/, "Pincode must be 6 digits.").or(z.literal("")).default(""),
  description: z.string().trim().max(2000).optional().default(""),
  publicEmail: z.string().trim().email("Business email looks invalid.").optional().or(z.literal("")),
  websiteUrl: z.string().trim().url("Website must start with https://").optional().or(z.literal("")),
  localitySlug: z.string().trim().max(80).optional().default(""),
  mapLocation: z.string().trim().max(500).optional().default(""),
  profilePhotoId: z.string().optional(),
  socials: z.record(z.string(), z.string().max(300)).optional().default({}),
  mediaIds: z.array(z.string()).max(200).default([]),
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
    if (adminListing && !f.ownerName) return bad("Enter the owner or contact name.");
    if (adminListing && (!f.categorySlug || !f.address || !f.pincode)) return bad("Enter the category, address and PIN code.");
    if (!adminListing && !isAdding && !f.email && f.password) return bad("Enter an email to create a sign-in account.");
    if (!adminListing && !isAdding && f.password && f.password.length < 8) {
      return bad("Password must be at least 8 characters.");
    }

    const newCategory = f.categorySlug === "__new__" ? f.customCategory || "" : null;
    const newLocality = f.localitySlug === "__new__" ? f.customLocality || "" : null;
    if (newCategory !== null && (newCategory.length < 2 || !/\p{L}/u.test(newCategory))) return bad("Enter a valid category name.");
    if (newLocality !== null && (newLocality.length < 2 || !/\p{L}/u.test(newLocality))) return bad("Enter a valid locality name.");

    await connectDB();
    const categorySlug = newCategory ? catalogSlug(newCategory) : f.categorySlug || "other";
    const [district, existingCategory] = await Promise.all([getCurrentDistrict(), Category.findOne({ slug: categorySlug }).lean()]);
    if (!district) return bad("This district is not configured yet.");
    if ((!existingCategory && !newCategory && f.categorySlug) || existingCategory?.isActive === false) return bad("Choose an active category.");

    const media = await resolveMedia(f.mediaIds);
    const coords = parseLatLng(f.mapLocation);
    const [profile] = f.profilePhotoId ? await resolveMedia([f.profilePhotoId]) : [];
    if ((adminListing || f.profilePhotoId) && (!profile || profile.type !== "image")) return bad("Please add a profile photo or logo.");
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
    } else if (f.email && await User.exists({ email: f.email })) {
      return bad("An account with this email already exists. Sign in to add a business.", 409);
    }

    if (!user && f.email && !await consumeEmailOtp(f.email, "REGISTER", f.emailCode ?? "")) {
      return bad("Enter a valid signup code from your email.");
    }

    const category = existingCategory ?? await Category.findOneAndUpdate(
      { slug: categorySlug },
      { $setOnInsert: { name: newCategory || "Other", slug: categorySlug, isActive: true, sortOrder: 50 } },
      { upsert: true, new: true, runValidators: true },
    ).lean();
    if (!category?.isActive) return bad("Choose an active category.");
    if (!existingCategory) revalidateTag("public-categories");

    const localitySlug = newLocality ? catalogSlug(newLocality) : f.localitySlug;
    let loc = district.localities.find((locality) => locality.slug === localitySlug);
    if (newLocality && !loc) {
      const locality = { slug: localitySlug, name: newLocality, pincode: f.pincode };
      const result = await District.updateOne(
        { _id: district._id, "localities.slug": { $ne: localitySlug } },
        { $push: { localities: locality } },
        { runValidators: true },
      );
      if (result.modifiedCount) {
        loc = locality;
        revalidateTag("directory-districts");
      } else {
        const current = await District.findById(district._id).select("localities").lean();
        loc = current?.localities.find((item) => item.slug === localitySlug);
        if (!loc) return bad("Could not add this locality. Please try again.");
      }
    }

    if (!user) {
      user = await User.create({
        name: f.ownerName || f.businessName.slice(0, 80), email: f.email || randomUUID() + "@registration.invalid", phone: f.phone,
        passwordHash: await bcrypt.hash(f.password || randomUUID(), 12), role: "SELLER",
        emailVerified: f.email ? new Date() : undefined,
      });
    }

    const publicPhone = adminListing ? f.phone : user.phone;
    const duplicate = await checkDuplicateBusiness({ districtId: district._id, name: f.businessName, publicPhone });
    const slug = `${slugify(`${f.businessName}-${district.slug}`)}-${randomUUID().slice(0, 12)}`;

    const freePlan = adminListing ? null : await getFreePlan();
    const business = await Business.create({
      ownerId: user._id, districtId: district._id, categoryId: category._id,
      name: f.businessName, slug, description: f.description,
      ownerContact: f.ownerName || user.name || f.businessName, publicPhone,
      publicEmail: adminListing ? f.publicEmail || undefined : user.email.endsWith("@registration.invalid") ? undefined : user.email, websiteUrl: f.websiteUrl || undefined,
      localitySlug: loc?.slug, localityName: loc?.name,
      address: f.address, pincode: f.pincode, status: adminListing ? "APPROVED" : "PENDING_APPROVAL", duplicateFlag: duplicate,
      media, lat: coords?.lat, lng: coords?.lng,
      profilePhoto: profile ? { fileId: profile.fileId, url: profile.url } : undefined, socials, planId: freePlan?._id,
    });

    if (business.status === "APPROVED") refreshHomeListings();
    if (media.length || profile) await markAttached([...media.map((m) => m.fileId), ...(profile ? [profile.fileId] : [])], true);
    if (adminListing) {
      await AuditLog.create({ actorId: user._id, action: "LISTING_CREATED", target: String(business._id) });
    }
    return NextResponse.json({ id: String(business._id), status: business.status });
  } catch (err) {
    console.error("register failed", err);
    return bad("Registration failed. Please try again.", 500);
  }
}
