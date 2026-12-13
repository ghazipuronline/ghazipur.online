"use client";

import { useI18n } from "./I18nProvider";

export default function LangToggle({ className = "", compact = false }: { className?: string; compact?: boolean }) {
  const { locale, setLocale, t } = useI18n();
  const opt = (l: "en" | "hi", label: string) => (
    <button
      type="button"
      onClick={() => locale !== l && setLocale(l)}
      aria-pressed={locale === l}
      className={`relative z-10 h-8 min-w-[2.6rem] rounded-full px-2.5 text-[13px] font-semibold transition-colors ${locale === l ? "text-onsaffron" : "text-soft hover:text-ink"}`}
    >
      {label}
    </button>
  );
  return (
    <div className={className}>
      <button
        type="button"
        aria-label={t("lang.switchToOther")}
        onClick={() => setLocale(locale === "hi" ? "en" : "hi")}
        className={`inline-flex h-10 min-w-10 items-center justify-center rounded-full border border-line bg-surface px-2.5 text-sm font-semibold text-ink ${compact ? "" : "md:hidden"}`}
      >
        <span lang={locale === "hi" ? "en" : "hi"}>{locale === "hi" ? "EN" : "हिंदी"}</span>
      </button>
      {!compact && <div role="group" aria-label={t("lang.switch")} className="relative hidden rounded-full border border-line bg-surface p-[3px] md:inline-flex">
        <span
          aria-hidden
          className="absolute left-[3px] top-[3px] h-8 w-[2.6rem] rounded-full bg-saffron transition-transform duration-300 ease-out"
          style={{ transform: locale === "hi" ? "translateX(100%)" : "none" }}
        />
        {opt("en", "EN")}
        {opt("hi", "हिं")}
      </div>}
    </div>
  );
}
