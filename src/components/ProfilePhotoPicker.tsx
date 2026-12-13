"use client";

import { useRef, useState } from "react";
import { Camera, Loader2 } from "lucide-react";
import { shrink, uploadWithProgress } from "@/lib/client-upload";
import { useI18n } from "./I18nProvider";

export interface ProfilePhoto { id: string; url: string; local?: string }

/** Round profile photo / logo picker. */
export default function ProfilePhotoPicker({ value, onChange, label, compact = false }: { value: ProfilePhoto | null; onChange: (v: ProfilePhoto | null) => void; label?: string; compact?: boolean }) {
  const { t } = useI18n();
  const photoLabel = label || t("reg.profilePhoto");
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [pct, setPct] = useState(0);
  const [err, setErr] = useState("");

  const pick = async (f: File) => {
    if (!f.type.startsWith("image/")) { setErr(t("media.fail")); return; }
    setErr(""); setBusy(true); setPct(0);
    const local = URL.createObjectURL(f);
    onChange({ id: "", url: "", local });
    try {
      const res = await uploadWithProgress(await shrink(f), setPct);
      onChange({ id: res.id, url: res.url, local });
    } catch (e) { onChange(null); setErr((e as Error).message || t("media.fail")); }
    finally { setBusy(false); }
  };

  return (
    <div className={compact ? "flex min-h-24 items-center gap-3 rounded-2xl border border-line bg-surface2/50 px-3 py-3" : "flex items-center gap-4"}>
      <button type="button" onClick={() => input.current?.click()} aria-label={photoLabel} className={`group relative shrink-0 overflow-hidden border border-dashed border-line bg-surface transition hover:border-primary ${compact ? "h-11 w-11 rounded-xl" : "h-24 w-24 rounded-full border-2"}`}>
        {value?.local || value?.url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={value.local || value.url} alt="" className="h-full w-full object-cover" />
        ) : (
          <span className="grid h-full w-full place-items-center text-soft"><Camera className={compact ? "h-5 w-5 text-primary" : "h-8 w-8"} aria-hidden="true" /></span>
        )}
        {busy && <span className="absolute inset-0 grid place-items-center bg-black/55 text-white"><span className="text-center"><Loader2 className="mx-auto h-5 w-5 animate-spin" /><span className="text-xs font-semibold">{pct}%</span></span></span>}
        {!busy && value && <span className="absolute inset-x-0 bottom-0 bg-black/55 py-0.5 text-center text-[10px] font-semibold text-white opacity-0 transition group-hover:opacity-100">{t("reg.changePhoto")}</span>}
      </button>
      <div className="text-sm">
        <p className="font-semibold">{photoLabel}</p>
        <p className="text-xs text-soft">{t(compact ? "reg.logoUploadHint" : "reg.profilePhotoHint")}</p>
        {err && <p className="mt-1 text-xs text-bad">{err}</p>}
      </div>
      <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) pick(f); e.target.value = ""; }} />
    </div>
  );
}
