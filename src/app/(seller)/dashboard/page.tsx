import Link from "next/link";
import { redirect } from "next/navigation";
import { CheckCircle2, Clock, Eye, ExternalLink, PhoneCall, Plus } from "lucide-react";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { getI18n } from "@/lib/i18n/server";
import { categoryName, districtName } from "@/lib/i18n/dict";
import { Business } from "@/models/Business";
import { User } from "@/models/User";
import "@/models/Category";
import "@/models/District";
import StatusChip from "@/components/StatusChip";
import CountUp from "@/components/CountUp";
import ManageMedia from "@/components/ManageMedia";
import { getSiteContent } from "@/lib/site-settings";
import { daysLeft, isExpired } from "@/lib/live";
import "@/models/Plan";
import { Crown } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function SellerDashboardPage({ searchParams }: { searchParams: Promise<{ welcome?: string }> }) {
  const session = await auth();
  if (!session?.user) redirect("/login?callbackUrl=/dashboard");
  const { locale, t } = await getI18n();
  const sp = await searchParams;

  await connectDB();
  const userId = (session.user as { id: string }).id;
  const site = await getSiteContent();
  const [businesses, profile] = await Promise.all([
    Business.find({ ownerId: userId }).populate("categoryId", "name nameHi slug").populate("districtId", "name nameHi slug").populate("planId", "name price").sort({ createdAt: -1 }).lean(),
    User.findById(userId).select("name email phone").lean(),
  ]);
  const sum = (k: "profileViews" | "callClicks") => businesses.reduce((s, b) => s + (b[k] || 0), 0);
  const cards = [
    { label: t("dash.live"), value: businesses.filter((b) => b.status === "APPROVED").length, Icon: CheckCircle2, tone: "text-ok bg-ok/[.12]" },
    { label: t("dash.review"), value: businesses.filter((b) => b.status === "PENDING_APPROVAL").length, Icon: Clock, tone: "text-warn bg-warn/[.12]" },
    { label: t("dash.views"), value: sum("profileViews"), Icon: Eye, tone: "text-brand bg-brand/10" },
    { label: t("dash.calls"), value: sum("callClicks"), Icon: PhoneCall, tone: "text-saffron bg-saffron/15" },
  ];

  return (
    <div className="wrap py-10">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-3xl font-extrabold text-brand sm:text-4xl">{t("dash.welcome", { name: profile?.name || session.user.name || "" })}</h1>
          <p className="mt-1 text-soft">{t("dash.sub")}</p>
        </div>
        <Link href="/register" className="btn-primary"><Plus className="h-4 w-4" />{t("dash.add")}</Link>
      </div>

      {sp.welcome && <div className="mt-6 flex items-center gap-3 rounded-2xl border border-ok/30 bg-ok/10 p-4 text-sm font-medium text-ok"><CheckCircle2 className="h-5 w-5" />{t("dash.submitted")}</div>}

      <section className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {cards.map(({ label, value, Icon, tone }) => (
          <div key={label} className="card p-5">
            <span className={`grid h-10 w-10 place-items-center rounded-xl ${tone}`}><Icon className="h-5 w-5" /></span>
            <p className="mt-4 font-display text-4xl font-extrabold text-ink"><CountUp value={value} /></p>
            <p className="text-sm text-soft">{label}</p>
          </div>
        ))}
      </section>

      <section className="card mt-6 grid gap-4 p-6 text-sm sm:grid-cols-3">
        <h2 className="font-display text-lg font-bold text-brand sm:col-span-3">{t("dash.profile")}</h2>
        {([[t("dash.name"), profile?.name], [t("dash.email"), profile?.email], [t("dash.phone"), profile?.phone]] as const).map(([l, v]) => (
          <div key={l}><p className="text-soft">{l}</p><p className="mt-0.5 break-all font-semibold">{v || "—"}</p></div>
        ))}
      </section>

      {businesses.length === 0 ? (
        <div className="card mt-6 flex flex-col items-center p-12 text-center">
          <span className="arch grid h-24 w-20 place-items-center bg-saffron/15 text-saffron"><Plus className="h-8 w-8" /></span>
          <p className="mt-4 text-soft">{t("dash.empty")}</p>
          <Link href="/register" className="btn-primary mt-5">{t("dash.createFirst")}</Link>
        </div>
      ) : (
        <div className="mt-6 space-y-5">
          {businesses.map((b) => {
            const cat = b.categoryId as unknown as { name: string; nameHi?: string; slug?: string } | null;
            const dist = b.districtId as unknown as { name: string; nameHi?: string; slug?: string } | null;
            const plan = b.planId as unknown as { name: string; price: number } | null;
            const expired = b.status === "APPROVED" && isExpired(b.planExpiresAt);
            const left = b.status === "APPROVED" ? daysLeft(b.planExpiresAt) : null;
            const renew = `https://wa.me/${site.contact.whatsapp}?text=${encodeURIComponent(`Hi, I want to upgrade or renew the plan for "${b.name}".`)}`;
            return (
              <article key={String(b._id)} className="card p-6">
                <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
                  <div className="min-w-0">
                    {b.profilePhoto?.url && /* eslint-disable-next-line @next/next/no-img-element */ <img src={b.profilePhoto.url} alt="" className="mb-3 h-14 w-14 rounded-full border border-line object-cover" />}
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-2xl font-bold">{b.name}</h2>
                      <StatusChip status={b.status} t={t} />
                      {expired && <span className="chip-bad">{t("plan.expired")}</span>}
                      {plan && <span className="chip-brand"><Crown className="h-3 w-3" />{plan.name}</span>}
                    </div>
                    {left !== null && !expired && <p className={`mt-1 text-xs font-medium ${left <= 7 ? "text-warn" : "text-soft"}`}>{t("plan.expiresIn", { n: left })}</p>}
                    {(expired || (left !== null && left <= 7) || plan?.price === 0) && <a href={renew} target="_blank" rel="noopener noreferrer" className="btn-primary mt-2 !rounded-lg !py-1.5 text-sm">{t("plan.upgrade")}</a>}
                    <p className="mt-1 text-sm text-soft">{districtName(locale, dist)} · {categoryName(locale, cat)} · {b.publicPhone}</p>
                    <div className="mt-3 flex flex-wrap items-center gap-3">
                      {(b.paymentRequired || (b.paymentRequired === undefined && b.status === "DRAFT")) && b.checkout?.status !== "VERIFIED" && b.checkout?.status !== "WAIVED" && (
                        <Link href={"/listing-payment/" + String(b._id)} className="btn-primary">{b.checkout?.status === "PENDING_VERIFICATION" ? "Payment status" : "Complete payment"}</Link>
                      )}
                      <ManageMedia key={String(b._id) + (sp.welcome === String(b._id) ? "-new" : "")} initiallyOpen={sp.welcome === String(b._id)} businessId={String(b._id)} initial={(b.media || []).map((m) => ({ fileId: m.fileId, url: m.url, type: m.type }))} profile={b.profilePhoto ? { fileId: b.profilePhoto.fileId, url: b.profilePhoto.url } : null} socials={b.socials} websiteUrl={b.websiteUrl} />
                      {b.status === "APPROVED" && <Link href={`/business/${b.slug}`} className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"><ExternalLink className="h-4 w-4" />{t("dash.viewPage")}</Link>}
                    </div>
                  </div>
                  <div className="flex gap-3 text-center">
                    <div className="rounded-xl bg-surface2 px-5 py-2.5"><p className="font-display text-2xl font-bold">{b.profileViews}</p><p className="text-xs text-soft">{t("dash.viewsLabel")}</p></div>
                    <div className="rounded-xl bg-ok/[.12] px-5 py-2.5"><p className="font-display text-2xl font-bold text-ok">{b.callClicks}</p><p className="text-xs text-ok">{t("dash.callsLabel")}</p></div>
                  </div>
                </div>
                {b.approvals?.length > 0 && (
                  <div className="mt-5 border-t border-line pt-4">
                    <p className="mb-2 text-sm font-semibold text-soft">{t("dash.history")}</p>
                    <ul className="space-y-1.5 text-sm">
                      {b.approvals.map((log, i) => (
                        <li key={i} className="flex flex-wrap items-center gap-2 rounded-lg bg-surface2/70 px-3 py-2">
                          <StatusChip status={log.action} t={t} />
                          <span className="text-ink/80">{log.reason || t("dash.noRemarks")}</span>
                          <span className="ml-auto text-xs text-soft">{new Date(log.createdAt).toLocaleDateString(locale === "hi" ? "hi-IN" : "en-IN")}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
