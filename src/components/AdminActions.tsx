"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { BadgeCheck, Loader2, PauseCircle, PlayCircle, Star } from "lucide-react";
import { useToast } from "./Toast";
 
async function call(url: string, method: string, body: unknown) {
  const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  return { ok: res.ok, error: data.error as string | undefined };
}

export function ListingActions({ id, status, isVerified, isSponsored, isSuper }: { id: string; status: string; isVerified: boolean; isSponsored: boolean; isSuper: boolean }) {
  const router = useRouter();
  const toast = useToast();
  const [busy, setBusy] = useState("");
  if (!isSuper) return <span className="text-xs text-soft">View only</span>;
  const run = async (key: string, fn: () => Promise<{ ok: boolean; error?: string }>, okMsg: string) => {
    setBusy(key);
    try {
      const r = await fn();
      if (!r.ok) toast(r.error || "Action failed", "error"); else { toast(okMsg); router.refresh(); }
    } catch {
      toast("Could not update the listing. Try again.", "error");
    } finally {
      setBusy("");
    }
  };
  const btn = (key: string, on: boolean, title: string, Icon: typeof Star, onClick: () => void, tone = "text-primary bg-primary/10") => (
    <button key={key} type="button" title={title} aria-label={title} aria-pressed={on} disabled={!!busy} onClick={onClick}
      className={`grid h-9 w-9 place-items-center rounded-lg border transition active:scale-90 ${on ? `${tone} border-transparent` : "border-line text-soft hover:text-ink"}`}>
      {busy === key ? <Loader2 className="h-4 w-4 animate-spin" /> : <Icon className="h-4 w-4" />}
    </button>
  );
  const suspended = status === "SUSPENDED";
  return (
    <div className="flex gap-1.5">
      {btn("v", isVerified, isVerified ? "Remove verified badge" : "Mark verified", BadgeCheck, () => run("v", () => call("/api/admin/listings", "PATCH", { businessId: id, isVerified: !isVerified }), isVerified ? "Verified badge removed" : "Marked as verified"))}
      <button type="button" aria-pressed={isSponsored} disabled={!!busy}
        onClick={() => run("sponsor", () => call("/api/admin/listings", "PATCH", { businessId: id, sponsored: !isSponsored }), isSponsored ? "Manual sponsorship removed" : "Sponsorship enabled")}
        className={`inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-lg border px-2.5 text-xs font-semibold ${isSponsored ? "border-transparent bg-sun/20 text-warn" : "border-line text-soft hover:text-ink"}`}>
        {busy === "sponsor" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Star className="h-4 w-4" />}
        {isSponsored ? "Remove sponsor" : "Sponsor"}
      </button>
      {(status === "APPROVED" || suspended) && btn("s", suspended, suspended ? "Reinstate listing" : "Suspend listing", suspended ? PlayCircle : PauseCircle, () => run("s", () => call("/api/admin/approve", "POST", { businessId: id, action: suspended ? "APPROVED" : "SUSPENDED", reason: suspended ? "Reinstated by admin" : "Suspended by admin" }), suspended ? "Listing reinstated" : "Listing suspended"), "text-bad bg-bad/10")}
    </div>
  );
}

export function ActiveSwitch({ url, idKey, id, active, onMsg, offMsg }: { url: string; idKey: string; id: string; active: boolean; onMsg: string; offMsg: string }) {
  const router = useRouter();
  const toast = useToast();
  const [on, setOn] = useState(active);
  const flip = async () => {
    const next = !on;
    setOn(next);
    const r = await call(url, "PATCH", { [idKey]: id, isActive: next });
    if (!r.ok) { setOn(!next); toast(r.error || "Action failed", "error"); return; }
    toast(next ? onMsg : offMsg);
    router.refresh();
  };
  return (
    <button type="button" role="switch" aria-checked={on} onClick={flip} className={`relative h-6 w-11 rounded-full transition-colors ${on ? "bg-ok" : "bg-line"}`}>
      <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${on ? "left-[22px]" : "left-0.5"}`} />
      <span className="sr-only">{on ? "Active" : "Disabled"}</span>
    </button>
  );
}

export function PlanSelect({ id, current, plans }: { id: string; current: string; plans: { id: string; label: string }[] }) {
  const router = useRouter();
  const toast = useToast();
  const [val, setVal] = useState(current);
  const [busy, setBusy] = useState(false);
  const change = async (planId: string) => {
    if (!planId || planId === val) return;
    setBusy(true);
    const r = await call("/api/admin/listings", "PATCH", { businessId: id, planId });
    setBusy(false);
    if (!r.ok) { toast(r.error || "Could not set the plan", "error"); return; }
    setVal(planId); toast("Plan applied. The new period starts today."); router.refresh();
  };
  return (
    <select value={val} disabled={busy} onChange={(e) => change(e.target.value)} className="input !w-44 !py-1.5 !text-xs" aria-label="Plan">
      {!val && <option value="">No plan</option>}
      {plans.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
    </select>
  );
}
