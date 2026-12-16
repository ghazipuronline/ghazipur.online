"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { BadgeCheck } from "lucide-react";
import CountUp from "./CountUp";
import LangToggle from "./LangToggle";
import ThemeToggle from "./ThemeToggle";

const AVATARS = ["#f97316", "#8b5cf6", "#0ea5e9", "#10b981", "#ec4899"];

/** Glass card for the top-right of the hero. "static" shows the number set in Admin; "live" counts real visitors. */
export default function ActiveUsers({ mode, count, label, listings, listingsLabel }: { mode: string; count: number; label: string; listings: number; listingsLabel: string }) {
  const [live, setLive] = useState<number | null>(null);
  useEffect(() => {
    if (mode !== "live") return;
    let sid = "";
    try { sid = sessionStorage.getItem("gz-sid") || Math.random().toString(36).slice(2); sessionStorage.setItem("gz-sid", sid); } catch { sid = Math.random().toString(36).slice(2); }
    const ping = () => fetch("/api/presence", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ sid }) }).then((r) => r.json()).then((d) => setLive(Math.max(1, d.count))).catch(() => {});
    ping();
    const id = setInterval(ping, 40_000);
    return () => clearInterval(id);
  }, [mode]);
  const shown = mode === "live" ? live ?? 1 : count;
  return (
    <div className="hidden min-w-0 space-y-3 lg:block">
      <div className="flex items-center justify-center gap-2">
        <LangToggle />
        <ThemeToggle />
      </div>
      <motion.div initial={{ opacity: 0, y: -16, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ delay: 0.5, duration: 0.6 }} className="glass-hero pointer-events-auto rounded-2xl p-4 text-white shadow-lift">
        <div className="flex items-center gap-2 text-sm font-medium text-white/85">
          <span className="relative flex h-2.5 w-2.5"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" /><span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400" /></span>{label}
        </div>
        <p className="mt-1 font-display text-4xl font-extrabold leading-none"><CountUp value={shown} /></p>
        <div className="mt-3 flex items-center">
          <div className="flex -space-x-2">{AVATARS.map((c, i) => <span key={i} className="grid h-7 w-7 place-items-center rounded-full border-2 border-white/60 text-[10px] font-bold text-white" style={{ background: c }}>{"AKRSM"[i]}</span>)}</div>
          <span className="ml-2 text-xs text-white/70">+{Math.max(0, shown - 5).toLocaleString("en-IN")}</span>
        </div>
      </motion.div>
      <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7, duration: 0.6 }} className="glass-hero pointer-events-auto flex items-center gap-3 rounded-2xl p-3.5 text-white shadow-lift">
        <span className="grid h-10 w-10 place-items-center rounded-xl bg-white/15"><BadgeCheck className="h-5 w-5 text-sun" /></span>
        <span><b className="block font-display text-xl leading-none"><CountUp value={listings} /></b><span className="text-xs text-white/70">{listingsLabel}</span></span>
      </motion.div>
    </div>
  );
}
