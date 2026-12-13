"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

export default function Faq({ items }: { items: { q: string; a: string }[] }) {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <div className="mt-4 divide-y divide-line">
      {items.map((it, i) => (
        <div key={i}>
          <button type="button" onClick={() => setOpen(open === i ? null : i)} aria-expanded={open === i} className="flex w-full items-center justify-between gap-4 py-4 text-left font-semibold transition hover:text-primary">
            {it.q}
            <span className={`shrink-0 text-soft transition-transform duration-[250ms] motion-reduce:transition-none ${open === i ? "rotate-180" : ""}`}><ChevronDown className="h-5 w-5" aria-hidden="true" /></span>
          </button>
          <div aria-hidden={open !== i} className={`grid transition-[grid-template-rows,opacity] duration-[250ms] motion-reduce:transition-none ${open === i ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
            <div className="overflow-hidden">
              <p className="pb-4 text-soft">{it.a}</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
