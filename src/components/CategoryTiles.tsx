"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { LayoutGrid } from "lucide-react";
import CategoryIcon, { categoryTone } from "./CategoryIcon";

export interface Tile { slug: string; label: string; icon?: string | null }

/** Justdial-style square icon tiles. */
export default function CategoryTiles({ items, moreLabel, mobileLimit }: { items: Tile[]; moreLabel: string; mobileLimit?: number }) {
  const tile = "group flex flex-col items-center gap-2.5 text-center";
  const box = "grid h-[76px] w-[76px] place-items-center rounded-[1.4rem] border border-line bg-surface shadow-sm transition duration-300 group-hover:-translate-y-1.5 group-hover:shadow-lift sm:h-[92px] sm:w-[92px]";
  return (
    <motion.div className="grid grid-cols-3 gap-x-3 gap-y-6 sm:grid-cols-4 md:grid-cols-5" initial="hidden" whileInView="show" viewport={{ once: true, margin: "-40px" }} variants={{ show: { transition: { staggerChildren: 0.04 } } }}>
      {items.map((c, index) => {
        const tone = categoryTone(c.slug);
        return (
          <motion.div key={c.slug} className={mobileLimit !== undefined && index >= mobileLimit ? "hidden md:block" : undefined} variants={{ hidden: { opacity: 0, y: 18, scale: 0.9 }, show: { opacity: 1, y: 0, scale: 1 } }}>
            <Link href={`/search?category=${c.slug}`} className={tile}>
              <span className={box} style={{ backgroundImage: `linear-gradient(150deg, rgb(${tone} / .16), rgb(${tone} / .04))` }}>
                <motion.span whileHover={{ rotate: -8, scale: 1.12 }} style={{ color: `rgb(${tone})` }}><CategoryIcon name={c.icon} className="h-8 w-8 sm:h-10 sm:w-10" /></motion.span>
              </span>
              <span className="line-clamp-2 text-[13px] font-medium leading-tight text-ink sm:text-sm">{c.label}</span>
            </Link>
          </motion.div>
        );
      })}
      <motion.div variants={{ hidden: { opacity: 0, y: 18, scale: 0.9 }, show: { opacity: 1, y: 0, scale: 1 } }}>
        <Link href="/categories" className={tile}>
          <span className={`${box} !border-primary/30 text-primary`} style={{ backgroundImage: "linear-gradient(150deg, rgb(var(--primary) / .15), rgb(var(--hero-c) / .08))" }}><LayoutGrid className="h-8 w-8 sm:h-10 sm:w-10" /></span>
          <span className="text-[13px] font-semibold text-primary sm:text-sm">{moreLabel}</span>
        </Link>
      </motion.div>
    </motion.div>
  );
}
