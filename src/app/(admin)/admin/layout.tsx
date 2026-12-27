import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { auth } from "@/lib/auth";
import { canAccessAdminPanel } from "@/lib/rbac";
import SignOutButton from "@/components/SignOutButton";
import ThemeToggle from "@/components/ThemeToggle";
import AdminNav, { type AdminIcon } from "@/components/AdminNav";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  const role = (session?.user as { role?: string } | undefined)?.role;
  if (!session?.user || !canAccessAdminPanel(role)) redirect("/login?callbackUrl=/admin");
  const sup = role === "SUPER_ADMIN";
  const items: { href: string; label: string; icon: AdminIcon }[] = [
    { href: "/admin", label: "Overview", icon: "overview" },
    { href: "/admin/listings", label: "All listings", icon: "listings" },
    ...(sup ? [
      { href: "/admin/website", label: "Website content", icon: "website" as const },
      { href: "/admin/mini-websites", label: "Mini Website Creator", icon: "website" as const },
      { href: "/admin/sellers", label: "Sellers", icon: "sellers" as const },
      { href: "/admin/categories", label: "Categories", icon: "categories" as const },
      { href: "/admin/payments", label: "Payments & coupons", icon: "plans" as const },
      { href: "/admin/plans", label: "Plans & pricing", icon: "plans" as const },
    ] : []),
    { href: "/admin/support", label: "Support inbox", icon: "support" },
    { href: "/admin/activity", label: "Activity log", icon: "activity" },
  ];
  const who = session.user.name || session.user.email;

  return (
    <div className="min-h-screen bg-bg lg:grid lg:grid-cols-[260px_minmax(0,1fr)]">
      <aside className="flex flex-col text-slate-300 lg:sticky lg:top-0 lg:h-screen" style={{ backgroundImage: "linear-gradient(180deg, #06122b 0%, #0a2150 55%, #14327a 100%)" }}>
        <Link href="/admin" className="flex h-[72px] items-center gap-3 border-b border-white/10 px-5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/icon.png" alt="" className="h-10 w-10 rounded-xl" />
          <span className="leading-tight"><strong className="block font-display text-lg text-white">Ghazipur Online</strong><small className="text-slate-400">Admin workspace</small></span>
        </Link>
        <p className="px-6 pb-2 pt-5 text-xs font-semibold text-slate-500">Manage website</p>
        <AdminNav items={items} />
        <div className="mt-auto hidden border-t border-white/10 p-5 lg:block">
          <Link href="/" className="flex items-center gap-2 text-sm text-slate-400 transition hover:text-white"><ArrowLeft className="h-4 w-4" />View public website</Link>
          <p className="mt-3 truncate text-xs text-slate-500">Signed in as {who}</p>
        </div>
      </aside>
      <div className="min-w-0">
        <header className="sticky top-0 z-30 flex h-[72px] items-center justify-between border-b border-line bg-surface/80 px-5 backdrop-blur-xl sm:px-8">
          <div><p className="text-xs text-soft">Website administration</p><p className="font-display text-lg font-bold">Hello, {session.user.name?.split(" ")[0] || "Admin"}</p></div>
          <div className="flex items-center gap-2"><span className="chip-brand hidden sm:inline-flex">{role?.replace("_", " ")}</span><ThemeToggle /><SignOutButton iconOnly className="grid h-10 w-10 place-items-center rounded-full border border-line bg-surface hover:text-primary" /></div>
        </header>
        <main>{children}</main>
      </div>
    </div>
  );
}
