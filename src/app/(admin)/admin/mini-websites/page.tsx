import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { ExternalLink, Globe } from "lucide-react";
import { requireSuperAdmin } from "@/lib/admin-guard";
import { connectDB } from "@/lib/mongodb";
import { isExpired } from "@/lib/live";
import { Business } from "@/models/Business";
import { MiniSite } from "@/models/MiniSite";
import { setMiniSitePublished } from "./actions";
import { listingDetails, miniSiteBusinessFields } from "@/lib/mini-site";
import MiniSiteEditor from "./MiniSiteEditor";

const messages: Record<string, string> = {
  published: "Mini website published.",
  draft: "Draft saved.",
  updated: "Website details saved.",
  "no-contact": "Add a contact detail before publishing this website.",
  unpublished: "Mini website unpublished.",
  duplicate: "This website address is already in use. Choose a different name.",
  invalid: "Choose a business and enter a website name with letters or numbers.",
  missing: "The business or mini website could not be found.",
  "not-live": "Approve the business listing and make sure it is active before publishing its mini website.",
};

export default async function MiniWebsitesPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  if (!await requireSuperAdmin()) redirect("/admin");
  await connectDB();
  const [businesses, sites, params, requestHeaders] = await Promise.all([
    Business.find({}).select(miniSiteBusinessFields).sort({ name: 1 }).lean(),
    MiniSite.find({}).sort({ createdAt: -1 }).lean(),
    searchParams,
    headers(),
  ]);
  const host = requestHeaders.get("host") || "";
  const byId = new Map(businesses.map((business) => [String(business._id), business]));
  const status = params.status;
  const feedback = status && Object.hasOwn(messages, status) ? messages[status] : null;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-8">
      <h1 className="flex items-center gap-3 text-3xl font-extrabold"><Globe className="h-7 w-7 text-primary" aria-hidden="true" />Mini Website Creator</h1>
      {feedback && <p role="status" className="mt-4 rounded-xl border border-line bg-surface p-3 text-sm">{feedback}</p>}

      <details className="mt-6" open={!sites.length}>
        <summary className="btn-primary w-fit cursor-pointer">Create mini website</summary>
        <MiniSiteEditor listings={businesses.map((business) => ({ id: String(business._id), name: business.name, locality: business.localityName, details: listingDetails(business) }))} />
      </details>

      <section className="mt-8">
        <h2 className="text-xl font-bold">Created websites</h2>
        {!sites.length ? <p className="card mt-3 p-5 text-sm text-soft">No mini websites yet.</p> : (
          <ul className="card mt-3 divide-y divide-line">
            {sites.map((site) => {
              const business = byId.get(String(site.businessId));
              const live = !site.businessId || (business?.status === "APPROVED" && !isExpired(business.planExpiresAt));
              const href = `/site/${encodeURIComponent(site._id)}`;
              return (
                <li key={site._id} className="flex flex-wrap items-center justify-between gap-3 p-4">
                  <div className="min-w-0">
                    <h3 className="break-words font-semibold">{site.name}</h3>
                    <p className="text-xs text-soft">{business?.name || (site.businessId ? "Business unavailable" : "Standalone website")} · {site.published ? live ? "Published" : "Unavailable" : "Draft"}</p>
                    {site.published && live
                      ? <Link href={href} target="_blank" rel="noopener noreferrer" className="mt-1 inline-flex items-center gap-1 break-all text-sm font-semibold text-primary hover:underline">{host}/site/{site._id}<ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" /></Link>
                      : <p className="mt-1 break-all text-sm text-soft">{host}/site/{site._id}</p>}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                  <Link href={`/admin/mini-websites/${encodeURIComponent(site._id)}`} className="btn-ghost">Edit details</Link>
                  <form action={setMiniSitePublished}>
                    <input type="hidden" name="slug" value={site._id} />
                    <button type="submit" name="intent" value={site.published ? "unpublish" : "publish"} disabled={!site.published && !live} className="btn-ghost">
                      {site.published ? "Unpublish" : "Publish"}
                    </button>
                  </form>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
