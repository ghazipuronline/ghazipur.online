"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/Toast";

export default function PlanToggle({ planId, active }: { planId: string; active: boolean }) {
  const router = useRouter();
  const toast = useToast();
  const [on, setOn] = useState(active);
  const flip = async () => {
    const next = !on;
    setOn(next);
    const res = await fetch("/api/admin/plans", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ planId, isActive: next }) });
    if (!res.ok) { setOn(!next); toast("Could not update the plan", "error"); return; }
    toast(next ? "Plan is now visible on the site" : "Plan hidden from the site");
    router.refresh();
  };
  return (
    <button type="button" role="switch" aria-checked={on} onClick={flip} className={`relative h-6 w-11 rounded-full transition-colors ${on ? "bg-ok" : "bg-line"}`}>
      <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${on ? "left-[22px]" : "left-0.5"}`} />
      <span className="sr-only">{on ? "Visible" : "Hidden"}</span>
    </button>
  );
}
