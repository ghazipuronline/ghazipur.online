"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ImagePlus, Loader2, X } from "lucide-react";
import { useI18n } from "./I18nProvider";
import { useToast } from "./Toast";
import MediaUploader, { type MediaEntry } from "./MediaUploader";
import ProfilePhotoPicker, { type ProfilePhoto } from "./ProfilePhotoPicker";

type Soc = { facebook?: string; instagram?: string; youtube?: string; x?: string; linkedin?: string };

export default function ManageMedia({ businessId, initial, profile, socials, websiteUrl, initiallyOpen = false }: { businessId: string; initial: { fileId: string; url: string; type: "image" | "video" }[]; profile?: { fileId: string; url: string } | null; socials?: Soc; websiteUrl?: string; initiallyOpen?: boolean }) {
  const { t } = useI18n();
  const toast = useToast();
  const router = useRouter();
  const [open, setOpen] = useState(initiallyOpen);
  const [busy, setBusy] = useState(false);
  const [items, setItems] = useState<MediaEntry[]>(() => initial.map((m) => ({ id: m.fileId, url: m.url, type: m.type })));
  const [pp, setPp] = useState<ProfilePhoto | null>(profile ? { id: profile.fileId, url: profile.url } : null);
  const [website, setWebsite] = useState(websiteUrl ?? "");
  const [soc, setSoc] = useState<Required<Soc>>({ facebook: socials?.facebook || "", instagram: socials?.instagram || "", youtube: socials?.youtube || "", x: socials?.x || "", linkedin: socials?.linkedin || "" });
  const ready = items.filter((m) => m.url);
  const uploading = items.some((m) => !m.url && !m.error) || (!!pp && !pp.id);

  const save = async () => {
    setBusy(true);
    const res = await fetch("/api/seller/media", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ businessId, mediaIds: ready.map((m) => m.id), profileFileId: pp?.id || undefined, socials: soc, websiteUrl: website }) });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) { toast(data.error || t("media.fail"), "error"); return; }
    toast(t("media.saved")); setOpen(false); router.refresh();
  };

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="btn-ghost !rounded-lg !py-2 text-sm"><ImagePlus className="h-4 w-4 text-primary" />{t("media.manage")} ({initial.length})</button>
      <AnimatePresence>
        {open && (
          <motion.div className="fixed inset-0 z-[90] grid place-items-end bg-black/60 backdrop-blur-sm sm:place-items-center sm:p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <button aria-label="Close" className="absolute inset-0" onClick={() => !busy && setOpen(false)} />
            <motion.div className="relative max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-t-3xl bg-surface p-5 shadow-2xl sm:rounded-3xl sm:p-7" initial={{ y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 60, opacity: 0 }} transition={{ type: "spring", stiffness: 300, damping: 30 }}>
              <div className="mb-4 flex items-center justify-between"><h2 className="font-display text-xl font-extrabold">{t("media.manage")}</h2><button onClick={() => setOpen(false)} aria-label="Close" className="grid h-9 w-9 place-items-center rounded-full bg-surface2"><X className="h-4 w-4" /></button></div>
              <div className="mb-6"><ProfilePhotoPicker value={pp} onChange={setPp} compact /></div>
              <MediaUploader value={items} onChange={setItems} compact />
              <label className="mt-5 block"><span className="label">{t("reg.website")} ({t("common.optional")})</span>
                <input type="url" className="input" maxLength={500} placeholder="https://" value={website} onChange={(e) => setWebsite(e.target.value)} />
              </label>
              <h3 className="mb-3 mt-6 font-display text-lg font-bold">{t("reg.socials")}</h3>
              <div className="grid gap-3 sm:grid-cols-2">
                {(["facebook", "instagram", "youtube", "linkedin"] as const).map((k) => (
                  <div key={k}><label className="label capitalize" htmlFor={`m-${k}`}>{k}</label><input id={`m-${k}`} className="input" value={soc[k]} onChange={(e) => setSoc((v) => ({ ...v, [k]: e.target.value }))} placeholder="@handle or link" /></div>
                ))}
              </div>
              <div className="mt-6 flex justify-end gap-3"><button onClick={() => setOpen(false)} className="btn-ghost">{t("reg.back")}</button><button onClick={save} disabled={busy || uploading} className="btn-primary">{busy && <Loader2 className="h-4 w-4 animate-spin" />}{busy ? t("media.saving") : t("media.save")}</button></div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
