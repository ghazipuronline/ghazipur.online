"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";

export default function SiteFrame({ children, header, footer }: {
  children: ReactNode;
  header: ReactNode;
  footer: ReactNode;
}) {
  const path = usePathname();
  const miniSite = path.startsWith("/site/");
  const showNavigation = !miniSite && !path.startsWith("/admin") && !path.startsWith("/super-admin");
  const home = path === "/";
  const register = path === "/register";
  const authPage = register || path === "/login";

  const authMainSpacing = register
    ? "flex flex-col [&>*]:flex-1 [&+footer]:mt-0 max-md:[&+footer]:pb-[calc(4rem+env(safe-area-inset-bottom,0px))]"
    : "flex flex-col [&>*]:flex-1 pb-24 md:pb-0";

  const content = (
    <>
      {showNavigation && header}
      <main className={`flex-1 ${authPage ? authMainSpacing : home ? "max-md:[&+footer]:mt-8 max-md:[&+footer]:pb-[calc(4rem+env(safe-area-inset-bottom,0px))]" : showNavigation ? "pb-24 md:pb-0" : ""}`}>{children}</main>
      {showNavigation && footer}
    </>
  );

  return authPage ? (
    <div className="flex flex-1 flex-col bg-slate-900 bg-[linear-gradient(rgb(15_23_42_/_0.18),rgb(15_23_42_/_0.45)),url('/login-bazaar.webp')] bg-cover bg-center">{content}</div>
  ) : content;
}
