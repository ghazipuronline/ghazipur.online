"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { LogoFull } from "./Logo";

/** Logo + 1-100% counter. Eases towards ~92% while loading, jumps to 100% when `done`. (Used for route changes.) */
export function useProgress(done: boolean) {
  const [pct, setPct] = useState(1);
  const ref = useRef(1);
  useEffect(() => {
    if (done) { ref.current = 100; setPct(100); return; }
    const id = setInterval(() => {
      ref.current = Math.min(92, ref.current + Math.max(0.35, (92 - ref.current) * 0.07));
      setPct(Math.floor(ref.current));
    }, 80);
    return () => clearInterval(id);
  }, [done]);
  return pct;
}

const BAR = { backgroundImage: "linear-gradient(90deg, rgb(var(--primary)), rgb(var(--hero-c)), rgb(var(--saffron)))" };

export function LoaderBody({ pct }: { pct: number }) {
  return (
    <div className="flex w-[min(78vw,320px)] flex-col items-center">
      <motion.div animate={{ scale: [1, 1.04, 1] }} transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}><LogoFull className="h-24 sm:h-28" /></motion.div>
      <div className="mt-7 h-2 w-full overflow-hidden rounded-full bg-line">
        <div className="relative h-full rounded-full transition-[width] duration-150 ease-out" style={{ width: `${pct}%`, ...BAR }}>
          <span className="absolute inset-0 -translate-x-full animate-[shimmer_1.2s_infinite] bg-gradient-to-r from-transparent via-white/50 to-transparent" />
        </div>
      </div>
      <p className="mt-3 font-display text-3xl font-extrabold tabular-nums"><span className="text-grad-blue">{pct}</span><span className="text-soft">%</span></p>
    </div>
  );
}

/**
 * Full-screen first-load splash. It is plain HTML + CSS, so it is visible while the page is still downloading,
 * and the 1 to 100% count runs in CSS. It only appears if loading takes longer than ~350 ms.
 */
export default function Splash() {
  const root = useRef<HTMLDivElement>(null);
  const run = useRef<HTMLDivElement>(null);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      const r = run.current, el = root.current;
      if (!r || !el) return;
      const cur = getComputedStyle(r).getPropertyValue("--p").trim() || "1";
      r.style.animation = "none"; r.style.setProperty("--p", cur);
      requestAnimationFrame(() => requestAnimationFrame(() => {
        r.classList.add("fin"); r.style.setProperty("--p", "100");
        setTimeout(() => el.classList.add("done"), 450);
        setTimeout(() => setGone(true), 1000);
      }));
    };
    if (document.readyState === "complete") finish();
    else window.addEventListener("load", finish, { once: true });
    const safety = setTimeout(finish, 9000);
    return () => { window.removeEventListener("load", finish); clearTimeout(safety); };
  }, []);

  if (gone) return null;
  return (
    <div ref={root} className="gz-splash" role="status" aria-label="Loading">
      <div ref={run} className="gz-run flex w-[min(78vw,320px)] flex-col items-center">
        <LogoFull className="h-24 sm:h-28" />
        <div className="mt-7 h-2 w-full overflow-hidden rounded-full bg-line"><div className="gz-fill h-full rounded-full" style={BAR} /></div>
        <p className="mt-3 font-display text-3xl font-extrabold tabular-nums"><span className="gz-num text-grad-blue" aria-hidden /><span className="text-soft">%</span></p>
      </div>
    </div>
  );
}
