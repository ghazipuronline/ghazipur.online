"use client";

import { motion } from "framer-motion";

export function BarChart({ data, height = 180 }: { data: { label: string; value: number }[]; height?: number }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <div>
      <div className="flex items-end gap-1.5 sm:gap-2" style={{ height }}>
        {data.map((d, i) => (
          <div key={i} className="group relative flex h-full flex-1 flex-col justify-end">
            <span className="pointer-events-none absolute -top-6 left-1/2 -translate-x-1/2 rounded-md bg-ink px-1.5 py-0.5 text-[10px] font-bold text-bg opacity-0 transition group-hover:opacity-100">{d.value}</span>
            <motion.div initial={{ height: 0 }} whileInView={{ height: `${Math.max(4, (d.value / max) * 100)}%` }} viewport={{ once: true }} transition={{ duration: 0.8, delay: i * 0.04, ease: [0.22, 0.8, 0.24, 1] }}
              className="w-full rounded-t-lg" style={{ background: d.value ? "linear-gradient(180deg, rgb(var(--primary)), rgb(var(--hero-c) / .85))" : "rgb(var(--line))" }} />
          </div>
        ))}
      </div>
      <div className="mt-2 flex gap-1.5 sm:gap-2">{data.map((d, i) => <span key={i} className="flex-1 text-center text-[10px] text-soft">{i % 2 === 0 ? d.label : ""}</span>)}</div>
    </div>
  );
}

export function Donut({ parts, total, label }: { parts: { label: string; value: number; color: string }[]; total: number; label: string }) {
  const R = 52, C = 2 * Math.PI * R;
  let acc = 0;
  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row">
      <div className="relative h-40 w-40 shrink-0">
        <svg viewBox="0 0 140 140" className="-rotate-90">
          <circle cx="70" cy="70" r={R} fill="none" stroke="rgb(var(--line))" strokeWidth="16" />
          {total > 0 && parts.filter((p) => p.value > 0).map((p, i) => {
            const len = (p.value / total) * C;
            const el = (
              <motion.circle key={i} cx="70" cy="70" r={R} fill="none" stroke={p.color} strokeWidth="16" strokeLinecap="butt"
                strokeDasharray={`${len} ${C}`} strokeDashoffset={-acc} initial={{ opacity: 0, strokeDasharray: `0 ${C}` }} whileInView={{ opacity: 1, strokeDasharray: `${Math.max(0, len - 2)} ${C}` }} viewport={{ once: true }} transition={{ duration: 0.9, delay: i * 0.12 }} />
            );
            acc += len;
            return el;
          })}
        </svg>
        <div className="absolute inset-0 grid place-items-center text-center"><div><p className="font-display text-3xl font-extrabold leading-none">{total}</p><p className="text-[11px] text-soft">{label}</p></div></div>
      </div>
      <ul className="w-full space-y-2 text-sm">
        {parts.map((p) => <li key={p.label} className="flex items-center justify-between gap-3"><span className="flex items-center gap-2"><i className="h-2.5 w-2.5 rounded-full" style={{ background: p.color }} />{p.label}</span><b>{p.value}</b></li>)}
      </ul>
    </div>
  );
}

export function HBars({ rows, unit = "" }: { rows: { label: string; value: number; color?: string }[]; unit?: string }) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <ul className="space-y-3.5">
      {rows.map((r, i) => (
        <li key={r.label}>
          <div className="mb-1 flex justify-between text-sm"><span className="truncate pr-3 font-medium">{r.label}</span><b>{r.value.toLocaleString("en-IN")}{unit}</b></div>
          <div className="h-2.5 overflow-hidden rounded-full bg-surface2">
            <motion.div className="h-full rounded-full" style={{ background: r.color || "linear-gradient(90deg, rgb(var(--primary)), rgb(var(--hero-c)))" }} initial={{ width: 0 }} whileInView={{ width: `${(r.value / max) * 100}%` }} viewport={{ once: true }} transition={{ duration: 0.9, delay: i * 0.07, ease: [0.22, 0.8, 0.24, 1] }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

export function Stagger({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <motion.div className={className} initial="hidden" animate="show" variants={{ show: { transition: { staggerChildren: 0.06 } } }}>{children}</motion.div>;
}
export function Item({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <motion.div className={className} variants={{ hidden: { opacity: 0, y: 18 }, show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 260, damping: 24 } } }} whileHover={{ y: -3 }}>{children}</motion.div>;
}
