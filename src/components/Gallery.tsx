"use client";

import StoredPhoto from "@/components/StoredPhoto";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Play, X } from "lucide-react";
import { useI18n } from "./I18nProvider";

export interface GItem { url: string; type: "image" | "video" }

function Thumb({ item, className = "", onClick, children, label, selected, sizes = "(max-width: 767px) 100vw, 840px" }: { item: GItem; className?: string; onClick: () => void; children?: React.ReactNode; label?: string; selected?: boolean; sizes?: string }) {
  return (
    <button type="button" onClick={onClick} aria-label={label} aria-pressed={selected} className={`group relative overflow-hidden bg-surface2 ${className}`}>
      {item.type === "image" ? (
        <StoredPhoto src={item.url} alt="" sizes={sizes} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
      ) : (
        <>
          <video src={`${item.url}#t=0.5`} muted playsInline preload="metadata" className="h-full w-full object-cover" />
          <span className="absolute inset-0 grid place-items-center bg-black/25"><span className="grid h-12 w-12 place-items-center rounded-full bg-white/90 text-ink shadow-lg"><Play className="h-5 w-5 fill-current" /></span></span>
        </>
      )}
      {children}
    </button>
  );
}

export default function Gallery({ items, name, horizontal = false }: { items: GItem[]; name: string; horizontal?: boolean }) {
  const { t } = useI18n();
  const strip = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ left: false, right: false });

  useEffect(() => {
    const row = strip.current;
    if (!horizontal || !row) return;
    const update = () => {
      setEdges({ left: row.scrollLeft > 1, right: row.scrollLeft + row.clientWidth < row.scrollWidth - 1 });
    };
    const resize = new ResizeObserver(update);
    resize.observe(row);
    row.addEventListener("scroll", update, { passive: true });
    update();
    return () => {
      resize.disconnect();
      row.removeEventListener("scroll", update);
    };
  }, [horizontal, items.length]);

  const scrollStrip = (direction: number) => {
    const row = strip.current;
    const card = row?.firstElementChild;
    if (!row || !card) return;
    const gap = Number.parseFloat(getComputedStyle(row).columnGap) || 0;
    row.scrollBy({
      left: direction * (card.getBoundingClientRect().width + gap),
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });
  };

  const [activeIndex, setActiveIndex] = useState(0);
  const [open, setOpen] = useState<number | null>(null);
  const go = useCallback((d: number) => setOpen((i) => (i === null ? i : (i + d + items.length) % items.length)), [items.length]);

  useEffect(() => {
    if (open === null) return;
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(null); if (e.key === "ArrowRight") go(1); if (e.key === "ArrowLeft") go(-1); };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", key);
    return () => { window.removeEventListener("keydown", key); document.body.style.overflow = ""; };
  }, [open, go]);

  if (!items.length) return null;
  const selectedIndex = Math.min(activeIndex, items.length - 1);

  return (
    <>
      {horizontal ? (
        <div>
          <div ref={strip} className="flex min-w-0 snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain pb-2">
            {items.map((item, index) => (
              <Thumb key={item.url} item={item} onClick={() => setOpen(index)} label={`${name} ${index + 1} / ${items.length}`}
                sizes="(max-width: 639px) 76vw, 320px" className="aspect-[4/3] w-[76%] max-w-80 shrink-0 snap-start rounded-xl sm:w-[42%] lg:w-[29%]" />
            ))}
          </div>
          {(edges.left || edges.right) && (
            <div className="mt-1 flex justify-end gap-2">
              <button type="button" onClick={() => scrollStrip(-1)} disabled={!edges.left} aria-label={t("common.prev")} className="grid h-10 w-10 place-items-center rounded-full border border-line text-primary hover:bg-surface2 disabled:opacity-40"><ChevronLeft className="h-5 w-5" aria-hidden="true" /></button>
              <button type="button" onClick={() => scrollStrip(1)} disabled={!edges.right} aria-label={t("common.next")} className="grid h-10 w-10 place-items-center rounded-full border border-line text-primary hover:bg-surface2 disabled:opacity-40"><ChevronRight className="h-5 w-5" aria-hidden="true" /></button>
            </div>
          )}
        </div>
      ) : (
        <div className="min-w-0 space-y-3">
          <Thumb item={items[selectedIndex]} onClick={() => setOpen(selectedIndex)}
            label={`${name} ${selectedIndex + 1} / ${items.length}`}
            className="block aspect-[4/3] w-full rounded-2xl sm:aspect-video" />
          {items.length > 1 && (
            <div className="flex gap-2 overflow-x-auto p-1">
              {items.map((item, index) => (
                <Thumb key={`${item.url}-${index}`} item={item} onClick={() => setActiveIndex(index)}
                  label={`${name} ${index + 1} / ${items.length}`}
                  selected={index === selectedIndex} sizes="112px"
                  className={`aspect-[4/3] w-20 shrink-0 rounded-xl border-2 sm:w-28 ${index === selectedIndex ? "border-primary" : "border-transparent"}`} />
              ))}
            </div>
          )}
        </div>
      )}
      <p className="mt-2 text-xs text-soft">{t("biz.media", { n: items.length })}</p>

      <AnimatePresence>
        {open !== null && (
          <motion.div className="fixed inset-0 z-[100] flex flex-col bg-black/95" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} role="dialog" aria-label={name}>
            <div className="flex items-center justify-between p-4 text-white"><p className="truncate font-semibold">{name} <span className="ml-2 text-sm font-normal text-white/60">{open + 1} / {items.length}</span></p><button onClick={() => setOpen(null)} aria-label="Close" className="grid h-10 w-10 place-items-center rounded-full bg-white/10 hover:bg-white/20"><X className="h-5 w-5" /></button></div>
            <div className="relative flex-1 select-none">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div key={open} className="absolute inset-0 flex items-center justify-center p-2 sm:p-8" initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} transition={{ duration: 0.22 }} drag="x" dragConstraints={{ left: 0, right: 0 }} dragElastic={0.4} onDragEnd={(_, i) => { if (i.offset.x < -80) go(1); else if (i.offset.x > 80) go(-1); }}>
                  {items[open].type === "image" ? (
                    <StoredPhoto src={items[open].url} alt="" sizes="100vw" className="max-h-full max-w-full rounded-lg object-contain" draggable={false} />
                  ) : (
                    <video src={items[open].url} controls autoPlay playsInline className="max-h-full max-w-full rounded-lg" />
                  )}
                </motion.div>
              </AnimatePresence>
              {items.length > 1 && (<>
                <button onClick={() => go(-1)} aria-label="Previous" className="absolute left-2 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white hover:bg-white/25"><ChevronLeft className="h-6 w-6" /></button>
                <button onClick={() => go(1)} aria-label="Next" className="absolute right-2 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white hover:bg-white/25"><ChevronRight className="h-6 w-6" /></button>
              </>)}
            </div>
            <div className="flex gap-2 overflow-x-auto p-3">
              {items.map((it, i) => (
                <button key={i} onClick={() => setOpen(i)} className={`relative h-14 w-20 shrink-0 overflow-hidden rounded-lg border-2 ${i === open ? "border-saffron" : "border-transparent opacity-60 hover:opacity-100"}`}>
                  {it.type === "image" ? <StoredPhoto src={it.url} alt="" sizes="80px" className="h-full w-full object-cover" /> : <span className="grid h-full w-full place-items-center bg-white/10 text-white"><Play className="h-4 w-4" /></span>}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
