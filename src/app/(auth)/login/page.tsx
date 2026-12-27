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
  const [method, setMethod] = useState<"password" | "otp" | "reset">(() => params.get("method") === "otp" ? "otp" : "password");
  const [resetDone, setResetDone] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const cb = params.get("callbackUrl");
  const safeCb = cb && cb.startsWith("/") && !cb.startsWith("//") ? cb : null;

  const requestCode = async (purpose: "LOGIN" | "RESET") => {
    const response = await fetch("/api/otp/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, purpose }),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || t("login.codeFailed"));
    setOtpSent(true);
    toast(t("login.codeIfEligible"));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      if (method === "reset") {
        const response = await fetch("/api/otp/reset", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, code: otp, password }),
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || t("login.invalidCode"));
        changeMethod("password");
        setResetDone(true);
        return;
      }
      const res = await signIn("credentials", {
        email, ...(method === "password" ? { password } : {}),
        ...(method === "otp" ? { otp } : {}), redirect: false,
      });
      if (!res?.ok || res.error) {
        setError(method === "otp" ? t("login.invalidCode") : t("login.invalid"));
        return;
      }
      const session = await getSession();
      const role = (session?.user as { role?: string } | undefined)?.role;
      const staff = role === "SUPER_ADMIN" || role === "STAFF" || role === "SEO_OPERATOR";
      router.push(safeCb || (staff ? "/admin" : "/dashboard"));
      router.refresh();
    } catch (error) {
      setError(error instanceof Error ? error.message : t("login.codeFailed"));
    } finally {
      setLoading(false);
    }
  };

  const sendLoginCode = async () => {
    setLoading(true);
    setError("");
    try {
      await requestCode(method === "reset" ? "RESET" : "LOGIN");
    } catch (error) {
      setError(error instanceof Error ? error.message : t("login.codeFailed"));
    } finally {
      setLoading(false);
    }
  };

  function changeMethod(next: typeof method) {
    setMethod(next);
    setPassword("");
    setOtp("");
    setOtpSent(false);
    setResetDone(false);
    setError("");
  }

  const tab = (m: "password" | "otp", label: string, Icon: typeof KeyRound) => (
    <button type="button" onClick={() => changeMethod(m)} disabled={loading} aria-pressed={method === m}
      className={`flex items-center justify-center gap-2 rounded-full py-2 text-sm font-semibold transition ${method === m ? "bg-surface text-ink shadow-sm" : "text-soft hover:text-ink"}`}>
      <Icon className="h-4 w-4" />{label}
    </button>
  );

  return (
    <div className="card bg-surface/90 p-6 shadow-lift backdrop-blur-md sm:p-8">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-3xl font-extrabold text-brand">{t(method === "reset" ? "login.forgotPassword" : "login.title")}</h1>
        <Link href="/" aria-label={t("login.close")} className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-line text-soft transition hover:bg-surface2 hover:text-ink">
          <X className="h-5 w-5" aria-hidden="true" />
        </Link>
      </div>
      <p className="mt-1 text-sm text-soft">{t(method === "reset" ? "login.resetIntro" : "login.sub")}</p>
      {resetDone && <p role="status" className="mt-4 text-sm text-ok">{t("login.passwordChanged")}</p>}
      <div className="mt-6 grid grid-cols-2 gap-1 rounded-full bg-surface2 p-1">
        {tab("password", t("login.password"), KeyRound)}
        {tab("otp", t("login.otp"), Mail)}
      </div>
      {error && <div role="alert" className="mt-4 rounded-xl bg-bad/10 p-3 text-sm text-bad">{error}</div>}
      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <div>
          <label className="label" htmlFor="email">{t("login.email")}</label>
          <input id="email" type="email" required autoComplete="email" value={email} disabled={loading} onChange={(e) => { setEmail(e.target.value); setOtpSent(false); setOtp(""); }} className="input" placeholder="name@example.com" />
        </div>
        {(method === "password" || (method === "reset" && otpSent)) && (
          <div>
            <label className="label" htmlFor="pw">{t(method === "reset" ? "login.newPassword" : "login.password")}</label>
            <PasswordInput id="pw" required minLength={method === "reset" ? 8 : undefined} maxLength={100} disabled={loading} autoComplete={method === "reset" ? "new-password" : "current-password"} value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
        )}
        {(method !== "password") && (
          <>
            {otpSent && (
              <div>
                <label className="label" htmlFor="otp">{t("login.codeLabel")}</label>
                <input id="otp" inputMode="numeric" autoComplete="one-time-code" maxLength={6} pattern="[0-9]{6}" required disabled={loading} value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))} className="input text-center font-display text-2xl tracking-[.5em]" />
              </div>
            )}
            <button type="button" onClick={sendLoginCode} disabled={loading || !email} className="btn-ghost w-full">
              {loading ? t("login.sending") : otpSent ? t("login.resendCode") : t("login.sendCode")}
            </button>
          </>
        )}
        <button type="submit" disabled={loading || ((method !== "password") && (!otpSent || otp.length !== 6))} className="btn-primary w-full !py-3 text-base">
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}
          {t(method === "reset" ? "login.resetPassword" : method === "otp" ? "login.submitCode" : "login.submit")}
        </button>
      </form>
      <div className="mt-6 grid gap-2 text-center">
        <button type="button" disabled={loading} onClick={() => changeMethod(method === "reset" ? "password" : "reset")} className="text-sm font-semibold text-primary hover:underline">
          {t(method === "reset" ? "nav.signIn" : "login.forgotPassword")}
        </button>
        <p className="text-sm text-soft">{t("login.newHere")}</p>
        <Link href="/register" className="btn-ghost w-full">{t("login.createProfile")}</Link>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="grid w-full place-items-center px-4 py-8 sm:px-6">
      <div className="w-full max-w-lg">
        <Suspense fallback={<div className="card skeleton h-96" />}><LoginForm /></Suspense>
      </div>
    </div>
  );
}
