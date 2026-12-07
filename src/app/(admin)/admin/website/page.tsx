import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { getSiteContent } from "@/lib/site-settings";
import SiteEditor from "@/components/SiteEditor";

export const dynamic = "force-dynamic";

export default async function AdminWebsitePage() {
  const session = await auth();
  if (!session?.user || (session.user as { role?: string }).role !== "SUPER_ADMIN") redirect("/admin");
  const content = await getSiteContent();
  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-8">
      <h1 className="text-3xl font-extrabold"><span className="text-grad-blue">Website content</span></h1>
      <p className="mb-6 mt-1 text-soft">Change banners, texts, contact details, social links, policies and the help page without touching code. Changes go live when you press Save.</p>
      <SiteEditor initial={content} />
    </div>
  );
}
