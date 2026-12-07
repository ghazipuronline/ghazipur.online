"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import CategoryIcon, { categoryTone } from "./CategoryIcon";

export interface CatTile { slug: string; label: string; icon?: string | null; sub: string }

export default function CategoryGrid({ items }: { items: CatTile[] }) {
  return (
    <motion.div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-5" initial="hidden" whileInView="show" viewport={{ once: true, margin: "-40px" }} variants={{ show: { transition: { staggerChildren: 0.05 } } }}>
      {items.map((c) => {
        const tone = categoryTone(c.slug);
        return (
          <motion.div key={c.slug} variants={{ hidden: { opacity: 0, y: 22, scale: 0.95 }, show: { opacity: 1, y: 0, scale: 1, transition: { type: "spring", stiffness: 260, damping: 22 } } }} whileHover={{ y: -6 }} whileTap={{ scale: 0.96 }}>
            <Link href={`/search?category=${c.slug}`} className="gborder group flex h-full flex-col items-center rounded-2xl border border-line bg-surface px-3 py-5 text-center transition-shadow duration-300 hover:shadow-lift">
              <motion.span whileHover={{ rotate: -6, scale: 1.12 }} className="grid h-14 w-14 place-items-center rounded-2xl" style={{ background: `linear-gradient(145deg, rgb(${tone} / .22), rgb(${tone} / .08))`, color: `rgb(${tone})` }}>
                <CategoryIcon name={c.icon} className="h-7 w-7" />
              </motion.span>
              <span className="mt-3 text-[15px] font-semibold leading-tight text-ink">{c.label}</span>
              <span className="mt-1 text-xs text-soft">{c.sub}</span>
            </Link>
          </motion.div>
        );
      })}
    </motion.div>
  );
}
