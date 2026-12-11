"use client";

import { useSyncExternalStore } from "react";
import { BriefcaseBusiness, Home, Images, Info, MessageCircle, QrCode } from "lucide-react";

const icons = { home: Home, about: Info, services: BriefcaseBusiness, gallery: Images, contact: MessageCircle, "website-qr": QrCode };
const subscribe = (callback: () => void) => {
  window.addEventListener("hashchange", callback);
  return () => window.removeEventListener("hashchange", callback);
};
const home = () => "home";
const selectedSection = () => window.location.hash.slice(1) || "home";

export default function MiniSiteMobileNav({ sections, label }: {
  sections: { id: string; label: string }[];
  label: string;
}) {
  const active = useSyncExternalStore(subscribe, selectedSection, home);
  const middle = sections.some(({ id }) => id === "services") ? "services" : "gallery";
  const items = sections.filter(({ id }) => ["home", "about", middle, "contact", "website-qr"].includes(id));

  return (
    <nav aria-label={label} className="fixed inset-x-0 bottom-0 z-50 border-t border-line bg-surface shadow-[0_-4px_18px_-9px_rgb(var(--shadow)/0.3)] pb-[env(safe-area-inset-bottom,0px)] lg:hidden">
      <div className="mx-auto flex h-[60px] max-w-lg items-stretch px-1">
        {items.map(({ id, label: title }) => {
          const Icon = icons[id as keyof typeof icons];
          const current = active === id;
          return (
            <a key={id} href={`#${id}`} aria-current={current ? "location" : undefined} className={`flex min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-lg px-0.5 text-center text-[10px] font-semibold leading-tight ${current ? "text-primary" : "text-soft hover:text-ink"}`}>
              <span className={`grid h-7 w-10 place-items-center rounded-xl ${current ? "bg-primary/10" : ""}`}>
                <Icon className="h-5 w-5" strokeWidth={current ? 2.6 : 1.8} aria-hidden="true" />
              </span>
              <span className="max-w-full truncate">{title}</span>
            </a>
          );
        })}
      </div>
    </nav>
  );
}
