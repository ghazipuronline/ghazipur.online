"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ChevronRight } from "lucide-react";

export interface PromoView { image: string; title: string; sub: string; href: string; from: string; to: string }

export default function PromoCards({ items }: { items: PromoView[] }) {
  return (
    <div className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 sm:pb-0">
      {items.map((p, i) => (
        <motion.div key={i} className="min-w-[170px] shrink-0 snap-start sm:min-w-0" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 + i * 0.08, duration: 0.6 }} whileHover={{ y: -5 }} whileTap={{ scale: 0.97 }}>
          <Link href={p.href} className="group relative block h-[200px] overflow-hidden rounded-3xl p-4 text-white shadow-lift sm:h-full sm:min-h-[140px]" style={{ backgroundImage: `linear-gradient(145deg, ${p.from}, ${p.to})` }}>
            <h3 className="relative z-10 max-w-[70%] font-display text-lg font-extrabold uppercase leading-tight sm:text-xl">{p.title}</h3>
            <p className="relative z-10 mt-1 max-w-[60%] text-sm text-white/85">{p.sub}</p>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={p.image} alt="" loading="lazy" className="absolute bottom-0 right-0 h-[88%] w-auto max-w-[62%] object-contain object-bottom transition-transform duration-500 group-hover:scale-105" />
            <span className="absolute bottom-3 left-3 z-10 grid h-8 w-8 place-items-center rounded-lg bg-white/20 backdrop-blur transition group-hover:bg-white group-hover:text-ink"><ChevronRight className="h-4 w-4" /></span>
          </Link>
        </motion.div>
      ))}
    </div>
  );
}
