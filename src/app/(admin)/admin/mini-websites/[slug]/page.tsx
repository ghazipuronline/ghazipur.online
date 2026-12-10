import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { requireSuperAdmin } from "@/lib/admin-guard";
import { connectDB } from "@/lib/mongodb";
import { listingDetails } from "@/lib/mini-site";
import { Business } from "@/models/Business";
import { MiniSite } from "@/models/MiniSite";
import MiniSiteEditor from "../MiniSiteEditor";

export default async function EditMiniSitePage({ params }: { params: Promise<{ slug: string }> }) {
  if (!await requireSuperAdmin()) redirect("/admin");
  await connectDB();
  const { slug } = await params;
  const site = await MiniSite.findById(slug).lean();
  if (!site) notFound();
  const business = site.businessId && (!site.details || !site.details.socials) ? await Business.findById(site.businessId).lean() : null;
  const details = site.details
    ? { ...site.details, socials: site.details.socials ?? business?.socials }
    : business ? listingDetails(business) : {};

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-8">
      <Link href="/admin/mini-websites" className="text-sm font-semibold text-primary">Back to created websites</Link>
      <h1 className="mt-3 text-3xl font-extrabold">Edit website details</h1>
      <p className="mt-1 break-all text-sm text-soft">/site/{site._id}</p>
      <MiniSiteEditor site={{ slug: site._id, name: site.name, published: site.published, details }} />
    </div>
  );
}
