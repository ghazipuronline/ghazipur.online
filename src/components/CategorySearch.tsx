"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Search, X } from "lucide-react";
import CategoryGrid, { type CatTile } from "./CategoryGrid";
import CategoryTiles from "./CategoryTiles";
import { useI18n } from "./I18nProvider";

type CategoryItem = CatTile & { aliases: string; child: boolean };

export default function CategorySearch({ items, heading, moreLabel }: {
  items: CategoryItem[];
  heading?: ReactNode;
  moreLabel?: string;
}) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const toggle = useRef<HTMLButtonElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const inputId = useId();
  const search = query.trim().toLowerCase();
  const words = search.split(/\s+/);
  const roots = items.filter((item) => !item.child);
  const visible = search
    ? items.filter((item) => {
        const names = `${item.label} ${item.aliases} ${item.slug}`.toLowerCase();
        return words.every((word) => names.includes(word));
      })
    : moreLabel ? roots.slice(0, 14) : roots;

  useEffect(() => {
    if (open) input.current?.focus();
  }, [open]);

  const close = () => {
    setQuery("");
    setOpen(false);
    toggle.current?.focus();
  };

  return (
    <div>
      <div className="mb-4 flex items-center justify-end gap-3">
        {heading && <div className="min-w-0 flex-1">{heading}</div>}
        <button
          ref={toggle}
          type="button"
          aria-label={t(open ? "cats.closeSearch" : "cats.search")}
          aria-expanded={open}
          aria-controls={open ? inputId : undefined}
          onClick={open ? close : () => setOpen(true)}
          className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-line bg-surface2 text-primary transition hover:border-primary"
        >
          {open ? <X className="h-5 w-5" aria-hidden="true" /> : <Search className="h-5 w-5" aria-hidden="true" />}
        </button>
      </div>
      {open && (
        <input ref={input} id={inputId} type="search" value={query} onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => { if (event.key === "Escape") close(); }}
          aria-label={t("cats.search")} placeholder={t("cats.search")} className="input mb-5 !text-base" />
      )}
      {search && !visible.length ? <p role="status" className="py-5 text-center text-sm text-soft">{t("cats.noMatches")}</p>
        : moreLabel ? <CategoryTiles items={visible} moreLabel={moreLabel} mobileLimit={search ? undefined : 8} />
        : <CategoryGrid items={visible} />}
    </div>
  );
}
