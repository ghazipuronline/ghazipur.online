"use client";

import { useCallback, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CloudUpload, Film, Loader2, Star, X } from "lucide-react";
import { useI18n } from "./I18nProvider";
import { shrink, uploadWithProgress } from "@/lib/client-upload";

export interface MediaEntry { id: string; url: string; type: "image" | "video"; local?: string; progress?: number; error?: string; name?: string }

export default function MediaUploader({ value, onChange, compact = false, hint }: { value: MediaEntry[]; compact?: boolean; hint?: string; onChange: (v: MediaEntry[] | ((prev: MediaEntry[]) => MediaEntry[])) => void }) {
  const { t } = useI18n();
  const input = useRef<HTMLInputElement>(null);
  const [drag, setDrag] = useState(false);

  const addFiles = useCallback(async (files: FileList | File[]) => {
    for (const original of Array.from(files)) {
      const tmp = `tmp-${Math.random().toString(36).slice(2)}`;
      const type: "image" | "video" = original.type.startsWith("video/") ? "video" : "image";
      onChange((prev) => [...prev, { id: tmp, url: "", type, local: URL.createObjectURL(original), progress: 0, name: original.name }]);
      try {
        const file = await shrink(original);
        const res = await uploadWithProgress(file, (p) => onChange((prev) => prev.map((m) => (m.id === tmp ? { ...m, progress: p } : m))));
        onChange((prev) => prev.map((m) => (m.id === tmp ? { id: res.id, url: res.url, type: res.type, local: m.local, name: m.name } : m)));
      } catch (e) {
        onChange((prev) => prev.map((m) => (m.id === tmp ? { ...m, progress: undefined, error: (e as Error).message || t("media.fail") } : m)));
      }
    }
  }, [onChange, t]);

  const remove = (id: string) => onChange((prev) => prev.filter((m) => m.id !== id));
  const makeCover = (id: string) => onChange((prev) => { const it = prev.find((m) => m.id === id); return it ? [it, ...prev.filter((m) => m.id !== id)] : prev; });

  return (
    <div>
      <div
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)}
        onDrop={(e) => { e.preventDefault(); setDrag(false); if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files); }}
        onClick={() => input.current?.click()} role="button" tabIndex={0} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); input.current?.click(); } }}
        className={`flex cursor-pointer items-center rounded-2xl border-2 border-dashed transition ${compact ? "min-h-24 gap-3 px-3 py-3 text-start" : "flex-col gap-2 px-6 py-8 text-center"} ${drag ? "border-primary bg-primary/10" : "border-line bg-surface2/50 hover:border-primary/60"}`}
      >
        <motion.span animate={{ y: drag ? -4 : 0 }} className={`grid shrink-0 place-items-center text-white ${compact ? "h-11 w-11 rounded-xl" : "h-14 w-14 rounded-2xl"}`} style={{ backgroundImage: "linear-gradient(135deg, rgb(var(--primary)), rgb(var(--hero-c)))" }}><CloudUpload className={compact ? "h-5 w-5" : "h-7 w-7"} aria-hidden="true" /></motion.span>
        <div className={compact ? "min-w-0 text-sm" : "space-y-2"}><p className="font-semibold">{t(compact ? "reg.galleryUpload" : "media.drop")}</p><p className="text-xs text-soft">{hint ?? t(compact ? "reg.galleryUploadHint" : "media.hint")}</p></div>

        <input ref={input} type="file" multiple accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm,video/quicktime" className="hidden" onChange={(e) => { if (e.target.files?.length) addFiles(e.target.files); e.target.value = ""; }} />
      </div>

      <div className={compact ? "mt-2 grid grid-cols-2 gap-2 empty:hidden" : "mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4"}>
        <AnimatePresence initial={false}>
          {value.map((m, i) => (
            <motion.div key={m.id} layout initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }} transition={{ type: "spring", stiffness: 320, damping: 26 }}
              className={`group relative aspect-square overflow-hidden rounded-xl border bg-surface2 ${m.error ? "border-bad" : "border-line"}`}>
              {m.type === "image" ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={m.local || m.url} alt="" className="h-full w-full object-cover" />
              ) : (
                <div className="relative h-full w-full">
                  <video src={m.local || m.url} muted playsInline className="h-full w-full object-cover" />
                  <span className="absolute inset-0 grid place-items-center bg-black/30 text-white"><Film className="h-7 w-7" /></span>
                </div>
              )}
              {i === 0 && !m.error && <span className="absolute left-2 top-2 rounded-full bg-saffron px-2 py-0.5 text-[10px] font-bold text-onsaffron">{t("media.cover")}</span>}
              {m.progress !== undefined && m.progress < 100 && !m.url && (
                <div className="absolute inset-0 grid place-items-center bg-black/55 text-white"><div className="text-center"><Loader2 className="mx-auto h-6 w-6 animate-spin" /><p className="mt-1 text-xs font-semibold">{m.progress}%</p></div></div>
              )}
              {m.error && <div className="absolute inset-0 grid place-items-center bg-black/65 p-2 text-center text-xs font-semibold text-white">{m.error}</div>}
              <div className="absolute right-1.5 top-1.5 flex gap-1 opacity-100 sm:opacity-0 sm:transition sm:group-hover:opacity-100">
                {i !== 0 && m.url && m.type === "image" && <button type="button" title={t("media.makeCover")} aria-label={t("media.makeCover")} onClick={(e) => { e.stopPropagation(); makeCover(m.id); }} className="grid h-7 w-7 place-items-center rounded-full bg-black/60 text-white hover:bg-saffron hover:text-onsaffron"><Star className="h-3.5 w-3.5" /></button>}
                <button type="button" title={t("media.remove")} aria-label={t("media.remove")} onClick={(e) => { e.stopPropagation(); remove(m.id); }} className="grid h-7 w-7 place-items-center rounded-full bg-black/60 text-white hover:bg-bad"><X className="h-3.5 w-3.5" /></button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
