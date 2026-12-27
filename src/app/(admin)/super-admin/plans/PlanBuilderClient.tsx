"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Plus } from "lucide-react";
import { useToast } from "@/components/Toast";

const TYPES = ["ONE_TIME", "MONTHLY", "YEARLY", "LIFETIME", "CUSTOM"];

export default function PlanBuilderClient() {
  const router = useRouter();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({ name: "", type: "ONE_TIME", price: "", durationDays: "365", listingLimit: "1", mediaLimit: "10", isFeatured: false });
  const f = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch("/api/admin/plans", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      const data = await res.json();
      if (!res.ok) toast(data.error || "Could not create the plan", "error");
      else { toast("Plan created"); setForm({ ...form, name: "" }); router.refresh(); }
    } finally { setBusy(false); }
  };

  return (
    <form onSubmit={submit} className="card grid gap-4 p-5 sm:grid-cols-3">
      <div><label className="label">Plan name</label><input required className="input" placeholder="Ghazipur Pro" value={form.name} onChange={f("name")} /></div>
      <div><label className="label">Type</label><select className="input" value={form.type} onChange={f("type")}>{TYPES.map((t) => <option key={t}>{t}</option>)}</select></div>
      <div><label className="label">Price (₹)</label><input type="number" min={1} step="0.01" required className="input" value={form.price} onChange={f("price")} /></div>
      <div><label className="label">Duration (days)</label><input type="number" min={1} disabled={form.type === "LIFETIME"} className="input disabled:opacity-50" value={form.durationDays} onChange={f("durationDays")} /></div>
      <div><label className="label">Listing limit</label><input type="number" min={1} className="input" value={form.listingLimit} onChange={f("listingLimit")} /></div>
      <div><label className="label">Photo limit</label><input type="number" min={0} className="input" value={form.mediaLimit} onChange={f("mediaLimit")} /></div>
      <label className="flex items-center gap-2 text-sm font-medium sm:col-span-2"><input type="checkbox" className="h-4 w-4 accent-[rgb(var(--saffron))]" checked={form.isFeatured} onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })} />Includes sponsored placement</label>
      <button type="submit" disabled={busy} className="btn-primary">{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}Create plan</button>
    </form>
  );
}
