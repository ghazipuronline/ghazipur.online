"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Play, X } from "lucide-react";
import { useI18n } from "./I18nProvider";

export interface GItem { url: string; type: "image" | "video" }

function Thumb({ item, className = "", onClick, children }: { item: GItem; className?: string; onClick: () => void; children?: React.ReactNode }) {
  return (
    <button type="button" onClick={onClick} className={`group relative overflow-hidden bg-surface2 ${className}`}>
      {item.type === "image" ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={item.url} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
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

export default function Gallery({ items, name }: { items: GItem[]; name: string }) {
  const { t } = useI18n();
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
  const side = items.slice(1, 3);
  const extra = items.length - 3;

  return (
    <>
      <div className={`grid gap-2 overflow-hidden rounded-2xl ${items.length > 1 ? "md:grid-cols-[2fr_1fr]" : ""}`}>
        <Thumb item={items[0]} onClick={() => setOpen(0)} className={`${items.length > 1 ? "aspect-[4/3] md:aspect-auto md:min-h-[360px]" : "aspect-[16/9]"} rounded-2xl md:rounded-none`} />
        {items.length > 1 && (
          <div className="grid grid-cols-2 gap-2 md:grid-cols-1 md:grid-rows-2">
            {side.map((it, i) => (
              <Thumb key={i} item={it} onClick={() => setOpen(i + 1)} className="aspect-[4/3] md:aspect-auto">
                {i === side.length - 1 && extra > 0 && <span className="absolute inset-0 grid place-items-center bg-black/55 font-display text-xl font-bold text-white">+{extra}</span>}
              </Thumb>
            ))}
          </div>
        )}
      </div>
      <p className="mt-2 text-xs text-soft">{t("biz.media", { n: items.length })}</p>

      <AnimatePresence>
        {open !== null && (
          <motion.div className="fixed inset-0 z-[100] flex flex-col bg-black/95" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} role="dialog" aria-label={name}>
            <div className="flex items-center justify-between p-4 text-white"><p className="truncate font-semibold">{name} <span className="ml-2 text-sm font-normal text-white/60">{open + 1} / {items.length}</span></p><button onClick={() => setOpen(null)} aria-label="Close" className="grid h-10 w-10 place-items-center rounded-full bg-white/10 hover:bg-white/20"><X className="h-5 w-5" /></button></div>
            <div className="relative flex-1 select-none">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div key={open} className="absolute inset-0 flex items-center justify-center p-2 sm:p-8" initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} transition={{ duration: 0.22 }} drag="x" dragConstraints={{ left: 0, right: 0 }} dragElastic={0.4} onDragEnd={(_, i) => { if (i.offset.x < -80) go(1); else if (i.offset.x > 80) go(-1); }}>
                  {items[open].type === "image" ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={items[open].url} alt="" className="max-h-full max-w-full rounded-lg object-contain" draggable={false} />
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
                  {it.type === "image" ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={it.url} alt="" className="h-full w-full object-cover" /> : <span className="grid h-full w-full place-items-center bg-white/10 text-white"><Play className="h-4 w-4" /></span>}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
