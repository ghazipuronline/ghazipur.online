"use client";

import type { FormEvent } from "react";
import { Send } from "lucide-react";

export default function MiniSiteContactForm({ number, name, hi }: { number: string; name: string; hi: boolean }) {
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const value = (key: string) => String(form.get(key) ?? "").trim();
    const message = [
      `Hello ${name}, I have an enquiry.`, "",
      `Name: ${value("name")}`, `Phone: ${value("phone")}`,
      value("email") ? `Email: ${value("email")}` : "",
      "", value("message"),
    ].filter(Boolean).join("\n");
    window.open(`https://wa.me/${number}?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <label><span className="label">{hi ? "नाम" : "Name"}</span><input name="name" required maxLength={80} autoComplete="name" className="input" /></label>
        <label><span className="label">{hi ? "फ़ोन" : "Phone"}</span><input name="phone" required type="tel" maxLength={24} autoComplete="tel" className="input" /></label>
      </div>
      <label className="block"><span className="label">{hi ? "ईमेल" : "Email (optional)"}</span><input name="email" type="email" maxLength={254} autoComplete="email" className="input" /></label>
      <label className="block"><span className="label">{hi ? "संदेश" : "Message"}</span><textarea name="message" required className="input resize-y" rows={4} maxLength={1500} /></label>
      <button type="submit" className="btn-primary w-full"><Send className="h-4 w-4" aria-hidden="true" />{hi ? "WhatsApp खोलें" : "Continue to WhatsApp"}</button>
      <p className="text-xs text-soft">{hi ? "WhatsApp में Send दबाएँ।" : "Review the message in WhatsApp, then tap Send."}</p>
    </form>
  );
}
