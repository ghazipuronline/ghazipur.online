"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { Activity, ClipboardCheck, FolderTree, Globe, IndianRupee, LayoutDashboard, LifeBuoy, ListChecks, MapPinned, Users } from "lucide-react";

const ICONS = { overview: LayoutDashboard, queue: ClipboardCheck, listings: ListChecks, sellers: Users, categories: FolderTree, plans: IndianRupee, districts: MapPinned, activity: Activity, website: Globe, support: LifeBuoy };
export type AdminIcon = keyof typeof ICONS;

export default function AdminNav({ items }: { items: { href: string; label: string; icon: AdminIcon }[] }) {
  const path = usePathname();
  return (
    <nav className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col lg:overflow-visible">
      {items.map((i) => {
        const Icon = ICONS[i.icon];
        const on = i.href === "/admin" ? path === "/admin" : path.startsWith(i.href);
        return (
          <Link key={i.href} href={i.href} className={`relative flex shrink-0 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${on ? "text-[#08122a]" : "text-slate-300 hover:bg-white/10 hover:text-white"}`}>
            {on && <motion.span layoutId="admin-nav" className="absolute inset-0 -z-0 rounded-xl" style={{ backgroundImage: "linear-gradient(135deg, rgb(255 128 48), rgb(255 176 32))" }} transition={{ type: "spring", stiffness: 380, damping: 32 }} />}
            <Icon className="relative h-[18px] w-[18px]" /><span className="relative">{i.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
