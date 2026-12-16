"use client";

import { createContext, useContext, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowDown, ArrowUp, Globe, Home, Loader2, Mail, Plus, RotateCcw, Save, Search, Trash2, Upload, FileText } from "lucide-react";
import MediaUploader, { type MediaEntry } from "./MediaUploader";
import { useToast } from "./Toast";
import { ROYAL_PROMO_GRADIENTS, SITE_DEFAULTS, type Bi, type SiteContent } from "@/lib/site-defaults";

type Path = (string | number)[];
const getIn = (o: unknown, p: Path): unknown => p.reduce<unknown>((a, k) => (a == null ? a : (a as Record<string | number, unknown>)[k]), o);
function setIn<T>(o: T, p: Path, v: unknown): T {
  if (!p.length) return v as T;
  const [k, ...rest] = p;
  const copy: unknown = Array.isArray(o) ? [...o] : { ...(o as object) };
  (copy as Record<string | number, unknown>)[k] = setIn((o as Record<string | number, unknown>)?.[k], rest, v);
  return copy as T;
}

const TABS = [
  { id: "general", label: "General", Icon: Globe },
  { id: "home", label: "Home page", Icon: Home },
  { id: "contact", label: "Contact and social", Icon: Mail },
  { id: "pages", label: "Pages and policies", Icon: FileText },
  { id: "seo", label: "SEO", Icon: Search },
] as const;


interface EditorCtx { c: SiteContent; set: (p: Path, v: unknown) => void; restore: (s: keyof SiteContent) => void; toast: (m: string, k?: "ok" | "error") => void }
const EC = createContext<EditorCtx | null>(null);
const useEC = () => { const v = useContext(EC); if (!v) throw new Error("EditorCtx"); return v; };
const bi = (en = "", hi = ""): Bi => ({ en, hi });

