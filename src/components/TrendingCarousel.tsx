"use client";

import { Children, useEffect, useId, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { useI18n } from "./I18nProvider";

export default function TrendingCarousel({ title, description, children }: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  const { locale, t } = useI18n();
  const hi = locale === "hi";
  const track = useRef<HTMLDivElement>(null);
  const trackId = useId();
  const titleId = useId();
  const cards = Children.toArray(children);
  const [edges, setEdges] = useState({ start: true, end: true });

  useEffect(() => {
    const element = track.current;
    if (!element) return;
    const update = () => {
      const start = element.scrollLeft <= 1;
      const end = element.scrollLeft + element.clientWidth >= element.scrollWidth - 1;
      setEdges((current) => current.start === start && current.end === end ? current : { start, end });
    };
    const observer = new ResizeObserver(update);
    observer.observe(element);
    element.addEventListener("scroll", update, { passive: true });
    update();
    return () => {
      observer.disconnect();
      element.removeEventListener("scroll", update);
    };
  }, [cards.length]);

  const move = (direction: -1 | 1) => {
    const element = track.current;
    const first = element?.children[0];
    const second = element?.children[1];
    if (!element || !first || !second) return;
    const step = second.getBoundingClientRect().left - first.getBoundingClientRect().left;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    element.scrollBy({ left: direction * step, behavior: reducedMotion ? "instant" : "smooth" });
  };

  const button = "grid h-10 w-10 place-items-center rounded-full border border-line bg-surface text-primary transition hover:border-primary disabled:opacity-35";
  return (
    <section aria-labelledby={titleId} className="wrap mt-16">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id={titleId} className="text-2xl font-extrabold sm:text-3xl">{title}</h2>
          <p className="text-sm text-soft">{description}</p>
        </div>
        <div className="flex items-center gap-3">
          {cards.length > 1 && <div className="flex gap-1.5">
            <button type="button" aria-label={hi ? "पिछली लिस्टिंग" : "Previous listing"} aria-controls={trackId} disabled={edges.start} onClick={() => move(-1)} className={button}>
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>
            <button type="button" aria-label={hi ? "अगली लिस्टिंग" : "Next listing"} aria-controls={trackId} disabled={edges.end} onClick={() => move(1)} className={button}>
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>}
          <Link href="/search" className="inline-flex items-center gap-1 whitespace-nowrap text-sm font-semibold text-primary hover:underline">
            {t("common.viewAll")}<ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
      {cards.length ? (
        <div ref={track} id={trackId} className="mt-5 grid snap-x snap-mandatory auto-cols-[100%] grid-flow-col gap-4 overflow-x-auto pb-3 [scrollbar-width:none] md:auto-cols-[calc((100%-2rem)/3)] [&::-webkit-scrollbar]:hidden">
          {cards.map((card, index) => (
            <div key={index} className="min-w-0 snap-start">{card}</div>
          ))}
        </div>
      ) : <div className="card mt-6 p-10 text-center text-soft">{t("home.featuredEmpty")}</div>}
    </section>
  );
}
