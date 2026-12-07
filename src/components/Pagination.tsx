import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

export default function Pagination({ page, pages, params, labels, basePath = "/search" }: { basePath?: string; page: number; pages: number; params: Record<string, string | undefined>; labels: { prev: string; next: string; page: string } }) {
  if (pages <= 1) return null;
  const href = (p: number) => {
    const sp = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) if (v) sp.set(k, v);
    if (p > 1) sp.set("page", String(p));
    const s = sp.toString();
    return s ? `${basePath}?${s}` : basePath;
  };
  return (
    <nav className="mt-10 flex items-center justify-between gap-3" aria-label="Pagination">
      {page > 1 ? <Link href={href(page - 1)} className="btn-ghost"><ChevronLeft className="h-4 w-4" />{labels.prev}</Link> : <span />}
      <span className="text-sm text-soft">{labels.page}</span>
      {page < pages ? <Link href={href(page + 1)} className="btn-ghost">{labels.next}<ChevronRight className="h-4 w-4" /></Link> : <span />}
    </nav>
  );
}
