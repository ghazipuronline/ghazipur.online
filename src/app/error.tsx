"use client";

import { RotateCw } from "lucide-react";
import { useI18n } from "@/components/I18nProvider";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  const { t } = useI18n();
  return (
    <div className="wrap flex min-h-[60vh] flex-col items-center justify-center text-center">
      <span className="arch grid h-28 w-24 place-items-center bg-bad/10 font-display text-4xl font-extrabold text-bad">!</span>
      <h1 className="mt-6 text-3xl font-extrabold text-brand">{t("err.title")}</h1>
      <p className="mt-2 max-w-md text-soft">{t("err.body")}</p>
      <button onClick={reset} className="btn-primary mt-6"><RotateCw className="h-4 w-4" />{t("common.retry")}</button>
    </div>
  );
}
