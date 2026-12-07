"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowUpRight, Bot, LoaderCircle, Send, Sparkles, X } from "lucide-react";
import { useI18n } from "./I18nProvider";

type AssistantReply = {
  answer: string;
  listings?: { name: string; href: string; address?: string; phone?: string; email?: string; description?: string; services?: string[] }[];
  links?: { label: string; href: string }[];
};

export default function HelloGhazipu() {
  const { locale } = useI18n();
  const hi = locale === "hi";
  const [open, setOpen] = useState(false);
  const [question, setQuestion] = useState("");
  const [history, setHistory] = useState<{ question: string; reply?: AssistantReply }[]>([]);
  const [loading, setLoading] = useState(false);
  const launcher = useRef<HTMLButtonElement>(null);
  const messages = useRef<HTMLDivElement>(null);
  const pending = useRef<AbortController | null>(null);
  const prompts = hi ? ["बिज़नेस खोजें", "बिज़नेस जोड़ें", "सहायता"] : ["Browse businesses", "Add a business", "Contact support"];
  const latest = history[history.length - 1];
  const business = latest?.reply?.listings?.[0]?.name;
  const suggestions = business
    ? (hi ? [`${business} का पता?`, `${business} की सेवाएँ?`, `${business} का फ़ोन नंबर?`] : [`What's the address of ${business}?`, `What services does ${business} offer?`, `What's the phone number for ${business}?`])
    : prompts.filter((prompt) => prompt !== latest?.question);

  useEffect(() => {
    if (open && messages.current) messages.current.scrollTop = messages.current.scrollHeight;
  }, [history, loading, open]);

  useEffect(() => () => {
    pending.current?.abort();
    pending.current = null;
  }, []);

  const close = () => {
    pending.current?.abort();
    pending.current = null;
    setHistory([]);
    setQuestion("");
    setLoading(false);
    setOpen(false);
    requestAnimationFrame(() => launcher.current?.focus());
  };

  const ask = async (value: string) => {
    const text = value.trim();
    if (!text || pending.current) return;
    const controller = new AbortController();
    pending.current = controller;
    const timeout = window.setTimeout(() => controller.abort(), 15_000);
    const previous = history.findLast((item) => item.reply?.listings?.length)?.question;
    const items = [...history.slice(-9), { question: text }];
    setHistory(items);
    setLoading(true);
    setQuestion("");
    try {
      const response = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: text, previous, locale }),
        signal: controller.signal,
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      if (pending.current !== controller) return;
      setHistory([...items.slice(0, -1), { question: text, reply: data }]);
    } catch (error) {
      if (pending.current !== controller) return;
      const message = !hi && error instanceof Error && error.name === "Error" ? error.message : "";
      const answer = message || (hi ? "अभी जवाब नहीं मिल सका। फिर से कोशिश करें।" : "Couldn't get a reply. Please try again.");
      setHistory([...items.slice(0, -1), { question: text, reply: { answer } }]);
    } finally {
      window.clearTimeout(timeout);
      if (pending.current === controller) {
        pending.current = null;
        setLoading(false);
      }
    }
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void ask(question);
  };

  return (
    <div className="fixed bottom-[calc(5.75rem+env(safe-area-inset-bottom))] right-4 z-[55] md:bottom-6 md:right-6">
      {open ? (
        <section
          id="hello-ghazipu"
          aria-label="Hello Ghazipur"
          onKeyDown={(event) => { if (event.key === "Escape") close(); }}
          className="flex h-[34rem] max-h-[calc(100dvh-8rem-env(safe-area-inset-bottom))] w-[min(24rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-line bg-surface text-ink shadow-2xl"
        >
          <header className="grad-hero flex items-center gap-3 px-4 py-3 text-white">
            <Sparkles className="h-5 w-5 shrink-0 text-sun" aria-hidden="true" />
            <h2 className="flex-1 text-lg font-extrabold">Hello Ghazipur</h2>
            <button type="button" autoFocus onClick={close} aria-label={hi ? "चैट बंद करें" : "Close chat"} className="grid h-9 w-9 place-items-center rounded-lg hover:bg-white/15">
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </header>
          <div ref={messages} role="log" aria-live="polite" className="flex-1 space-y-4 overflow-y-auto p-4 text-sm">
            <p className="rounded-xl bg-surface2 p-3">{hi ? "बिज़नेस, सेवाओं या इस वेबसाइट के बारे में पूछें।" : "Ask about a local business, its services, or how to use the directory."}</p>
            {history.map(({ question: asked, reply }, index) => (
              <div key={index} className="space-y-2">
                <p className="ml-auto w-fit max-w-[90%] break-words rounded-xl bg-primary/10 px-3 py-2">{asked}</p>
                {reply ? <div className="rounded-xl bg-surface2 p-3">
                  <p className="whitespace-pre-wrap break-words">{reply.answer}</p>
                  {reply.listings?.map((item) => (
                    <div key={item.href} className="mt-2 rounded-lg border border-line bg-surface p-2.5">
                      <Link href={item.href} className="flex items-start justify-between gap-2 font-semibold text-primary hover:underline">{item.name}<ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" /></Link>
                      {item.address && <p className="mt-0.5 text-xs text-soft">{item.address}</p>}
                      {item.phone && <a href={`tel:${item.phone.replace(/[^+\d]/g, "")}`} className="mt-1 inline-block text-xs font-semibold text-primary">{item.phone}</a>}
                      {(item.description || item.email || !!item.services?.length) && (
                        <details className="mt-1 text-xs">
                          <summary className="cursor-pointer font-semibold">{hi ? "और जानकारी" : "More details"}</summary>
                          {item.description && <p className="mt-1 break-words">{item.description}</p>}
                          {!!item.services?.length && <p className="mt-1 break-words">{item.services.join(" · ")}</p>}
                          {item.email && <p className="mt-1 break-all">{item.email}</p>}
                        </details>
                      )}
                    </div>
                  ))}
                  {!!reply.links?.length && <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1">
                    {reply.links.map((link) => <Link key={link.href} href={link.href} className="font-semibold text-primary hover:underline">{link.label}</Link>)}
                  </div>}
                </div> : <p className="flex items-center gap-2 text-soft"><LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />{hi ? "खोज रहे हैं…" : "Looking it up…"}</p>}
              </div>
            ))}
            {!loading && <div className="flex flex-wrap gap-2" aria-label={hi ? "सुझाए गए सवाल" : "Suggested questions"}>
              {suggestions.map((prompt) => (
                <button key={prompt} type="button" onClick={() => void ask(prompt.slice(0, 300))} className="max-w-full break-words rounded-full border border-line px-3 py-1.5 text-left font-semibold hover:border-primary">
                  {prompt}
                </button>
              ))}
            </div>}
          </div>
          <form onSubmit={submit} className="flex gap-2 border-t border-line p-3">
            <input value={question} onChange={(event) => setQuestion(event.target.value)} maxLength={300} aria-label={hi ? "अपना सवाल लिखें" : "Your question"} placeholder={hi ? "अपना सवाल लिखें…" : "Type your question…"} className="input min-w-0 flex-1 !text-base" />
            <button type="submit" disabled={loading || !question.trim()} aria-label={hi ? "सवाल भेजें" : "Send question"} className="btn-primary !px-3 disabled:opacity-50">
              <Send className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>
        </section>
      ) : (
        <button ref={launcher} type="button" aria-label={hi ? "Hello Ghazipur चैट खोलें" : "Open Hello Ghazipur chat"} aria-expanded={open} onClick={() => setOpen(true)} className="grad-hero relative grid h-14 w-14 place-items-center rounded-full text-white shadow-lg hover:shadow-xl">
          <Bot className="h-7 w-7" aria-hidden="true" />
          <Sparkles className="absolute right-1.5 top-1.5 h-4 w-4 text-sun" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
