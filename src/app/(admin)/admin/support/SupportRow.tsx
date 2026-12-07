"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Mail, Phone, RotateCcw } from "lucide-react";
import { useToast } from "@/components/Toast";

export default function SupportRow(p: { id: string; name: string; email?: string; phone?: string; topic: string; message: string; status: string; date: string }) {
  const router = useRouter();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const done = p.status === "RESOLVED";
  const flip = async () => {
    setBusy(true);
    const res = await fetch("/api/admin/support", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: p.id, status: done ? "NEW" : "RESOLVED" }) });
    setBusy(false);
    if (!res.ok) toast("Could not update", "error"); else { toast(done ? "Reopened" : "Marked as resolved"); router.refresh(); }
  };
  return (
    <div className={`card p-5 transition ${done ? "opacity-60" : ""}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2"><b>{p.name}</b><span className="chip-brand">{p.topic}</span><span className={done ? "chip-ok" : "chip-warn"}>{done ? "Resolved" : "New"}</span></div>
        <time className="text-xs text-soft">{p.date}</time>
      </div>
      <p className="mt-3 whitespace-pre-line text-sm">{p.message}</p>
      <div className="mt-4 flex flex-wrap items-center gap-3 text-sm">
        {p.email && <a href={`mailto:${p.email}`} className="inline-flex items-center gap-1.5 text-primary hover:underline"><Mail className="h-4 w-4" />{p.email}</a>}
        {p.phone && <a href={`tel:${p.phone}`} className="inline-flex items-center gap-1.5 text-primary hover:underline"><Phone className="h-4 w-4" />{p.phone}</a>}
        <button onClick={flip} disabled={busy} className="btn-ghost ml-auto !rounded-lg !py-1.5 text-sm">{done ? <RotateCcw className="h-4 w-4" /> : <Check className="h-4 w-4 text-ok" />}{done ? "Reopen" : "Mark resolved"}</button>
      </div>
    </div>
  );
}