function T({ label, path, area, rows = 3, hint }: { label: string; path: Path; area?: boolean; rows?: number; hint?: string }) {
  const { c, set } = useEC();
  return (
    <div><label className="label">{label}</label>
      {area ? <textarea rows={rows} className="input resize-y" value={String(getIn(c, path) ?? "")} onChange={(e) => set(path, e.target.value)} /> : <input className="input" value={String(getIn(c, path) ?? "")} onChange={(e) => set(path, e.target.value)} />}
      {hint && <p className="mt-1 text-xs text-soft">{hint}</p>}
    </div>
  );
}
function B({ label, path, area, rows = 3, hint }: { label: string; path: Path; area?: boolean; rows?: number; hint?: string }) {
  const { c, set } = useEC();
  return (
    <div><label className="label">{label}</label>
      <div className="grid gap-2 md:grid-cols-2">
        {(["en", "hi"] as const).map((l) => {
          const v = String((getIn(c, [...path, l]) as string) ?? "");
          return (
            <div key={l} className="relative">
              <span className="pointer-events-none absolute right-2 top-2 z-10 rounded bg-surface2 px-1.5 text-[10px] font-bold text-soft">{l === "en" ? "EN" : "हिं"}</span>
              {area ? <textarea rows={rows} className="input resize-y !pr-10" value={v} onChange={(e) => set([...path, l], e.target.value)} /> : <input className="input !pr-10" value={v} onChange={(e) => set([...path, l], e.target.value)} />}
            </div>
          );
        })}
      </div>
      {hint && <p className="mt-1 text-xs text-soft">{hint}</p>}
    </div>
  );
}
function Img({ label, path, video = false, removable = false }: { label: string; path: Path; video?: boolean; removable?: boolean }) {
  const { c, set, toast } = useEC();
  const val = String(getIn(c, path) ?? "");
  const [up, setUp] = useState(false);
  const upload = async (f: File) => {
    setUp(true);
    const fd = new FormData(); fd.append("file", f);
    try {
      const res = await fetch("/api/media/upload", { method: "POST", body: fd });
      const d = await res.json().catch(() => ({}));
      if (!res.ok || typeof d.url !== "string") { toast(d.error || "Upload failed", "error"); return; }
      set(path, d.url);
    } catch {
      toast("Upload failed", "error");
    } finally {
      setUp(false);
    }
  };
  return (
    <div><label className="label">{label}</label>
      <div className="flex items-center gap-3">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {val && video ? <video src={val} controls preload="metadata" className="h-14 w-20 shrink-0 rounded-lg border border-line bg-surface2" /> : val ? <img src={val} alt="" className="h-14 w-20 shrink-0 rounded-lg border border-line bg-surface2 object-cover" /> : <span className="h-14 w-20 shrink-0 rounded-lg border border-dashed border-line" />}
        <input className="input" value={val} onChange={(e) => set(path, e.target.value)} aria-label={label} placeholder={video ? "Video URL or upload" : "/ghazipur/photo.jpg or upload"} />
        <label className="btn-ghost cursor-pointer !px-3 !py-2.5">{up ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}<input type="file" accept={video ? "video/mp4,video/webm,video/quicktime" : "image/*"} aria-label={label + " upload"} disabled={up} className="hidden" onChange={(e) => { const file = e.target.files?.[0]; e.target.value = ""; if (file) void upload(file); }} /></label>
      </div>
      {removable && val && <button type="button" disabled={up} onClick={() => set(path, "")} className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-bad"><Trash2 className="h-4 w-4" aria-hidden="true" />Remove {label.toLowerCase()}</button>}
    </div>
  );
}
function Card({ title, children, restoreKey }: { title: string; children: React.ReactNode; restoreKey?: keyof SiteContent }) {
  const { restore } = useEC();
  return (
    <section className="card space-y-4 p-5 sm:p-6"><div className="flex items-center justify-between"><h2 className="font-display text-lg font-bold">{title}</h2>{restoreKey && <button type="button" onClick={() => restore(restoreKey)} className="inline-flex items-center gap-1 text-xs font-semibold text-soft hover:text-primary"><RotateCcw className="h-3.5 w-3.5" />Restore defaults</button>}</div>{children}</section>
  );
}
function Row({ path, i, title, children }: { path: Path; i: number; title: string; children: React.ReactNode }) {
  const { c, set } = useEC();
  const list = () => [...(getIn(c, path) as unknown[])];
  const move = (d: number) => { const arr = list(); const j = i + d; if (j < 0 || j >= arr.length) return; [arr[i], arr[j]] = [arr[j], arr[i]]; set(path, arr); };
  return (
    <div className="rounded-xl border border-line bg-surface2/40 p-4">
      <div className="mb-3 flex items-center justify-between"><b className="text-sm">{title}</b>
        <span className="flex gap-1"><button type="button" onClick={() => move(-1)} aria-label="Move up" className="grid h-8 w-8 place-items-center rounded-lg border border-line bg-surface hover:text-primary"><ArrowUp className="h-4 w-4" /></button><button type="button" onClick={() => move(1)} aria-label="Move down" className="grid h-8 w-8 place-items-center rounded-lg border border-line bg-surface hover:text-primary"><ArrowDown className="h-4 w-4" /></button><button type="button" onClick={() => set(path, list().filter((_, k) => k !== i))} aria-label="Delete" className="grid h-8 w-8 place-items-center rounded-lg border border-line bg-surface text-bad hover:bg-bad/10"><Trash2 className="h-4 w-4" /></button></span>
      </div>
      <div className="space-y-3">{children}</div>
    </div>
  );
}
function AddBtn({ path, item, label }: { path: Path; item: unknown; label: string }) {
  const { c, set } = useEC();
  return <button type="button" onClick={() => set(path, [...(getIn(c, path) as unknown[]), item])} className="btn-ghost"><Plus className="h-4 w-4" />{label}</button>;
}

export default function SiteEditor({ initial }: { initial: SiteContent }) {
  const toast = useToast();
  const router = useRouter();
  const [c, setC] = useState<SiteContent>(initial);
  const [aboutMedia, setAboutMedia] = useState<MediaEntry[]>(initial.pages.about.media);
  const aboutUploading = aboutMedia.some((item) => !item.url && !item.error);
  const updateAboutMedia = (update: MediaEntry[] | ((previous: MediaEntry[]) => MediaEntry[])) => {
    setAboutMedia(update);
    setDirty(true);
  };
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("general");
  const [busy, setBusy] = useState(false);
  const [dirty, setDirty] = useState(false);
  const set = (p: Path, v: unknown) => { setC((s) => setIn(s, p, v)); setDirty(true); };

  const save = async () => {
    setBusy(true);
    const media = aboutMedia.filter((item) => item.url).map(({ id, url, type }) => ({ id, url, type }));
    const content = { ...c, pages: { ...c.pages, about: { ...c.pages.about, media } } };
    const res = await fetch("/api/admin/site", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ content }) });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) { toast(data.error || "Could not save", "error"); return; }
    toast("Website updated. Changes are live."); setDirty(false); router.refresh();
  };
  const restore = (section: keyof SiteContent) => { setC((s) => ({ ...s, [section]: structuredClone(SITE_DEFAULTS[section]) })); setDirty(true); toast(`Restored defaults for "${section}". Click Save to apply.`); };

  return (
    <EC.Provider value={{ c, set, restore, toast }}>
    <div>
      <div className="sticky top-[72px] z-20 -mx-4 mb-6 flex items-center justify-between gap-3 border-b border-line bg-bg/90 px-4 py-3 backdrop-blur sm:-mx-8 sm:px-8">
        <div className="flex gap-1 overflow-x-auto">
          {TABS.map(({ id, label, Icon }) => (
            <button key={id} type="button" onClick={() => setTab(id)} className={`relative flex shrink-0 items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-semibold transition ${tab === id ? "text-onprimary" : "text-soft hover:text-ink"}`}>
              {tab === id && <motion.span layoutId="site-tab" className="absolute inset-0 rounded-lg" style={{ backgroundImage: "linear-gradient(135deg, rgb(var(--primary)), rgb(var(--hero-c)))" }} transition={{ type: "spring", stiffness: 380, damping: 32 }} />}
              <Icon className="relative h-4 w-4" /><span className="relative hidden sm:inline">{label}</span>
            </button>
          ))}
        </div>
        <button type="button" onClick={save} disabled={busy || aboutUploading || !dirty} className="btn-primary shrink-0 !py-2.5">{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}{dirty ? "Save changes" : "Saved"}</button>
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={tab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} className="space-y-6">
          {tab === "general" && (<>
            <Card title="Brand">
              <T label="Site name" path={["general", "siteName"]} />
              <B label="Tagline" path={["general", "tagline"]} />
            </Card>
            <Card title="Announcement bar (top of every page)" restoreKey="general">
              <label className="flex items-center gap-2 text-sm font-medium"><input type="checkbox" className="h-4 w-4 accent-[rgb(var(--saffron))]" checked={c.general.announcement.enabled} onChange={(e) => set(["general", "announcement", "enabled"], e.target.checked)} />Show announcement bar</label>
              <B label="Message" path={["general", "announcement", "text"]} />
              <T label="Link (optional)" path={["general", "announcement", "link"]} hint="Example: /register or https://…" />
            </Card>
          </>)}

          {tab === "home" && (<>
            <Card title="Active users card (top-right of the home page)">
              <div className="grid gap-4 md:grid-cols-2">
                <div><label className="label">Mode</label><select className="input" value={c.home.activeUsers.mode} onChange={(e) => set(["home", "activeUsers", "mode"], e.target.value)}><option value="static">Fixed number (you type it)</option><option value="live">Live (real visitors right now)</option></select></div>
                <T label="Number (used in Fixed mode)" path={["home", "activeUsers", "count"]} />
              </div>
              <B label="Label" path={["home", "activeUsers", "label"]} hint="Live mode counts people who have the site open in the last 3 minutes. It will show small numbers until you have traffic." />
            </Card>
            <Card title="Search heading" restoreKey="home">
              <B label="Heading" path={["home", "heroTitle"]} hint="Use {count} for the number of listings and {district} for the district name." />
              <B label="Sub text" path={["home", "heroSub"]} />
            </Card>
            <Card title="Banner slides (carousel)">
              {c.home.slides.map((s, i) => (
                <Row key={i} path={["home", "slides"]} i={i} title={`Slide ${i + 1}`}>
                  <Img label="Image" path={["home", "slides", i, "image"]} />
                  <B label="Title" path={["home", "slides", i, "title"]} />
                  <B label="Subtitle" path={["home", "slides", i, "subtitle"]} />
                  <div className="grid gap-3 md:grid-cols-2"><B label="Button text" path={["home", "slides", i, "cta"]} /><T label="Button link" path={["home", "slides", i, "href"]} /></div>
                </Row>
              ))}
              <AddBtn path={["home", "slides"]} item={{ image: "", title: bi(), subtitle: bi(), cta: bi("Learn more", "और जानें"), href: "/" }} label="Add slide" />
            </Card>
            <Card title="Promo cards (next to the banner)">
              {c.home.promos.map((p, i) => (
                <Row key={i} path={["home", "promos"]} i={i} title={`Card ${i + 1}`}>
                  <Img label="Picture (transparent PNG/WebP looks best)" path={["home", "promos", i, "image"]} />
                  <div className="grid gap-3 md:grid-cols-2"><B label="Title" path={["home", "promos", i, "title"]} /><B label="Small text" path={["home", "promos", i, "sub"]} /></div>
                  <div className="grid gap-3 md:grid-cols-3"><T label="Link" path={["home", "promos", i, "href"]} /><T label="Gradient start colour" path={["home", "promos", i, "from"]} hint="Hex, for example #0f9d6b" /><T label="Gradient end colour" path={["home", "promos", i, "to"]} /></div>
                </Row>
              ))}
              <AddBtn path={["home", "promos"]} item={{ image: "", title: bi(), sub: bi(), href: "/", ...ROYAL_PROMO_GRADIENTS.repairs }} label="Add card" />
            </Card>
            <Card title="List-your-business card">
              <B label="Title" path={["home", "sellTitle"]} hint="{district} is replaced with the district name." />
              <B label="Text" path={["home", "sellBody"]} area />
            </Card>
          </>)}

          {tab === "contact" && (<>
            <Card title="Contact details (footer and Help page)" restoreKey="contact">
              <div className="grid gap-4 md:grid-cols-2"><T label="Phone" path={["contact", "phone"]} /><T label="WhatsApp number (with country code, digits only)" path={["contact", "whatsapp"]} /></div>
              <T label="Email" path={["contact", "email"]} />
              <B label="Address" path={["contact", "address"]} />
              <B label="Working hours" path={["contact", "hours"]} />
            </Card>
            <Card title="Social media (leave empty to hide an icon)" restoreKey="social">
              <T label="Facebook" path={["social", "facebook"]} /><T label="Instagram" path={["social", "instagram"]} /><T label="YouTube" path={["social", "youtube"]} /><T label="X (Twitter)" path={["social", "x"]} /><T label="LinkedIn" path={["social", "linkedin"]} />
            </Card>
            <Card title="Footer text"><B label="About text under the logo" path={["footer", "about"]} area /></Card>
          </>)}

          {tab === "pages" && (<>
            {(["about", "privacy", "terms", "disclaimer"] as const).map((k) => (
              <Card key={k} title={`${k[0].toUpperCase()}${k.slice(1)} page`}>
                <B label="Page title" path={["pages", k, "title"]} />
                <B label="Content" path={["pages", k, "body"]} area rows={12} hint="Write plain text. Use '## Heading' for headings, '- item' for bullet points, and a blank line between paragraphs." />
              </Card>
            ))}
            <Card title="About page admin profile">
              <B label="Admin name" path={["pages", "about", "adminName"]} />
              <B label="Admin introduction" path={["pages", "about", "adminIntro"]} area rows={4} />
              <Img label="Admin photo" path={["pages", "about", "photo"]} removable />
              <Img label="Admin video" path={["pages", "about", "video"]} video removable />
            </Card>
            <Card title="About page photos and videos">
              <Img label="Featured video" path={["pages", "about", "featuredVideo"]} video removable />
              <Img label="Second video" path={["pages", "about", "additionalVideo"]} video removable />
              <MediaUploader value={aboutMedia} onChange={updateAboutMedia} compact hint="Choose photos or videos for the About page." />
              <p className="text-xs text-soft">Add photos or clips to the gallery. Use the remove button on any item, then save changes.</p>
            </Card>
            <Card title="Help and Support page">
              <B label="Title" path={["pages", "help", "title"]} /><B label="Intro" path={["pages", "help", "intro"]} area rows={2} />
              {c.pages.help.faqs.map((f, i) => (
                <Row key={i} path={["pages", "help", "faqs"]} i={i} title={`Question ${i + 1}`}>
                  <B label="Question" path={["pages", "help", "faqs", i, "q"]} /><B label="Answer" path={["pages", "help", "faqs", i, "a"]} area />
                </Row>
              ))}
              <AddBtn path={["pages", "help", "faqs"]} item={{ q: bi(), a: bi() }} label="Add question" />
            </Card>
          </>)}

          {tab === "seo" && (
            <Card title="Search engine and sharing" restoreKey="seo">
              <B label="Site title" path={["seo", "title"]} /><B label="Description" path={["seo", "description"]} area rows={2} hint="Shown in Google results and when the link is shared." />
            </Card>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
    </EC.Provider>
  );
}
