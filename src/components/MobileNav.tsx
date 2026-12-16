"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Grid2x2, Home, Info, Plus, Search, UserRound, X } from "lucide-react";
import { useI18n } from "./I18nProvider";
import CategoryIcon, { categoryTone } from "./CategoryIcon";

export interface NavCategory { slug: string; label: string; icon?: string | null }

export default function MobileNav({ categories, signedIn, dashHref }: { categories: NavCategory[]; signedIn: boolean; dashHref: string }) {
  const { t } = useI18n();
  const path = usePathname();
  const [sheet, setSheet] = useState(false);
  const [query, setQuery] = useState("");
  const closeSheet = () => { setSheet(false); setQuery(""); };

  useEffect(() => {
    if (!sheet) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") closeSheet();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [sheet]);

  if (path.startsWith("/admin") || path.startsWith("/super-admin")) return null;

  const words = query.trim().toLowerCase().split(/\s+/);
  const visibleCategories = categories.filter((category) => {
    const name = `${category.label} ${category.slug}`.toLowerCase();
    return words.every((word) => name.includes(word));
  });
  const profileHref = signedIn ? dashHref : "/login";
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
      <Link key={key} href={href} className={cls} onClick={closeSheet}><motion.span whileTap={{ scale: 0.85 }} className="flex flex-col items-center gap-1">{inner}</motion.span></Link>
    ) : (
      <button key={key} type="button" className={cls} aria-expanded={sheet} aria-controls={sheet ? "mobile-categories" : undefined} onClick={onClick}><motion.span whileTap={{ scale: 0.85 }} className="flex flex-col items-center gap-1">{inner}</motion.span></button>
    );
  };

  return (
    <>
      <AnimatePresence>
        {sheet && (
          <motion.div key="sheet" className="fixed inset-0 z-[60] md:hidden" initial={{ opacity: 1 }} exit={{ opacity: 1 }}>
            <motion.button aria-label={t("nav.close")} className="absolute inset-0 bg-black/55 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={closeSheet} />
            <motion.section
              id="mobile-categories"
              aria-labelledby="mobile-categories-title"
              className="absolute inset-x-0 bottom-[calc(3.5rem+max(env(safe-area-inset-bottom,0px),6px))] mx-auto flex max-h-[min(36rem,calc(100dvh-7rem-env(safe-area-inset-bottom,0px)))] max-w-lg flex-col overflow-hidden rounded-t-3xl border border-line bg-surface shadow-2xl"
              initial={{ y: 24, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 24, opacity: 0 }}
              transition={{ duration: 0.18 }}
            >
              <div className="shrink-0 border-b border-line px-4 pb-3 pt-4">
                <div className="mb-3 flex items-center justify-between gap-3">
                  <h2 id="mobile-categories-title" className="font-display text-xl font-extrabold">{t("sheet.title")}</h2>
                  <button type="button" onClick={closeSheet} aria-label={t("nav.close")} className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-surface2"><X className="h-5 w-5" aria-hidden="true" /></button>
                </div>
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-soft" aria-hidden="true" />
                  <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} aria-label={t("cats.search")} placeholder={t("cats.search")} className="input !pl-9 !text-base" />
                </div>
              </div>
              <div className="min-h-0 overflow-y-auto overscroll-contain p-4">
                {visibleCategories.length ? (
                  <ul className="grid grid-cols-2 gap-2">
                    {visibleCategories.map((category) => {
                      const tone = categoryTone(category.slug);
                      return (
                        <li key={category.slug}>
                          <Link href={`/search?category=${encodeURIComponent(category.slug)}`} onClick={closeSheet} className="flex h-full min-h-14 items-center gap-2 rounded-xl border border-line bg-surface2/60 p-2 active:border-primary">
                            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg" style={{ background: `rgb(${tone} / .16)`, color: `rgb(${tone})` }}><CategoryIcon name={category.icon} className="h-5 w-5" /></span>
                            <span className="min-w-0 break-words text-xs font-semibold leading-tight">{category.label}</span>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                ) : <p role="status" className="py-5 text-center text-sm text-soft">{t("cats.noMatches")}</p>}
              </div>
            </motion.section>
          </motion.div>
        )}
      </AnimatePresence>

      <nav className="nav-glass safe-b fixed inset-x-0 bottom-0 z-[70] border-t md:hidden" aria-label="Primary">
        <div className="mx-auto flex max-w-md items-end px-2">
          {item("home", "/", t("nav.home"), Home)}
          {item("about", "/about", t("link.about"), Info)}
          {!signedIn && (
            <Link href="/login" onClick={closeSheet} aria-label={t("nav.add")} className="relative -mt-6 flex flex-1 justify-center pb-1">
              <motion.span whileTap={{ scale: 0.88, rotate: 90 }} whileHover={{ scale: 1.05 }} className="grid h-14 w-14 place-items-center rounded-2xl text-onsaffron shadow-[0_12px_28px_-8px_rgb(var(--saffron)/.8)]" style={{ backgroundImage: "linear-gradient(135deg, rgb(var(--saffron)), rgb(var(--sun)))" }}><Plus className="h-7 w-7" strokeWidth={2.8} /></motion.span>
            </Link>
          )}
          {item("cat", null, t("nav.categories"), Grid2x2, sheet ? closeSheet : () => setSheet(true))}
          {item("profile", profileHref, signedIn ? t("nav.profile") : t("nav.signIn"), UserRound)}
        </div>
      </nav>
    </>
  );
}
