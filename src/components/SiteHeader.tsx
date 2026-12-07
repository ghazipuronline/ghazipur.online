import Link from "next/link";
import { LogIn, Megaphone, Search, UserRound } from "lucide-react";
import BrandLink from "./Logo";
import ThemeToggle from "./ThemeToggle";
import LangToggle from "./LangToggle";
import SignOutButton from "./SignOutButton";
import ScrollAwareHeader from "./ScrollAwareHeader";
import type { Key } from "@/lib/i18n/dict";

const navLinkClass = "inline-flex items-center gap-2 rounded-xl border border-saffron/50 bg-surface/25 px-4 py-2 text-sm font-semibold transition-colors hover:border-saffron hover:bg-saffron/10";

export default function SiteHeader({ t, role, signedIn }: { t: (k: Key) => string; role?: string; signedIn: boolean }) {
  const isStaff = role === "SUPER_ADMIN" || role === "STAFF" || role === "SEO_OPERATOR";
  const dash = isStaff ? "/admin" : "/dashboard";
  const sellHref = signedIn ? "/register" : "/login?intent=sell";
  return (
    <ScrollAwareHeader>
      <div className="wrap grid h-[62px] grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3 max-md:gap-1 max-md:px-2 md:flex md:h-[68px] md:justify-between">
        <div className="max-md:col-start-2 max-md:row-start-1">
          <BrandLink />
        </div>
        <nav className="hidden items-center gap-2 lg:flex">
          <Link href="/search" className={navLinkClass}><Search className="h-4 w-4" />{t("nav.browse")}</Link>
          <Link href="/categories" className={navLinkClass}>{t("link.categories")}</Link>
          <Link href="/help" className={navLinkClass}>{t("link.help")}</Link>
        </nav>
        <div className="contents md:flex md:items-center md:gap-2">
          <LangToggle className="max-md:col-start-1 max-md:row-start-1 max-md:justify-self-start" />
          <ThemeToggle className="max-md:col-start-3 max-md:row-start-1 max-md:justify-self-end" />
          <div className="hidden items-center gap-2 md:flex">
            <Link href={sellHref} className="btn-ghost !rounded-lg !py-2"><Megaphone className="h-4 w-4 text-saffron" />{t("nav.freeListing")}</Link>
            {signedIn ? (
              <>
                <Link href={dash} className="btn-primary !rounded-lg !py-2"><UserRound className="h-4 w-4" />{isStaff ? t("nav.admin") : t("nav.dashboard")}</Link>
                <SignOutButton iconOnly className="grid h-10 w-10 place-items-center rounded-full border border-line bg-surface text-ink transition hover:border-primary/60 hover:text-primary" />
              </>
            ) : (
              <Link href="/login" className="btn-primary !rounded-lg !py-2"><LogIn className="h-4 w-4" />{t("nav.loginSignup")}</Link>
            )}
          </div>
        </div>
      </div>
    </ScrollAwareHeader>
  );
}
