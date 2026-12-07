import Link from "next/link";
import { Megaphone } from "lucide-react";

export default function AnnouncementBar({ text, href }: { text: string; href?: string }) {
  if (!text) return null;
  const inner = <span className="inline-flex items-center gap-2"><Megaphone className="h-4 w-4" />{text}</span>;
  return (
    <div className="grad-hero px-4 py-2 text-center text-sm font-medium text-white">
      {href ? <Link href={href} className="hover:underline">{inner}</Link> : inner}
    </div>
  );
}
