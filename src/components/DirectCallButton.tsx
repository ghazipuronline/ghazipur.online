"use client";

import { Phone } from "lucide-react";
import { useI18n } from "./I18nProvider";

interface Props { businessId: string; phone: string; label?: string; className?: string }

export default function DirectCallButton({ businessId, phone, label, className = "" }: Props) {
  const { t } = useI18n();
  const handleCall = () => {
    const body = JSON.stringify({ businessId });
    if (navigator.sendBeacon) navigator.sendBeacon("/api/analytics/call-click", new Blob([body], { type: "application/json" }));
    else fetch("/api/analytics/call-click", { method: "POST", headers: { "Content-Type": "application/json" }, body, keepalive: true }).catch(() => {});
  };
  return (
    <a href={`tel:${phone}`} onClick={handleCall} className={`btn-call ${className}`}>
      <Phone className="h-4 w-4" />
      <span>{label || t("common.callNow")}</span>
    </a>
  );
}
