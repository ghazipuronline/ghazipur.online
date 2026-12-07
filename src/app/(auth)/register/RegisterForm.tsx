"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getSession, signIn } from "next-auth/react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Loader2, MapPin } from "lucide-react";
import PasswordInput from "@/components/PasswordInput";
import { useI18n } from "@/components/I18nProvider";
import MediaUploader, { type MediaEntry } from "@/components/MediaUploader";
import ProfilePhotoPicker, { type ProfilePhoto } from "@/components/ProfilePhotoPicker";

interface Props {
  categories: { slug: string; label: string }[];
  localities: { slug: string; label: string; pincode: string }[];
  defaultPincode: string;
  adminListing?: boolean;
}

export default function RegisterForm({ categories, localities, defaultPincode, adminListing = false }: Props) {
  const { t } = useI18n();
  const router = useRouter();
  const [step, setStep] = useState<1 | 2>(1);
  const [isAdding, setIsAdding] = useState(false);
  const [checking, setChecking] = useState(!adminListing);
  const [media, setMedia] = useState<MediaEntry[]>([]);
  const [profile, setProfile] = useState<ProfilePhoto | null>(null);
  const [socials, setSocials] = useState({ facebook: "", instagram: "", youtube: "", x: "", linkedin: "" });
  const [form, setForm] = useState({
    ownerName: "", businessName: "", email: "", phone: "", password: "", categorySlug: "", address: "",
    pincode: defaultPincode, description: "", publicEmail: "", websiteUrl: "", localitySlug: "", mapLocation: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setForm((f) => ({ ...f, [k]: e.target.value }));

  useEffect(() => {
    if (adminListing) return;
    getSession().then((s) => {
      if (s?.user && (s.user as { role?: string }).role === "SELLER") {
        setIsAdding(true);
        setForm((f) => ({ ...f, ownerName: s.user?.name || "", email: s.user?.email || "" }));
      }
    }).finally(() => setChecking(false));
  }, [adminListing]);

  const onLocality = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const loc = localities.find((l) => l.slug === e.target.value);
    setForm((f) => ({ ...f, localitySlug: e.target.value, pincode: loc?.pincode || f.pincode }));
  };

  const ready = media.filter((m) => m.url);
  const uploading = media.some((m) => !m.url && !m.error);
  const hasPhoto = ready.some((m) => m.type === "image");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (step === 1) {
      if (!profile?.id) { setError(profile ? t("reg.uploadWait") : t("reg.profileRequired")); return; }
      setStep(2); return;
    }
    if (uploading) { setError(t("reg.uploadWait")); return; }
    if (!hasPhoto) { setError(t("media.minOne")); return; }
    await finish();
  };

  const finish = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/seller/register", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...form, adminListing, mediaIds: ready.map((m) => m.id), profilePhotoId: profile?.id, socials }) });
      const data = await res.json();
      if (!res.ok) { setError(data.error || t("reg.failed")); return; }
      if (adminListing) {
        router.push("/admin/listings");
        router.refresh();
        return;
      }
      if (!isAdding) {
        const login = await signIn("credentials", { email: form.email, password: form.password, redirect: false });
        if (login?.error) { router.push("/login?registered=1"); return; }
      }
      router.push("/dashboard?welcome=1");
      router.refresh();
    } catch { setError(t("reg.failed")); } finally { setLoading(false); }
  };

  const labels = [t("reg.step1"), t("reg.step2Media")];
  const btnLabel = step === 1 ? t("reg.continue") : adminListing ? "Publish listing" : isAdding ? t("reg.addSubmit") : t("reg.create");

  return (
    <div className="card p-6 shadow-lift sm:p-8">
      <h1 className="text-3xl font-extrabold">{adminListing ? "Add listing" : isAdding ? t("reg.titleAdd") : t("reg.title")}</h1>
      {!adminListing && <p className="mt-1 text-sm text-soft">{isAdding ? t("reg.signedIn") : t("reg.sub")}</p>}

      <ol className="mt-6 flex items-center gap-2 text-sm font-semibold">
        {labels.map((s, i) => {
          const n = i + 1, done = step > n, on = step === n;
          return (
            <li key={s} className="flex flex-1 items-center gap-2">
              <motion.span animate={{ scale: on ? 1.1 : 1 }} className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs ${done ? "bg-ok text-white" : on ? "text-onsaffron" : "bg-surface2 text-soft"}`} style={on ? { backgroundImage: "linear-gradient(135deg, rgb(var(--saffron)), rgb(var(--sun)))" } : undefined}>{done ? <Check className="h-4 w-4" /> : n}</motion.span>
              <span className={`hidden sm:inline ${on ? "text-ink" : "text-soft"}`}>{s}</span>
              {i < labels.length - 1 && <span className="h-px flex-1 bg-line" />}
            </li>
          );
        })}
      </ol>
      <p className="mt-2 text-xs text-soft sm:hidden">{labels[step - 1]} ({step}/{labels.length})</p>

      {error && <div role="alert" className="mt-5 rounded-xl bg-bad/10 p-3 text-sm text-bad">{error}</div>}

      {checking ? (
        <p className="mt-6 flex items-center gap-2 text-sm text-soft"><Loader2 className="h-4 w-4 animate-spin" />{t("reg.checking")}</p>
      ) : (
        <form onSubmit={submit} className="mt-6 space-y-4">
          <AnimatePresence mode="wait" initial={false}>
            {step === 1 && (
              <motion.div key="s1" initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.25 }} className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2"><ProfilePhotoPicker value={profile} onChange={setProfile} /></div>
                <div><label className="label" htmlFor="bn">{t("reg.businessName")}</label><input id="bn" required value={form.businessName} onChange={set("businessName")} className="input" /></div>
                <div><label className="label" htmlFor="on">{t("reg.ownerName")}</label><input id="on" required value={form.ownerName} onChange={set("ownerName")} className="input" /></div>
                {!adminListing && <div><label className="label" htmlFor="em">{t("reg.email")}</label><input id="em" type="email" required readOnly={isAdding} value={form.email} onChange={set("email")} className="input read-only:opacity-70" /></div>}
                <div><label className="label" htmlFor="ph">{t("reg.phone")}</label><input id="ph" required inputMode="tel" value={form.phone} onChange={set("phone")} className="input" placeholder="+91 98350 XXXXX" /></div>
                {!adminListing && !isAdding && <div className="sm:col-span-2"><label className="label" htmlFor="pw">{t("reg.password")}</label><PasswordInput id="pw" required minLength={8} autoComplete="new-password" value={form.password} onChange={set("password")} /></div>}
                <div>
                  <label className="label" htmlFor="ct">{t("reg.category")}</label>
                  <select id="ct" required value={form.categorySlug} onChange={set("categorySlug")} className="input"><option value="" disabled>{t("reg.pickCategory")}</option>{categories.map((c) => <option key={c.slug} value={c.slug}>{c.label}</option>)}</select>
                </div>
                <div>
                  <label className="label" htmlFor="lc">{t("reg.locality")}</label>
                  <select id="lc" value={form.localitySlug} onChange={onLocality} className="input"><option value="">{t("reg.pickLocality")}</option>{localities.map((l) => <option key={l.slug} value={l.slug}>{l.label}</option>)}</select>
                </div>
                <div className="sm:col-span-2"><label className="label" htmlFor="ad">{t("reg.address")}</label><input id="ad" required value={form.address} onChange={set("address")} className="input" /></div>
                <div><label className="label" htmlFor="pc">{t("reg.pincode")}</label><input id="pc" required inputMode="numeric" maxLength={6} value={form.pincode} onChange={(e) => setForm((f) => ({ ...f, pincode: e.target.value.replace(/\D/g, "") }))} className="input" /></div>
                <div><label className="label" htmlFor="pe">{t("reg.publicEmail")} <span className="font-normal text-soft">({t("common.optional")})</span></label><input id="pe" type="email" value={form.publicEmail} onChange={set("publicEmail")} className="input" /></div>
                <div className="sm:col-span-2"><label className="label" htmlFor="ws">{t("reg.website")} <span className="font-normal text-soft">({t("common.optional")})</span></label><input id="ws" type="url" value={form.websiteUrl} onChange={set("websiteUrl")} className="input" placeholder="https://" /></div>
                <div className="sm:col-span-2"><label className="label" htmlFor="ds">{t("reg.description")}</label><textarea id="ds" rows={3} value={form.description} onChange={set("description")} className="input resize-y" placeholder={t("reg.descriptionPh")} /></div>
              </motion.div>
            )}
            {step === 2 && (
              <motion.div key="s2" initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.25 }} className="space-y-5">
                <h2 className="font-display text-xl font-bold">{t("reg.mediaTitle")}</h2>
                <MediaUploader value={media} onChange={setMedia} />
                <div>
                  <label className="label" htmlFor="ml"><MapPin className="mr-1 inline h-4 w-4 text-primary" />{t("reg.mapLabel")} <span className="font-normal text-soft">({t("common.optional")})</span></label>
                  <input id="ml" value={form.mapLocation} onChange={set("mapLocation")} className="input" placeholder="26.4604, 83.5800" />
                  <p className="mt-1 text-xs text-soft">{t("reg.mapHint")}</p>
                </div>
                <div>
                  <h3 className="font-display text-lg font-bold">{t("reg.socials")}</h3>
                  <p className="mb-3 text-xs text-soft">{t("reg.socialsHint")}</p>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {([["facebook", "Facebook", "facebook.com/yourpage"], ["instagram", "Instagram", "@yourshop"], ["youtube", "YouTube", "@yourchannel"], ["x", "X (Twitter)", "@yourshop"], ["linkedin", "LinkedIn", "linkedin.com/company/…"]] as const).map(([k, label, ph]) => (
                      <div key={k}><label className="label" htmlFor={`so-${k}`}>{label}</label><input id={`so-${k}`} className="input" value={socials[k]} onChange={(e) => setSocials((v) => ({ ...v, [k]: e.target.value }))} placeholder={ph} /></div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex gap-3">
            {step > 1 && <button type="button" onClick={() => { setStep(1); setError(""); }} className="btn-ghost !py-3">{t("reg.back")}</button>}
            <button type="submit" disabled={loading || (step === 2 && uploading)} className="btn-primary flex-1 !py-3 text-base">
              {(loading || (step === 2 && uploading)) && <Loader2 className="h-4 w-4 animate-spin" />}{loading ? t("reg.creating") : btnLabel}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
