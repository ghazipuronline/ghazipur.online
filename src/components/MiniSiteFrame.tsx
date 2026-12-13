"use client";

import { createContext, useContext, useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { Moon, Sun } from "lucide-react";
import { useI18n } from "./I18nProvider";

const ThemeContext = createContext({ dark: true, toggle: () => {} });

export function MiniSiteFrame({ children, palette, design }: { children: ReactNode; design: string; palette: { from: string; to: string; lightAccent: string; darkAccent: string } }) {
  const [dark, setDark] = useState(true);
  useEffect(() => {
    try { setDark(localStorage.getItem("ghazipur-mini-theme") !== "light"); } catch {}
  }, []);
  const toggle = () => {
    setDark(!dark);
    try { localStorage.setItem("ghazipur-mini-theme", dark ? "light" : "dark"); } catch {}
  };
  const colors = {
    "--mini-accent": dark ? palette.darkAccent : palette.lightAccent,
    "--mini-start": palette.from,
    "--mini-end": palette.to,
    "--mini-title-accent": palette.darkAccent,
  } as CSSProperties;

  return <ThemeContext.Provider value={{ dark, toggle }}>
    <article id="home" data-design={design} data-theme={dark ? "dark" : "light"} style={colors} className="mini-site flow-root min-h-dvh bg-bg text-ink">{children}</article>
  </ThemeContext.Provider>;
}

export function MiniSiteThemeToggle() {
  const { t } = useI18n();
  const { dark, toggle } = useContext(ThemeContext);
  const Icon = dark ? Sun : Moon;
  return <button type="button" onClick={toggle} aria-label={t(dark ? "theme.toLight" : "theme.toDark")} className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-line bg-surface text-primary hover:bg-surface2">
    <Icon className="h-4 w-4" aria-hidden="true" />
  </button>;
}
