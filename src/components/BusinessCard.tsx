import StoredPhoto from "@/components/StoredPhoto";
import Link from "next/link";
import { BadgeCheck, Images, MapPin, MessageCircle, PhoneCall, Star } from "lucide-react";
import DirectCallButton from "./DirectCallButton";
import { categoryTone } from "./CategoryIcon";
import { categoryName, localityLabelFromSlug, type Locale, type Key } from "@/lib/i18n/dict";

export interface CardBiz {
  _id: unknown; name: string; slug: string; description?: string; address: string; publicPhone: string;
  localityName?: string; localitySlug?: string; isFeatured?: boolean; isVerified?: boolean; callClicks?: number;
  sponsoredAt?: Date | string | null;
  categoryId?: { name?: string; nameHi?: string; slug?: string } | null;
  media?: { url: string; type: "image" | "video" }[];
  profilePhoto?: { url: string } | null;
}

export default function BusinessCard({ biz, locale, t, layout = "card", domain = "ghazipur.in" }: { biz: CardBiz; locale: Locale; t: (k: Key, v?: Record<string, string | number>) => string; layout?: "card" | "row"; domain?: string }) {
  const initial = Array.from(biz.name.trim())[0]?.toUpperCase() || "•";
  const cat = categoryName(locale, biz.categoryId, t("common.business"));
  const loc = localityLabelFromSlug(locale, biz.localitySlug, biz.localityName);
  const tone = categoryTone(biz.categoryId?.slug);
  const digits = biz.publicPhone.replace(/\D/g, "").slice(-10);
  const wa = `https://wa.me/91${digits}?text=${encodeURIComponent(t("search.whatsappHi", { name: biz.name, domain }))}`;
  const row = layout === "row";
  const cover = biz.profilePhoto?.url ? { url: biz.profilePhoto.url } : biz.media?.find((m) => m.type === "image");
  const mediaCount = biz.media?.length || 0;

  return (
    <article className={`card card-hover group relative flex gap-4 p-4 sm:p-5 ${row ? "flex-col sm:flex-row" : "h-full flex-col"}`}>
      <div className="flex min-w-0 flex-1 gap-4">
        <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl shadow-sm transition-transform duration-300 group-hover:scale-[1.04] sm:h-24 sm:w-24" style={{ background: `linear-gradient(145deg, rgb(${tone}), rgb(${tone} / .72))` }}>
          {cover ? (
            <StoredPhoto src={cover.url} alt="" sizes="96px" loading="lazy" className="h-full w-full object-cover" />
          ) : (
            <span className="grid h-full w-full place-items-center font-display text-4xl font-extrabold text-white">{initial}</span>
          )}
          {mediaCount > 1 && <span className="absolute bottom-1 right-1 inline-flex items-center gap-0.5 rounded-md bg-black/60 px-1.5 py-0.5 text-[10px] font-semibold text-white"><Images className="h-3 w-3" />{mediaCount}</span>}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <Link href={`/business/${biz.slug}`} className="font-display text-xl font-bold leading-snug text-ink after:absolute after:inset-0 hover:text-primary">{biz.name}</Link>
            {biz.isVerified && <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary"><BadgeCheck className="h-4 w-4" />{t("common.verified")}</span>}
            {(biz.sponsoredAt || biz.isFeatured) && <span className="chip-sun"><Star className="h-3 w-3" />{t("common.sponsored")}</span>}
          </div>
          <p className="mt-1 text-sm text-soft">{cat}{loc ? ` · ${loc}` : ""}</p>
          <p className="mt-1 flex items-start gap-1 text-[13px] text-soft"><MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" /><span className="line-clamp-1">{biz.address}</span></p>
          {(biz.callClicks || 0) > 0 && (
            <span className="mt-2 inline-flex items-center gap-1 rounded-md bg-ok/10 px-2 py-0.5 text-xs font-semibold text-ok"><PhoneCall className="h-3 w-3" />{t("card.calls", { n: biz.callClicks! })}</span>
          )}
          {row && biz.description && <p className="mt-2 line-clamp-2 text-sm text-soft">{biz.description}</p>}
        </div>
      </div>
      <div className={`relative z-10 flex flex-wrap items-center gap-2 ${row ? "sm:w-44 sm:flex-col sm:items-stretch sm:justify-center" : "border-t border-line pt-3"}`}>
        <DirectCallButton businessId={String(biz._id)} phone={biz.publicPhone} label={row ? biz.publicPhone : t("common.callNow")} className="!rounded-lg !py-2 flex-1" />
        <a href={wa} target="_blank" rel="noopener noreferrer" className="btn-outline !rounded-lg !py-2 flex-1 !border-ok/40 !text-ok hover:!bg-ok/10"><MessageCircle className="h-4 w-4" />{t("common.whatsapp")}</a>
      </div>
    </article>
  );
}
