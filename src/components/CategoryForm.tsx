"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Plus } from "lucide-react";
import { useToast } from "./Toast";
import { ICON_NAMES } from "./CategoryIcon";

const ICONS = ICON_NAMES;

export default function CategoryForm() {
  const router = useRouter();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [f, setF] = useState({ name: "", nameHi: "", icon: "Wrench", sortOrder: "50" });
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setF({ ...f, [k]: e.target.value });
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const res = await fetch("/api/admin/categories", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(f) });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) { toast(data.error || "Could not add the category", "error"); return; }
    toast("Category added");
    setF({ ...f, name: "", nameHi: "" });
    router.refresh();
  };
  return (
    <form onSubmit={submit} className="card grid gap-4 p-5 sm:grid-cols-5">
      <div className="sm:col-span-2"><label className="label">Name (English)</label><input required className="input" value={f.name} onChange={set("name")} placeholder="Gyms & Fitness" /></div>
      <div className="sm:col-span-2"><label className="label">नाम (हिंदी)</label><input className="input" value={f.nameHi} onChange={set("nameHi")} placeholder="जिम व फ़िटनेस" /></div>
      <div><label className="label">Icon</label><select className="input" value={f.icon} onChange={set("icon")}>{ICONS.map((i) => <option key={i}>{i}</option>)}</select></div>
      <div><label className="label">Order</label><input type="number" min={0} className="input" value={f.sortOrder} onChange={set("sortOrder")} /></div>
      <button type="submit" disabled={busy} className="btn-primary sm:col-span-2 sm:self-end">{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}Add category</button>
    </form>
  );
}
