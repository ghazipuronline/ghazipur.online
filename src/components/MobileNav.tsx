"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Grid2x2, Home, Plus, Search, UserRound, X } from "lucide-react";
import { useI18n } from "./I18nProvider";
import CategoryIcon, { categoryTone } from "./CategoryIcon";

export interface NavCategory { slug: string; label: string; icon?: string | null }

export default function MobileNav({ categories, signedIn, dashHref }: { categories: NavCategory[]; signedIn: boolean; dashHref: string }) {
  const { t } = useI18n();
  const path = usePathname();
  const [sheet, setSheet] = useState(false);
  if (path.startsWith("/admin") || path.startsWith("/super-admin")) return null;

  const profileHref = signedIn ? dashHref : "/login";
  const addHref = signedIn ? "/register" : "/login?intent=sell";
  const isOn = (href: string) => (href === "/" ? path === "/" : path.startsWith(href.split("?")[0]));

  const item = (key: string, href: string | null, label: string, Icon: typeof Home, onClick?: () => void) => {
    const on = key === "cat" ? sheet : !sheet && !!href && isOn(href);
    const inner = (
      <>
        {on && <motion.span layoutId="mnav-pill" className="absolute inset-x-1 inset-y-1 -z-10 rounded-2xl bg-saffron/15" transition={{ type: "spring", stiffness: 420, damping: 32 }} />}
        <motion.span animate={{ scale: on ? 1.12 : 1, y: on ? -1 : 0 }} transition={{ type: "spring", stiffness: 400, damping: 20 }}><Icon className={`h-[23px] w-[23px] ${on ? "text-warn" : "text-soft"}`} strokeWidth={on ? 2.5 : 2} fill={on && key === "home" ? "currentColor" : "none"} /></motion.span>
        <span className={`text-[10px] font-semibold leading-none ${on ? "text-warn" : "text-soft"}`}>{label}</span>
      </>
    );
    const cls = "relative flex flex-1 flex-col items-center justify-center gap-1 py-2";
    return href ? (
      <Link key={key} href={href} className={cls} onClick={() => setSheet(false)}><motion.span whileTap={{ scale: 0.85 }} className="flex flex-col items-center gap-1">{inner}</motion.span></Link>
    ) : (
      <button key={key} type="button" className={cls} onClick={onClick}><motion.span whileTap={{ scale: 0.85 }} className="flex flex-col items-center gap-1">{inner}</motion.span></button>
    );
  };

  return (
    <>
      <AnimatePresence>
        {sheet && (
          <motion.div key="sheet" className="fixed inset-0 z-[60] md:hidden" initial={{ opacity: 1 }} exit={{ opacity: 1 }}>
            <motion.button aria-label={t("nav.close")} className="absolute inset-0 bg-black/55 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSheet(false)} />
            <motion.div className="absolute inset-x-0 bottom-0 max-h-[82vh] overflow-y-auto rounded-t-[2rem] bg-surface p-5 pb-28 shadow-2xl" initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={{ type: "spring", stiffness: 320, damping: 34 }} drag="y" dragConstraints={{ top: 0, bottom: 0 }} dragElastic={{ top: 0, bottom: 0.6 }} onDragEnd={(_, i) => i.offset.y > 90 && setSheet(false)}>
              <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-line" />
              <div className="mb-4 flex items-center justify-between"><h2 className="font-display text-xl font-extrabold">{t("sheet.title")}</h2><button onClick={() => setSheet(false)} aria-label={t("nav.close")} className="grid h-9 w-9 place-items-center rounded-full bg-surface2"><X className="h-4 w-4" /></button></div>
              <motion.div className="grid grid-cols-3 gap-3" initial="hidden" animate="show" variants={{ show: { transition: { staggerChildren: 0.035, delayChildren: 0.1 } } }}>
                {categories.map((c) => {
                  const tone = categoryTone(c.slug);
                  return (
                    <motion.div key={c.slug} variants={{ hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0 } }}>
                      <Link href={`/search?category=${c.slug}`} onClick={() => setSheet(false)} className="flex h-full flex-col items-center gap-2 rounded-2xl bg-surface2/70 px-2 py-4 text-center active:scale-95">
                        <span className="grid h-12 w-12 place-items-center rounded-2xl" style={{ background: `rgb(${tone} / .16)`, color: `rgb(${tone})` }}><CategoryIcon name={c.icon} className="h-6 w-6" /></span>
                        <span className="text-xs font-semibold leading-tight">{c.label}</span>
                      </Link>
                    </motion.div>
                  );
                })}
              </motion.div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <nav className="nav-glass safe-b fixed inset-x-0 bottom-0 z-[70] border-t md:hidden" aria-label="Primary">
        <div className="mx-auto flex max-w-md items-end px-2">
          {item("home", "/", t("nav.home"), Home)}
          {item("search", "/search", t("nav.browse"), Search)}
          <Link href={addHref} onClick={() => setSheet(false)} aria-label={t("nav.add")} className="relative -mt-6 flex flex-1 justify-center pb-1">
            <motion.span whileTap={{ scale: 0.88, rotate: 90 }} whileHover={{ scale: 1.05 }} className="grid h-14 w-14 place-items-center rounded-2xl text-onsaffron shadow-[0_12px_28px_-8px_rgb(var(--saffron)/.8)]" style={{ backgroundImage: "linear-gradient(135deg, rgb(var(--saffron)), rgb(var(--sun)))" }}><Plus className="h-7 w-7" strokeWidth={2.8} /></motion.span>
          </Link>
          {item("cat", null, t("nav.categories"), Grid2x2, () => setSheet((v) => !v))}
          {item("profile", profileHref, signedIn ? t("nav.profile") : t("nav.signIn"), UserRound)}
        </div>
      </nav>
    </>
  );
}
