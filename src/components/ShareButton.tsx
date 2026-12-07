"use client";

import { Share2 } from "lucide-react";
import { useI18n } from "./I18nProvider";
import { useToast } from "./Toast";

export default function ShareButton({ title, className = "btn-ghost" }: { title: string; className?: string }) {
  const { t } = useI18n();
  const toast = useToast();
  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) { await navigator.share({ title, url }); return; }
      await navigator.clipboard.writeText(url);
      toast(t("common.copied"));
    } catch { /* user cancelled */ }
  };
  return <button type="button" onClick={share} className={className}><Share2 className="h-4 w-4" />{t("common.share")}</button>;
}
