"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";

export interface SlideView { image: string; title: string; subtitle: string; cta: string; href: string }

export default function HeroCarousel({ slides }: { slides: SlideView[] }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const n = slides.length;
  const go = useCallback((d: number) => setI((v) => (v + d + n) % n), [n]);
  useEffect(() => {
    if (paused || n < 2) return;
    const id = setInterval(() => setI((v) => (v + 1) % n), 5500);
    return () => clearInterval(id);
  }, [paused, n]);
  if (!n) return null;
  const s = slides[i];
  return (
    <div className="group relative h-full min-h-[240px] overflow-hidden rounded-3xl bg-brand shadow-lift sm:min-h-[300px]" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.div key={i} className="absolute inset-0" initial={{ opacity: 0, scale: 1.06 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.9, ease: [0.22, 0.8, 0.24, 1] }}>
          {s.image ? (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={s.image} alt="" className="h-full w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/35 to-transparent" />
            </>
          ) : (
            <div className="grad-hero h-full w-full"><div className="jaali absolute inset-0 opacity-[.12]" /></div>
          )}
        </motion.div>
      </AnimatePresence>
      <div className="relative flex h-full flex-col justify-center p-6 text-white sm:p-10">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={i} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.45 }} className="max-w-md">
            <h2 className="text-2xl font-extrabold leading-tight sm:text-4xl">{s.title}</h2>
            <p className="mt-2 text-sm text-white/85 sm:text-base">{s.subtitle}</p>
            {s.cta && <Link href={s.href || "/"} className="btn-primary mt-5 w-fit">{s.cta}<ArrowRight className="h-4 w-4" /></Link>}
          </motion.div>
        </AnimatePresence>
      </div>
      {n > 1 && (
        <>
          <button onClick={() => go(-1)} aria-label="Previous slide" className="absolute left-3 top-1/2 hidden h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-white/15 text-white opacity-0 backdrop-blur transition hover:bg-white/30 group-hover:opacity-100 sm:grid"><ChevronLeft className="h-5 w-5" /></button>
          <button onClick={() => go(1)} aria-label="Next slide" className="absolute right-3 top-1/2 hidden h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-white/15 text-white opacity-0 backdrop-blur transition hover:bg-white/30 group-hover:opacity-100 sm:grid"><ChevronRight className="h-5 w-5" /></button>
          <div className="absolute bottom-4 left-6 flex gap-1.5 sm:left-10">
            {slides.map((_, k) => <button key={k} onClick={() => setI(k)} aria-label={`Slide ${k + 1}`} className="h-1.5 rounded-full bg-white transition-all" style={{ width: k === i ? 28 : 8, opacity: k === i ? 1 : 0.5 }} />)}
          </div>
        </>
      )}
    </div>
  );
}
