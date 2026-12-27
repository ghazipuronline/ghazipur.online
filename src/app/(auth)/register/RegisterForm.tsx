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
  const { t, locale } = useI18n();
  const router = useRouter();
  const isAdding = !!seller;
  const [media, setMedia] = useState<MediaEntry[]>([]);
  const [profile, setProfile] = useState<ProfilePhoto | null>(null);
  const [socials, setSocials] = useState({ facebook: "", instagram: "", youtube: "", x: "", linkedin: "" });
  const [form, setForm] = useState({
    ownerName: seller?.name ?? "", businessName: "", email: seller?.email ?? "", phone: seller?.phone ?? "", password: "", categorySlug: "", customCategory: "", address: "",
    pincode: adminListing ? defaultPincode : "", description: "", publicEmail: "", websiteUrl: "", localitySlug: "", customLocality: "", mapLocation: "",
  });
  const [otpStep, setOtpStep] = useState(false);
  const [location, setLocation] = useState("");
  const [addressOpen, setAddressOpen] = useState(false);
  const [locationOpen, setLocationOpen] = useState(false);
  const [emailCode, setEmailCode] = useState("");
  const [emailCodeSent, setEmailCodeSent] = useState(false);
  const [sendingCode, setSendingCode] = useState(false);
  const [submitted, setSubmitted] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const locationQuery = location.trim();
  const locations = localities.filter((loc) => (loc.label + " " + loc.slug + " " + loc.pincode).toLowerCase().includes(locationQuery.toLowerCase())).slice(0, 6);
  const addressText = form.address.trim();
  const addressPart = addressText.split(",").at(-1)?.trim().toLowerCase() ?? "";
  const addressSuggestions = addressPart.length < 2 ? [] : localities.filter((loc) => {
    const terms = [loc.label.toLowerCase(), loc.slug.toLowerCase().replaceAll("-", " "), loc.pincode].filter(Boolean);
    return terms.some((term) => term.includes(addressPart) || (term.length > 2 && addressPart.includes(term)));
  }).slice(0, 6);

  const useAddressSuggestion = (loc: Props["localities"][number]) => {
    setAddressOpen(false);
    setForm((f) => ({
      ...f,
      address: f.address.trim().toLowerCase() === addressPart && loc.label.toLowerCase().startsWith(addressPart)
        ? loc.label : f.address.trim(),
      localitySlug: loc.slug,
      customLocality: "",
      pincode: loc.pincode || f.pincode,
    }));
  };

  const mapQuery = [form.address, locationQuery, "Ghazipur", form.pincode].filter(Boolean).join(", ");

  const selectLocation = (label: string, slug: string, pincode?: string) => {
    setLocation(label);
    setLocationOpen(false);
    setForm((f) => ({ ...f, localitySlug: slug, customLocality: slug === "__new__" ? label : "", pincode: pincode || f.pincode }));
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
    if (uploading || (profile && !profile.id)) { setError(t("reg.uploadWait")); return; }
    if (adminListing && !profile?.id) { setError(t("reg.profileRequired")); return; }
    if (!adminListing && !isAdding && form.email.trim()) {
      setOtpStep(true);
      if (!emailCodeSent) await sendSignupCode();
      return;
    }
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
        setSubmitted(data.id);
        return;
      }
      if (!isAdding) {
        const login = await signIn("credentials", { email: form.email, password: form.password, redirect: false });
        if (login?.error) { router.push("/login?callbackUrl=" + encodeURIComponent("/listing-payment/" + data.id)); return; }
      }
      router.push("/listing-payment/" + encodeURIComponent(data.id));
      router.refresh();
    } catch { setError(t("reg.failed")); } finally { setLoading(false); }
  };

  if (submitted) {
    return (
      <div role="status" className="card space-y-3 p-6">
        <h1 className="text-2xl font-extrabold">{locale === "hi" ? "\u0932\u093f\u0938\u094d\u091f\u093f\u0902\u0917 \u0921\u094d\u0930\u093e\u092b\u094d\u091f \u0938\u0939\u0947\u091c\u0940 \u0917\u0908" : "Listing draft saved"}</h1>
        <p className="text-soft">{t(form.email.trim() ? "reg.signInWithCode" : "reg.submittedPhoneOnly")}</p>
        {form.email.trim() && <Link href={"/login?method=otp&callbackUrl=" + encodeURIComponent("/listing-payment/" + submitted)} className="btn-primary">{t("nav.signIn")}</Link>}
      </div>
    );
  }

  const btnLabel = adminListing ? "Publish listing" : isAdding ? t("reg.addSubmit") : t("reg.create");

  return (
    <div className={"card bg-surface/90 p-4 shadow-lift backdrop-blur-md sm:p-6" + (!adminListing && !isAdding ? " mx-auto max-w-xl" : "")}>
      <h1 className="text-3xl font-extrabold">{adminListing ? "Add listing" : isAdding ? t("reg.titleAdd") : t("reg.create")}</h1>
      {!adminListing && <p className="mt-1 text-sm text-soft">{isAdding ? t("reg.signedIn") : t("reg.sub")}</p>}

      {otpStep && (
        <form className="mt-5 max-w-lg space-y-4 rounded-2xl border border-line bg-surface p-5" onSubmit={(e) => { e.preventDefault(); if (emailCode.length === 6 && !loading && !sendingCode) void finish(); }}>
          <h2 className="text-xl font-extrabold">{locale === "hi" ? "ईमेल की पुष्टि करें" : "Verify your email"}</h2>
          <p className="break-words text-sm text-soft">{form.email}</p>
          {emailCodeSent && <label className="block"><span className="label">{t("login.codeLabel")}</span>
            <input className="input" autoComplete="one-time-code" autoFocus inputMode="numeric" pattern="[0-9]{6}" maxLength={6} value={emailCode} onChange={(e) => setEmailCode(e.target.value.replace(/\D/g, ""))} required />
          </label>}
          {error && <p role="alert" className="text-sm text-bad">{error}</p>}
          <div className="flex flex-wrap gap-2">
            <button type="submit" disabled={!emailCodeSent || emailCode.length !== 6 || loading || sendingCode} className="btn-primary">{t(loading ? "reg.creating" : "reg.create")}</button>
            <button type="button" disabled={loading || sendingCode} className="btn-ghost" onClick={sendSignupCode}>{t(sendingCode ? "login.sending" : emailCodeSent ? "login.resendCode" : "login.sendCode")}</button>
            <button type="button" disabled={loading || sendingCode} className="btn-ghost" onClick={() => { setOtpStep(false); setError(""); }}>{t("reg.back")}</button>
          </div>
        </form>
      )}
      <form onSubmit={submit} className={otpStep ? "hidden" : "mt-4 grid items-start gap-4" + (adminListing || isAdding ? " lg:grid-cols-2 lg:gap-x-6" : "")}>
        <section className={"grid min-w-0 items-end gap-x-3 gap-y-2.5" + (adminListing || isAdding ? " sm:grid-cols-2" : "")} aria-labelledby="register-business-details">
          <h2 id="register-business-details" className="font-display text-xl font-bold sm:col-span-2">{t("reg.step1")}</h2>
          <div><label className="label" htmlFor="bn">{t("reg.businessName")}</label><input id="bn" required value={form.businessName} onChange={set("businessName")} className="input" /></div>
          <div>
            <label className="label" htmlFor="ct">{t("reg.category")}</label>
            <select id="ct" required={adminListing} value={form.categorySlug} onChange={set("categorySlug")} className="input"><option value="" disabled={adminListing}>{t("reg.pickCategory")}</option>{categories.map((c) => <option key={c.slug} value={c.slug}>{c.label}</option>)}<option value="__new__">{t("reg.newCategory")}</option></select>
            {form.categorySlug === "__new__" && <input aria-label={t("reg.categoryName")} placeholder={t("reg.categoryName")} required minLength={2} maxLength={60} value={form.customCategory} onChange={set("customCategory")} className="input mt-2" />}
          </div>
          {adminListing && <div><label className="label" htmlFor="on">{t("reg.ownerName")}</label><input id="on" required value={form.ownerName} onChange={set("ownerName")} className="input" /></div>}
          {adminListing && <div><label className="label" htmlFor="pe">{t("reg.publicEmail")} <span className="font-normal text-soft">({t("common.optional")})</span></label><input id="pe" type="email" value={form.publicEmail} onChange={set("publicEmail")} className="input" /></div>}
          {!adminListing && <div><label className="label" htmlFor="em">{t("reg.email")} <span className="font-normal text-soft">({t("reg.publicContact")})</span></label><input id="em" type="email" required={!isAdding} readOnly={isAdding} value={form.email} disabled={loading || sendingCode} onChange={(e) => { set("email")(e); if (!e.target.value.trim()) setForm((f) => ({ ...f, password: "" })); setEmailCodeSent(false); setEmailCode(""); }} className="input read-only:opacity-70" /></div>}
          <div><label className="label" htmlFor="ph">{t("reg.phone")}</label><input id="ph" required readOnly={isAdding} inputMode="tel" value={form.phone} onChange={set("phone")} className="input read-only:opacity-70" placeholder="+91 98350 XXXXX" /></div>
          {adminListing && <>
          <div>
            <label className="label" htmlFor="lc">{t("reg.locality")}</label>
            <input id="lc" className="input" autoComplete="off" value={location}
              onFocus={() => setLocationOpen(true)}
              onKeyDown={(e) => { if (e.key === "Escape") setLocationOpen(false); }}
              onChange={(e) => {
                const value = e.target.value;
                setLocation(value);
                setLocationOpen(true);
                setForm((f) => ({ ...f, localitySlug: value.trim() ? "__new__" : "", customLocality: value }));
              }} />
            {locationOpen && locationQuery && (
              <ul className="mt-1 max-h-48 overflow-auto rounded-xl border border-line bg-surface">
                {locations.map((loc) => (
                  <li key={loc.slug}><button type="button" className="block w-full px-3 py-2 text-start text-sm hover:bg-surface2" onClick={() => selectLocation(loc.label, loc.slug, loc.pincode)}>{loc.label} {loc.pincode && <span className="text-soft">{loc.pincode}</span>}</button></li>
                ))}
                <li><button type="button" className="block w-full px-3 py-2 text-start text-sm text-primary hover:bg-surface2" onClick={() => selectLocation(locationQuery, "__new__")}>{t("reg.newLocality")} · {locationQuery}</button></li>
              </ul>
            )}
            {locationQuery && <a href={"https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(mapQuery)} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-primary"><MapPin className="h-4 w-4" aria-hidden="true" />{locale === "hi" ? "मैप पर देखें" : "Check on Google Maps"}</a>}
          </div>
          <div><label className="label" htmlFor="pc">{t("reg.pincode")}</label><input id="pc" required={adminListing} inputMode="numeric" maxLength={6} value={form.pincode} onChange={(e) => setForm((f) => ({ ...f, pincode: e.target.value.replace(/\D/g, "") }))} className="input" /></div>
          </>}
          <div className="sm:col-span-2">
            <label className="label" htmlFor="ad">{t("reg.address")}</label>
            <input id="ad" autoComplete={adminListing ? "street-address" : "off"} required={adminListing} value={form.address} className="input"
              onFocus={() => setAddressOpen(true)}
              onKeyDown={(e) => { if (e.key === "Escape") setAddressOpen(false); }}
              onChange={(e) => {
                if (adminListing) { set("address")(e); return; }
                const address = e.target.value;
                setAddressOpen(true);
                setForm((f) => ({ ...f, address, localitySlug: "", pincode: "" }));
              }} />
            {!adminListing && addressOpen && addressSuggestions.length > 0 && (
              <ul className="mt-1 max-h-48 overflow-auto rounded-xl border border-line bg-surface">
                {addressSuggestions.map((loc) => (
                  <li key={loc.slug}>
                    <button type="button" onClick={() => useAddressSuggestion(loc)} className="block w-full px-3 py-2 text-start hover:bg-surface2">
                      <span className="block text-sm font-semibold">{loc.label}</span>
                      <span className="block text-xs text-soft">{locale === "hi" ? "गाज़ीपुर, उत्तर प्रदेश" : "Ghazipur, Uttar Pradesh"}{loc.pincode && " · " + loc.pincode}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
            {!adminListing && addressText.length >= 2 && (
              <a href={"https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(mapQuery)} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-primary">
                <MapPin className="h-4 w-4" aria-hidden="true" />{locale === "hi" ? "मैप पर पता देखें" : "Check address on Google Maps"}
              </a>
            )}
          </div>
          <div className="sm:col-span-2">
            <label className="label" htmlFor="ml"><MapPin className="mr-1 inline h-4 w-4 text-primary" />{t("reg.mapLabel")} <span className="font-normal text-soft">({t("common.optional")})</span></label>
            <input id="ml" value={form.mapLocation} onChange={set("mapLocation")} className="input" placeholder="26.4604, 83.5800" />
            <p className="mt-1 text-xs text-soft">{t("reg.mapHint")}</p>
          </div>
          {adminListing && <div><label className="label" htmlFor="ws">{t("reg.website")} <span className="font-normal text-soft">({t("common.optional")})</span></label><input id="ws" type="url" value={form.websiteUrl} onChange={set("websiteUrl")} className="input" placeholder="https://" /></div>}
          {!adminListing && !isAdding && form.email.trim() && <div className="sm:col-span-2"><label className="label" htmlFor="pw">{t("reg.password")}</label><PasswordInput id="pw" minLength={8} autoComplete="new-password" value={form.password} onChange={set("password")} /></div>}
          <div className="sm:col-span-2"><label className="label" htmlFor="ds">{t("reg.description")}</label><textarea id="ds" rows={2} value={form.description} onChange={set("description")} className="input resize-y" placeholder={t("reg.descriptionPh")} /></div>
        </section>
        {(adminListing || isAdding) && <section className="min-w-0 space-y-3 border-t border-line pt-3 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
          {(adminListing || isAdding) && <>
          <h2 className="font-display text-xl font-bold">{t("reg.mediaTitle")}</h2>
          <div className="grid items-start gap-3 sm:grid-cols-2">
            <ProfilePhotoPicker value={profile} onChange={setProfile} compact />
            <MediaUploader value={media} onChange={setMedia} compact />
          </div>
          </>}
          {adminListing && (
          <div>
            <h3 className="font-display text-lg font-bold">{t("reg.socials")}</h3>
            <p className="mb-2 text-xs text-soft">{t("reg.socialsHint")}</p>
            <div className="grid gap-3 sm:grid-cols-2">
              {([["facebook", "Facebook", "facebook.com/yourpage"], ["instagram", "Instagram", "@yourshop"], ["youtube", "YouTube", "@yourchannel"], ["x", locale === "hi" ? "\u091f\u094d\u0935\u093f\u091f\u0930 / X" : "Twitter / X", "@yourshop"]] as const).map(([k, label, ph]) => (
                <div key={k}><label className="label" htmlFor={`so-${k}`}>{label}</label><input id={`so-${k}`} className="input" value={socials[k]} onChange={(e) => setSocials((v) => ({ ...v, [k]: e.target.value }))} placeholder={ph} /></div>
              ))}
            </div>
          </div>
          )}
        </section>}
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
