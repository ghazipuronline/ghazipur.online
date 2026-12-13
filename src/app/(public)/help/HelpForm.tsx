"use client";

import { useState } from "react";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import { useI18n } from "@/components/I18nProvider";

export default function HelpForm({ topics, web3FormsKey }: { topics: string[]; web3FormsKey?: string }) {
  const { t } = useI18n();
  const [f, setF] = useState({ name: "", email: "", phone: "", topic: topics[0] || "General", message: "" });
  const [customTopic, setCustomTopic] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const [error, setError] = useState("");
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (state === "busy") return;
    const topic = f.topic === "__other__" ? customTopic.trim() : f.topic;
    if (!topic) { setError(t("help.customTopic")); return; }
    const message = { ...f, topic };
    setError(""); setState("busy");
    try {
      const res = await fetch("/api/support", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(message) });
      const data = await res.json();
      if (!res.ok) { setError(data.error || "Could not send"); setState("idle"); return; }
      if (web3FormsKey) {
        try {
          const delivery = await fetch("https://api.web3forms.com/submit", {
            method: "POST",
            headers: { "Content-Type": "application/json", Accept: "application/json" },
            signal: AbortSignal.timeout(8_000),
            body: JSON.stringify({
              ...message,
              email: f.email.trim() || undefined,
              access_key: web3FormsKey,
              subject: "New Ghazipur Online contact form message",
            }),
          });
          const result = await delivery.json();
          if (!delivery.ok || result.success !== true) console.warn("Support message saved; Web3Forms delivery failed.");
        } catch {
          console.warn("Support message saved; Web3Forms could not be reached.");
        }
      }
      setState("done");
    } catch { setError("Network error"); setState("idle"); }
  };
  if (state === "done") return <div role="status" className="flex flex-col items-center gap-3 py-8 text-center"><CheckCircle2 className="h-12 w-12 text-ok" /><p className="font-medium">{t("help.sent")}</p></div>;
  return (
    <form onSubmit={submit} className="space-y-4">
      {error && <div role="alert" className="rounded-xl bg-bad/10 p-3 text-sm text-bad">{error}</div>}
      <div><label className="label" htmlFor="hn">{t("help.name")}</label><input id="hn" autoComplete="name" required className="input" value={f.name} onChange={set("name")} /></div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label className="label" htmlFor="he">{t("help.email")}</label><input id="he" type="email" autoComplete="email" className="input" value={f.email} onChange={set("email")} /></div>
        <div><label className="label" htmlFor="hp">{t("help.phone")}</label><input id="hp" type="tel" autoComplete="tel" className="input" value={f.phone} onChange={set("phone")} /></div>
      </div>
      <div><label className="label" htmlFor="ht">{t("help.topic")}</label><select id="ht" className="input" value={f.topic} onChange={set("topic")}>{topics.map((x) => <option key={x}>{x}</option>)}<option value="__other__">{t("help.otherTopic")}</option></select>
        {f.topic === "__other__" && <input aria-label={t("help.customTopic")} placeholder={t("help.customTopic")} required maxLength={60} className="input mt-2" value={customTopic} onChange={(e) => setCustomTopic(e.target.value)} />}</div>
      <div><label className="label" htmlFor="hm">{t("help.message")}</label><textarea id="hm" required rows={4} className="input resize-y" value={f.message} onChange={set("message")} /></div>
      <button type="submit" aria-busy={state === "busy"} disabled={state === "busy"} className="btn-primary w-full !py-3">{state === "busy" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}{state === "busy" ? t("help.sending") : t("help.submit")}</button>
    </form>
  );
}
