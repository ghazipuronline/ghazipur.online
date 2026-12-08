"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";

export default function SiteFrame({ children, header, footer, splash }: {
  children: ReactNode;
  header: ReactNode;
  footer: ReactNode;
  splash: ReactNode;
}) {
  const path = usePathname();
  const login = path === "/login";
  const miniSite = path.startsWith("/site/");
  const showNavigation = !miniSite && !path.startsWith("/admin") && !path.startsWith("/super-admin");
  const home = path === "/";

  return (
    <>
      {!login && !miniSite && splash}
      {showNavigation && header}
      <main className={`flex-1 ${home ? "max-md:[&+footer]:mt-8 max-md:[&+footer]:pb-[calc(4rem+env(safe-area-inset-bottom,0px))]" : showNavigation ? "pb-24 md:pb-0" : ""}`}>{children}</main>
      {showNavigation && footer}
    </>
  );
}
