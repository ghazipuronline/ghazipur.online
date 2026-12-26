"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { Loader2, MapPin } from "lucide-react";
import PasswordInput from "@/components/PasswordInput";
import { useI18n } from "@/components/I18nProvider";
import type { MediaEntry } from "@/components/MediaUploader";
import ProfilePhotoPicker, { type ProfilePhoto } from "@/components/ProfilePhotoPicker";

const MediaUploader = dynamic(() => import("@/components/MediaUploader"));

interface Props {
  categories: { slug: string; label: string }[];
  localities: { slug: string; label: string; pincode: string }[];
  defaultPincode: string;
  adminListing?: boolean;
  seller?: { name: string; email: string; phone: string };
}

export default function RegisterForm({ categories, localities, defaultPincode, adminListing = false, seller }: Props) {
  const { t } = useI18n();
  const router = useRouter();
  const isAdding = !!seller;
  const [media, setMedia] = useState<MediaEntry[]>([]);
  const [profile, setProfile] = useState<ProfilePhoto | null>(null);
  const [socials, setSocials] = useState({ facebook: "", instagram: "", youtube: "", x: "", linkedin: "" });
  const [form, setForm] = useState({
    ownerName: seller?.name ?? "", businessName: "", email: seller?.email ?? "", phone: seller?.phone ?? "", password: "", categorySlug: "", customCategory: "", address: "",
    pincode: adminListing ? defaultPincode : "", description: "", publicEmail: "", websiteUrl: "", localitySlug: "", customLocality: "", mapLocation: "",
  });
  const [emailCode, setEmailCode] = useState("");
  const [emailCodeSent, setEmailCodeSent] = useState(false);
  const [sendingCode, setSendingCode] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const onLocality = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const loc = localities.find((l) => l.slug === e.target.value);
    setForm((f) => ({ ...f, localitySlug: e.target.value, pincode: loc?.pincode || f.pincode }));
  };

  const ready = media.filter((m) => m.url);
  const uploading = media.some((m) => !m.url && !m.error);

  const sendSignupCode = async () => {
    setSendingCode(true);
    setError("");
    try {
      const response = await fetch("/api/otp/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: form.email, purpose: "REGISTER" }),
      });
      const data = await response.json();
      if (!response.ok) { setError(data.error || t("login.codeFailed")); return; }
      setEmailCodeSent(true);
      setEmailCode("");
    } catch {
      setError(t("login.codeFailed"));
    } finally {
      setSendingCode(false);
    }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (loading || sendingCode) return;
    if (!adminListing && !isAdding && form.email.trim() && emailCode.length !== 6) {
      setError(t("login.invalidCode"));
      return;
    }
    if (uploading || (profile && !profile.id)) { setError(t("reg.uploadWait")); return; }
    if (adminListing && !profile?.id) { setError(t("reg.profileRequired")); return; }
    await finish();
  };

  const finish = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/seller/register", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...form, emailCode, adminListing, mediaIds: ready.map((m) => m.id), profilePhotoId: profile?.id, socials }) });
      const data = await res.json();
      if (!res.ok) { setError(data.error || t("reg.failed")); return; }
      if (adminListing) {
        router.push("/admin/listings");
        router.refresh();
        return;
      }
      if (!isAdding && (!form.email.trim() || !form.password)) {
        setSubmitted(true);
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

  if (submitted) {
    return (
      <div role="status" className="card space-y-3 p-6">
        <h1 className="text-2xl font-extrabold">{t("reg.submitted")}</h1>
        <p className="text-soft">{t(form.email.trim() ? "reg.signInWithCode" : "reg.submittedPhoneOnly")}</p>
        {form.email.trim() && <Link href="/login" className="btn-primary">{t("nav.signIn")}</Link>}
      </div>
    );
  }

  const btnLabel = adminListing ? "Publish listing" : isAdding ? t("reg.addSubmit") : t("reg.create");

  return (
    <div className="card bg-surface/90 p-4 shadow-lift backdrop-blur-md sm:p-6">
      <h1 className="text-3xl font-extrabold">{adminListing ? "Add listing" : isAdding ? t("reg.titleAdd") : t("reg.create")}</h1>
      {!adminListing && <p className="mt-1 text-sm text-soft">{isAdding ? t("reg.signedIn") : t("reg.sub")}</p>}

      <form onSubmit={submit} className="mt-4 grid items-start gap-4 lg:grid-cols-2 lg:gap-x-6">
        <section className="grid min-w-0 items-end gap-x-3 gap-y-2.5 sm:grid-cols-2" aria-labelledby="register-business-details">
          <h2 id="register-business-details" className="font-display text-xl font-bold sm:col-span-2">{t("reg.step1")}</h2>
          <div><label className="label" htmlFor="bn">{t("reg.businessName")}</label><input id="bn" required value={form.businessName} onChange={set("businessName")} className="input" /></div>
          <div>
            <label className="label" htmlFor="ct">{t("reg.category")}</label>
            <select id="ct" required={adminListing} value={form.categorySlug} onChange={set("categorySlug")} className="input"><option value="" disabled={adminListing}>{t("reg.pickCategory")}</option>{categories.map((c) => <option key={c.slug} value={c.slug}>{c.label}</option>)}<option value="__new__">{t("reg.newCategory")}</option></select>
            {form.categorySlug === "__new__" && <input aria-label={t("reg.categoryName")} placeholder={t("reg.categoryName")} required minLength={2} maxLength={60} value={form.customCategory} onChange={set("customCategory")} className="input mt-2" />}
          </div>
          {adminListing && <div><label className="label" htmlFor="on">{t("reg.ownerName")}</label><input id="on" required value={form.ownerName} onChange={set("ownerName")} className="input" /></div>}
          {adminListing && <div><label className="label" htmlFor="pe">{t("reg.publicEmail")} <span className="font-normal text-soft">({t("common.optional")})</span></label><input id="pe" type="email" value={form.publicEmail} onChange={set("publicEmail")} className="input" /></div>}
          {!adminListing && <div><label className="label" htmlFor="em">{t("reg.email")} <span className="font-normal text-soft">({t("reg.publicContact")})</span></label><input id="em" type="email" readOnly={isAdding} value={form.email} disabled={loading || sendingCode} onChange={(e) => { set("email")(e); if (!e.target.value.trim()) setForm((f) => ({ ...f, password: "" })); setEmailCodeSent(false); setEmailCode(""); }} className="input read-only:opacity-70" /></div>}
          {!adminListing && !isAdding && form.email.trim() && (
            <div className="space-y-2 sm:col-span-2">
              <button type="button" className="btn-ghost" disabled={loading || sendingCode} onClick={sendSignupCode}>
                {t(sendingCode ? "login.sending" : emailCodeSent ? "login.resendCode" : "login.sendCode")}
              </button>
              {emailCodeSent && <div>
                <label className="label" htmlFor="signup-otp">{t("login.codeLabel")}</label>
                <input id="signup-otp" className="input" autoComplete="one-time-code" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} value={emailCode} onChange={(e) => setEmailCode(e.target.value.replace(/\D/g, ""))} required />
              </div>}
            </div>
          )}
          <div><label className="label" htmlFor="ph">{t("reg.phone")}</label><input id="ph" required readOnly={isAdding} inputMode="tel" value={form.phone} onChange={set("phone")} className="input read-only:opacity-70" placeholder="+91 98350 XXXXX" /></div>
          <div>
            <label className="label" htmlFor="lc">{t("reg.locality")}</label>
            <select id="lc" value={form.localitySlug} onChange={onLocality} className="input"><option value="">{t("reg.pickLocality")}</option>{localities.map((l) => <option key={l.slug} value={l.slug}>{l.label}</option>)}<option value="__new__">{t("reg.newLocality")}</option></select>
            {form.localitySlug === "__new__" && <input aria-label={t("reg.localityName")} placeholder={t("reg.localityName")} required minLength={2} maxLength={80} value={form.customLocality} onChange={set("customLocality")} className="input mt-2" />}
          </div>
          <div><label className="label" htmlFor="pc">{t("reg.pincode")}</label><input id="pc" required={adminListing} inputMode="numeric" maxLength={6} value={form.pincode} onChange={(e) => setForm((f) => ({ ...f, pincode: e.target.value.replace(/\D/g, "") }))} className="input" /></div>
          <div><label className="label" htmlFor="ad">{t("reg.address")}</label><input id="ad" required={adminListing} value={form.address} onChange={set("address")} className="input" /></div>
          <div><label className="label" htmlFor="ws">{t("reg.website")} <span className="font-normal text-soft">({t("common.optional")})</span></label><input id="ws" type="url" value={form.websiteUrl} onChange={set("websiteUrl")} className="input" placeholder="https://" /></div>
          {!adminListing && !isAdding && form.email.trim() && <div className="sm:col-span-2"><label className="label" htmlFor="pw">{t("reg.password")}</label><PasswordInput id="pw" minLength={8} autoComplete="new-password" value={form.password} onChange={set("password")} /></div>}
          <div className="sm:col-span-2"><label className="label" htmlFor="ds">{t("reg.description")}</label><textarea id="ds" rows={2} value={form.description} onChange={set("description")} className="input resize-y" placeholder={t("reg.descriptionPh")} /></div>
        </section>
        <section className="min-w-0 space-y-3 border-t border-line pt-3 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
          <h2 className="font-display text-xl font-bold">{t("reg.mediaTitle")}</h2>
          <div className="grid items-start gap-3 sm:grid-cols-2">
            <ProfilePhotoPicker value={profile} onChange={setProfile} compact />
            <MediaUploader value={media} onChange={setMedia} compact />
          </div>
          <div>
            <label className="label" htmlFor="ml"><MapPin className="mr-1 inline h-4 w-4 text-primary" />{t("reg.mapLabel")} <span className="font-normal text-soft">({t("common.optional")})</span></label>
            <input id="ml" value={form.mapLocation} onChange={set("mapLocation")} className="input" placeholder="26.4604, 83.5800" />
            <p className="mt-1 text-xs text-soft">{t("reg.mapHint")}</p>
          </div>
          <div>
            <h3 className="font-display text-lg font-bold">{t("reg.socials")}</h3>
            <p className="mb-2 text-xs text-soft">{t("reg.socialsHint")}</p>
            <div className="grid gap-3 sm:grid-cols-2">
              {([["facebook", "Facebook", "facebook.com/yourpage"], ["instagram", "Instagram", "@yourshop"], ["youtube", "YouTube", "@yourchannel"], ["x", "X (Twitter)", "@yourshop"], ["linkedin", "LinkedIn", "linkedin.com/company/…"]] as const).filter(([key]) => adminListing || key !== "linkedin").map(([k, label, ph]) => (
                <div key={k}><label className="label" htmlFor={`so-${k}`}>{label}</label><input id={`so-${k}`} className="input" value={socials[k]} onChange={(e) => setSocials((v) => ({ ...v, [k]: e.target.value }))} placeholder={ph} /></div>
              ))}
            </div>
          </div>
        </section>
        {error && <div role="alert" className="rounded-xl bg-bad/10 p-3 text-sm text-bad lg:col-span-2">{error}</div>}
        <div className="flex lg:col-span-2 lg:justify-end">
          <button type="submit" disabled={loading || uploading || sendingCode} className="btn-primary w-full !py-3 text-base lg:w-auto lg:min-w-52">
            {(loading || uploading) && <Loader2 className="h-4 w-4 animate-spin" />}{loading ? t("reg.creating") : btnLabel}
          </button>
        </div>
      </form>
      {!adminListing && !isAdding && (
        <p className="mt-4 text-center text-sm">
          <Link href="/login" className="font-semibold text-primary hover:underline">{t("nav.signIn")}</Link>
        </p>
      )}
    </div>
  );
}
