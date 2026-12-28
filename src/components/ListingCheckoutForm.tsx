"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import type { ListingCheckout } from "@/models/Business";

type Quote = { checkout: ListingCheckout; qr?: string; upi?: string };
const money = (paise: number) => (paise / 100).toLocaleString("en-IN", { style: "currency", currency: "INR" });

export default function ListingCheckoutForm({ id, initial, basePaise }: { id: string; initial?: ListingCheckout; basePaise: number }) {
  const [quote, setQuote] = useState<Quote | null>(initial ? { checkout: initial } : null);
  const [code, setCode] = useState("");
  const [utr, setUtr] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const checkout = quote?.checkout;
  const confirmed = checkout?.status === "VERIFIED" || checkout?.status === "WAIVED";
  const pending = checkout?.status === "PENDING_VERIFICATION";
  const canApplyCoupon = !checkout || (checkout.status === "AWAITING_PAYMENT" && !checkout.coupon);

  async function submit(event: FormEvent, action: "quote" | "proof") {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      let screenshot = "";
      if (action === "proof" && file) {
        if (file.size > 1_000_000) throw new Error("Use a screenshot under 1 MB.");
        screenshot = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result));
          reader.onerror = () => reject(new Error("Could not read the screenshot."));
          reader.readAsDataURL(file);
        });
      }
      const body = action === "quote" ? { action, id, code } : { action, id, utr, screenshot };
      const response = await fetch("/api/listing-payment", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not continue.");
      if (action === "quote") { setQuote(data); setCode(""); }
      else if (checkout) setQuote({ checkout: { ...checkout, status: "PENDING_VERIFICATION" } });
    } catch (issue) {
      setError(issue instanceof Error ? issue.message : "Could not continue.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="rounded-2xl bg-surface2 p-4">
        <p className="text-sm text-soft">Order ID <span className="font-mono">{id}</span></p>
        <p className="mt-2 text-sm text-soft">Package price {money(checkout?.basePaise ?? basePaise)}</p>
        {checkout?.coupon && <p className="text-sm text-soft">Coupon applied {checkout.coupon}</p>}
        <p className="mt-1 text-2xl font-extrabold">Payable {money(checkout?.payablePaise ?? basePaise)}</p>
      </div>
      {error && <p role="alert" className="rounded-xl bg-bad/10 p-3 text-bad">{error}</p>}
      {confirmed || pending || checkout?.status === "REJECTED" ? (
        <>
          <p role="status" className="font-semibold">{pending ? "Payment verification pending." : checkout?.status === "REJECTED" ? "Payment proof was rejected. Contact support for help." : "Your listing has been sent for admin review."}</p>
          <Link href={"/dashboard?welcome=" + id} className="btn-primary">Open dashboard</Link>
        </>
      ) : !quote?.qr ? (
        <form className="space-y-3" onSubmit={(event) => submit(event, "quote")}>
          {canApplyCoupon && <label className="block"><span className="label">Coupon code (optional)</span>
            <input className="input uppercase" maxLength={32} value={code} onChange={(e) => setCode(e.target.value)} placeholder="Enter coupon code" />
          </label>}
          {checkout?.status === "PROOF_REQUESTED" && <p className="text-sm text-warn">Admin requested new payment proof.</p>}
          <button disabled={busy} className="btn-primary">{busy ? "Please wait?" : checkout ? "Show payment details" : "Continue to payment"}</button>
        </form>
      ) : (
        <>
          {canApplyCoupon && (
            <form className="space-y-2" onSubmit={(event) => submit(event, "quote")}>
              <label className="block"><span className="label">Coupon code (optional)</span>
                <input className="input uppercase" maxLength={32} value={code} onChange={(e) => setCode(e.target.value)} placeholder="Enter coupon code" />
              </label>
              <button className="btn-ghost" disabled={busy || !code.trim()}>Apply coupon before paying</button>
            </form>
          )}
          <div className="space-y-3 text-center">
            <h2 className="text-xl font-bold">Pay by UPI</h2>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={quote.qr} alt="UPI QR for this order" width={320} height={320} className="mx-auto h-56 w-56 rounded-xl bg-white" />
            <p className="text-sm">8005056531@ptyes</p>
            <a href={quote.upi} className="btn-ghost">Open UPI app</a>
          </div>
          <form className="space-y-3 border-t border-line pt-4" onSubmit={(event) => submit(event, "proof")}>
            <p className="text-sm text-soft">After paying, enter the 12-digit UTR. Your listing will go to review once admin verifies the payment.</p>
            <label className="block"><span className="label">12-digit UTR</span><input className="input" inputMode="numeric" pattern="[0-9]{12}" maxLength={12} required value={utr} onChange={(e) => setUtr(e.target.value.replace(/\D/g, ""))} /></label>
            <label className="block"><span className="label">Payment screenshot (up to 1 MB)</span><input className="input" type="file" accept="image/png,image/jpeg,image/webp" onChange={(e) => setFile(e.target.files?.[0] ?? null)} /></label>
            <button className="btn-primary" disabled={busy || utr.length !== 12}>{busy ? "Submitting?" : "Submit payment proof"}</button>
          </form>
        </>
      )}
    </div>
  );
}
