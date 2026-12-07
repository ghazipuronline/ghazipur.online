"use client";

import { Suspense, useState } from "react";
import { getSession, signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { KeyRound, Loader2, Mail, X } from "lucide-react";
import PasswordInput from "@/components/PasswordInput";
import { useI18n } from "@/components/I18nProvider";
import { useToast } from "@/components/Toast";

function LoginForm() {
  const { t } = useI18n();
  const toast = useToast();
  const router = useRouter();
  const params = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [method, setMethod] = useState<"password" | "otp">("password");
  const [otpSent, setOtpSent] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const cb = params.get("callbackUrl");
  const safeCb = cb && cb.startsWith("/") && !cb.startsWith("//") ? cb : null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    const res = await signIn("credentials", { email, ...(method === "otp" ? { otp } : { password }), redirect: false });
    if (res?.error) {
      setLoading(false);
      setError(method === "otp" ? t("login.invalidCode") : t("login.invalid"));
      return;
    }
    const session = await getSession();
    const role = (session?.user as { role?: string } | undefined)?.role;
    const staff = role === "SUPER_ADMIN" || role === "STAFF" || role === "SEO_OPERATOR";
    const intentSell = params.get("intent") === "sell";
    router.push(safeCb || (staff ? "/admin" : intentSell ? "/register" : "/dashboard"));
    router.refresh();
  };

  const sendLoginCode = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/otp/send", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, purpose: "LOGIN" }) });
      const data = await response.json();
      if (!response.ok) setError(data.error || t("login.codeFailed"));
      else { setOtpSent(true); toast(t("login.codeSent")); }
    } catch { setError(t("login.codeFailed")); }
    finally { setLoading(false); }
  };

  const tab = (m: "password" | "otp", label: string, Icon: typeof KeyRound) => (
    <button type="button" onClick={() => { setMethod(m); setError(""); }} aria-pressed={method === m}
      className={`flex items-center justify-center gap-2 rounded-full py-2 text-sm font-semibold transition ${method === m ? "bg-surface text-ink shadow-sm" : "text-soft hover:text-ink"}`}>
      <Icon className="h-4 w-4" />{label}
    </button>
  );

  return (
    <div className="card p-6 shadow-lift sm:p-8">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-3xl font-extrabold text-brand">{t("login.title")}</h1>
        <Link href="/" aria-label={t("login.close")} className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-line text-soft transition hover:bg-surface2 hover:text-ink">
          <X className="h-5 w-5" aria-hidden="true" />
        </Link>
      </div>
      <p className="mt-1 text-sm text-soft">{t("login.sub")}</p>
      <div className="mt-6 grid grid-cols-2 gap-1 rounded-full bg-surface2 p-1">
        {tab("password", t("login.password"), KeyRound)}
        {tab("otp", t("login.otp"), Mail)}
      </div>
      {error && <div role="alert" className="mt-4 rounded-xl bg-bad/10 p-3 text-sm text-bad">{error}</div>}
      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <div>
          <label className="label" htmlFor="email">{t("login.email")}</label>
          <input id="email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className="input" placeholder="name@example.com" />
        </div>
        {method === "password" ? (
          <div>
            <label className="label" htmlFor="pw">{t("login.password")}</label>
            <PasswordInput id="pw" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder={t("login.passwordPh")} />
          </div>
        ) : (
          <>
            {otpSent && (
              <div>
                <label className="label" htmlFor="otp">{t("login.codeLabel")}</label>
                <input id="otp" inputMode="numeric" autoComplete="one-time-code" maxLength={6} required value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))} className="input text-center font-display text-2xl tracking-[.5em]" placeholder="••••••" />
              </div>
            )}
            <button type="button" onClick={sendLoginCode} disabled={loading || !email} className="btn-ghost w-full">
              {loading ? t("login.sending") : otpSent ? t("login.resendCode") : t("login.sendCode")}
            </button>
          </>
        )}
        <button type="submit" disabled={loading || (method === "otp" && !otpSent)} className="btn-primary w-full !py-3 text-base">
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}
          {loading ? t("login.signingIn") : method === "otp" ? t("login.submitCode") : t("login.submit")}
        </button>
      </form>
      <p className="mt-6 text-center text-sm text-soft">{t("login.newHere")} <Link href="/register" className="font-semibold text-primary hover:underline">{t("login.createProfile")}</Link></p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="mx-auto grid min-h-[calc(100dvh-68px)] w-full max-w-lg content-center px-4 py-8 sm:px-6">
      <Suspense fallback={<div className="card skeleton h-96" />}><LoginForm /></Suspense>
    </div>
  );
}
