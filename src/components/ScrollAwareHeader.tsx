"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import useNavHiddenOnScroll from "./useNavHiddenOnScroll";

export default function ScrollAwareHeader({ children, miniSite = false }: { children: ReactNode; miniSite?: boolean }) {
  const { hidden, atTop } = useNavHiddenOnScroll();
  const isHome = usePathname() === "/";
  const background = miniSite ? "bg-surface/95" : isHome ? "lg:bg-surface" : "lg:bg-[rgb(var(--desktop-nav)/0.94)]";
  const mobileVisibility = hidden && !miniSite ? "max-lg:-translate-y-full max-lg:has-[:focus-visible]:translate-y-0" : "";
  const size = atTop ? "lg:w-[calc(100%-2rem)] lg:max-w-[78rem]" : "lg:w-[calc(100%-4rem)] lg:max-w-[76rem]";

  return (
    <header data-home-header={isHome && !miniSite ? "true" : undefined} className={`group/site-header sticky top-0 z-40 transition-[transform,width,max-width] duration-200 motion-reduce:transition-none lg:top-2 lg:mx-auto lg:mt-2 lg:before:pointer-events-none lg:before:absolute lg:before:inset-x-0 lg:before:bottom-full lg:before:h-2 lg:before:backdrop-blur-2xl ${size} ${mobileVisibility}`}>
      <div className={`nav-glass border-b max-md:bg-surface max-md:shadow-[0_4px_10px_-4px_rgb(var(--shadow)/0.24)] max-md:backdrop-filter-none lg:rounded-full lg:border lg:border-primary/25 lg:shadow-[0_7px_20px_-5px_rgb(var(--shadow)/0.3)] ${background}`}>
        {children}
      </div>
    </header>
  );
}
