"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Form from "next/form";
import { MapPin, Search, Loader2, Building2, LayoutGrid } from "lucide-react";
import { useI18n } from "./I18nProvider";

interface Suggest {
  businesses: { name: string; slug: string; category: string; locality: string }[];
  categories: { name: string; slug: string }[];
}
interface Props { localities: { slug: string; label: string }[] }

export default function SearchBox({ localities }: Props) {
  const { t } = useI18n();
  const router = useRouter();
  const [q, setQ] = useState("");
  const [loc, setLoc] = useState("");
  const [data, setData] = useState<Suggest | null>(null);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [active, setActive] = useState(-1);
  const box = useRef<HTMLDivElement>(null);
  const listId = useId();

  const flat = data
    ? [
        ...data.businesses.map((b) => ({ href: `/business/${b.slug}`, label: b.name, sub: [b.category, b.locality].filter(Boolean).join(" · "), kind: "b" as const })),
        ...data.categories.map((c) => ({ href: `/search?category=${c.slug}`, label: c.name, sub: "", kind: "c" as const })),
      ]
    : [];

  useEffect(() => {
    if (q.trim().length < 2) { setData(null); setBusy(false); return; }
    setData(null);
    setActive(-1);
    setBusy(true);
    const ctrl = new AbortController();
    const id = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search/suggest?q=${encodeURIComponent(q.trim())}&locality=${encodeURIComponent(loc)}`, { signal: ctrl.signal });
        if (res.ok) {
          const suggestions: Suggest = await res.json();
          if (!ctrl.signal.aborted) setData(suggestions);
        }
      } catch { /* aborted */ }
      finally { if (!ctrl.signal.aborted) setBusy(false); }
    }, 180);
    return () => { clearTimeout(id); ctrl.abort(); };
  }, [q, loc]);

  useEffect(() => {
    const close = (e: MouseEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const onKey = (e: React.KeyboardEvent) => {
    if (!open || !flat.length) return;
    if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => (a + 1) % flat.length); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => (a <= 0 ? flat.length - 1 : a - 1)); }
    else if (e.key === "Enter" && active >= 0) { e.preventDefault(); router.push(flat[active].href); }
    else if (e.key === "Escape") setOpen(false);
  };

  const showPanel = open && q.trim().length >= 2 && !busy;

  return (
    <div ref={box} className="relative">
      <Form action="/search" className="flex flex-col gap-2 rounded-[1.75rem] border border-line bg-surface p-2 shadow-lift md:flex-row md:items-center md:rounded-full">
        <label className="flex flex-1 items-center gap-2.5 px-4">
          <Search className="h-5 w-5 shrink-0 text-primary" />
          <input
            name="q" value={q} autoComplete="off" role="combobox" aria-expanded={showPanel} aria-controls={listId} aria-autocomplete="list"
            onChange={(e) => { setQ(e.target.value); setOpen(true); }} onFocus={() => setOpen(true)} onKeyDown={onKey}
            placeholder={t("hero.placeholder")} aria-label={t("common.search")}
            className="w-full bg-transparent py-3 text-base text-ink outline-none placeholder:text-soft/70"
          />
          {busy && <Loader2 className="h-4 w-4 animate-spin text-soft" />}
        </label>
        <label className="flex items-center gap-2 border-t border-line px-4 md:w-52 md:border-l md:border-t-0">
          <MapPin className="h-5 w-5 shrink-0 text-primary" />
          <select name="locality" value={loc} onChange={(e) => setLoc(e.target.value)} aria-label={t("hero.allLocalities")} className="w-full cursor-pointer bg-transparent py-3 text-[15px] text-ink outline-none">
            <option value="">{t("hero.allLocalities")}</option>
            {localities.map((l) => <option key={l.slug} value={l.slug}>{l.label}</option>)}
          </select>
        </label>
        <button type="submit" className="btn-primary !px-8 !py-3.5 text-base">{t("common.search")}</button>
      </Form>

      {showPanel && (
        <div id={listId} role="listbox" className="absolute inset-x-0 top-full z-30 mt-2 max-h-80 animate-pop overflow-auto rounded-2xl border border-line bg-surface p-2 text-left shadow-lift">
          {flat.length === 0 ? (
            <p className="px-3 py-4 text-sm text-soft">{t("hero.noSuggest")}</p>
          ) : (
            flat.map((it, i) => (
              <a key={it.href} href={it.href} role="option" aria-selected={i === active}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors ${i === active ? "bg-surface2" : "hover:bg-surface2"}`}>
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-saffron/15 text-primary">
                  {it.kind === "b" ? <Building2 className="h-[18px] w-[18px]" /> : <LayoutGrid className="h-[18px] w-[18px]" />}
                </span>
                <span className="min-w-0">
                  <span className="block truncate font-medium text-ink">{it.label}</span>
                  {it.sub && <span className="block truncate text-xs text-soft">{it.sub}</span>}
                </span>
              </a>
            ))
          )}
        </div>
      )}
    </div>
  );
}
