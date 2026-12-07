"use client";

import { signOut } from "next-auth/react";
import { LogOut } from "lucide-react";
import { useI18n } from "./I18nProvider";

export default function SignOutButton({ className = "btn-ghost !px-3.5", iconOnly = false }: { className?: string; iconOnly?: boolean }) {
  const { t } = useI18n();
  return (
    <button type="button" onClick={() => signOut({ callbackUrl: "/" })} className={className} aria-label={t("nav.signOut")} title={t("nav.signOut")}>
      <LogOut className="h-4 w-4" />{!iconOnly && t("nav.signOut")}
    </button>
  );
}
