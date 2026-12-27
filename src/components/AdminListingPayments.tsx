"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import type { ListingCheckout } from "@/models/Business";

type Coupon = { code: string; discount: number; limit: number; used: number; active: boolean; expiresAt: string | null };
type Order = { id: string; name: string; checkout: ListingCheckout };

export default function AdminListingPayments({ orders, coupons }: { orders: Order[]; coupons: Coupon[] }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [editing, setEditing] = useState<Coupon | null>(null);

  async function save(body: Record<string, unknown>) {
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/listing-payment", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
      });
      const data = await response.json();
      setMessage(response.ok ? "Saved." : data.error || "Could not save.");
      if (response.ok) router.refresh();
    } catch {
      setMessage("Could not save. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  function saveCoupon(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const expiresAt = String(form.get("expiresAt") || "");
    void save({
      action: "coupon", code: String(form.get("code")), discount: Number(form.get("discount")),
      limit: Number(form.get("limit")), expiresAt: expiresAt ? new Date(expiresAt + "T23:59:59+05:30").toISOString() : null,
      active: form.has("active"),
    });
  }

  return (
    <div className="space-y-6">
      {message && <p role="status" className="card p-3">{message}</p>}
      <section className="card space-y-4 p-5">
        <h2 className="text-xl font-bold">Payments</h2>
        <p className="text-sm text-soft">Match the UTR and amount against your UPI or bank statement before verifying.</p>
        {orders.length === 0 && <p className="text-soft">No payment orders yet.</p>}
        {orders.map(({ id, name, checkout }) => (
          <article key={id} className="space-y-2 rounded-xl border border-line p-4">
            <h3 className="font-bold">{name}</h3>
            <p className="break-words text-sm text-soft">{id} ? {checkout.status.replaceAll("_", " ").toLowerCase()}</p>
            <p className="text-sm">Amount ?{(checkout.payablePaise / 100).toFixed(2)} {checkout.coupon && "? Coupon " + checkout.coupon}</p>
            {checkout.utr && <p className="text-sm">UTR {checkout.utr}</p>}
            {checkout.hasScreenshot && (
              <a className="inline-block text-sm font-semibold text-primary underline" href={"/api/listing-payment?proof=" + id} target="_blank" rel="noopener noreferrer">View payment screenshot</a>
            )}
            {checkout.status === "PENDING_VERIFICATION" && <div className="flex flex-wrap gap-2">
              <button type="button" disabled={busy || !/^[0-9]{12}$/.test(checkout.utr ?? "")} onClick={() => save({ action: "verify", id })} className="btn-primary">Verify payment</button>
              <button type="button" disabled={busy} onClick={() => save({ action: "request-proof", id })} className="btn-ghost">Request new proof</button>
              <button type="button" disabled={busy} onClick={() => save({ action: "reject", id })} className="btn-ghost text-bad">Reject</button>
            </div>}
          </article>
        ))}
      </section>
      <section className="card space-y-4 p-5">
        <h2 className="text-xl font-bold">Coupons</h2>
        <form key={editing?.code ?? "new"} onSubmit={saveCoupon} className="grid gap-3 sm:grid-cols-2">
          <label><span className="label">Coupon code</span><input name="code" required maxLength={32} defaultValue={editing?.code} readOnly={!!editing} className="input uppercase" /></label>
          <label><span className="label">Discount</span><select name="discount" defaultValue={editing?.discount ?? 10} className="input">{[10, 20, 50, 100].map((value) => <option key={value} value={value}>{value}%</option>)}</select></label>
          <label><span className="label">Usage limit</span><input name="limit" required type="number" min={1} max={10000} defaultValue={editing?.limit ?? 1} className="input" /></label>
          <label><span className="label">Expiry date (optional)</span><input name="expiresAt" type="date" defaultValue={editing?.expiresAt?.slice(0, 10)} className="input" /></label>
          <label className="flex items-center gap-2"><input name="active" type="checkbox" defaultChecked={editing?.active ?? true} /> Enabled</label>
          <div className="flex gap-2">
            <button type="submit" disabled={busy} className="btn-primary">Save coupon</button>
            {editing && <button type="button" onClick={() => setEditing(null)} className="btn-ghost">New coupon</button>}
          </div>
        </form>
        {coupons.map((coupon) => (
          <div key={coupon.code} className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3">
            <p className="text-sm"><strong>{coupon.code}</strong> ? {coupon.discount}% ? {coupon.used}/{coupon.limit} used ? {coupon.active ? "Enabled" : "Disabled"}</p>
            <button type="button" onClick={() => setEditing(coupon)} className="btn-ghost">Edit</button>
          </div>
        ))}
      </section>
    </div>
  );
}
