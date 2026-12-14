"use client";

import { startTransition, useActionState, useState, type FormEvent } from "react";
import MediaUploader, { type MediaEntry } from "@/components/MediaUploader";
import ProfilePhotoPicker, { type ProfilePhoto } from "@/components/ProfilePhotoPicker";
import { miniSiteDays, miniSiteDesignNames, miniSiteDesigns, miniSitePalettes, miniSiteThemes, type MiniSiteDetails } from "@/lib/mini-site";
import { SOCIAL_KEYS } from "@/lib/social";
import { saveMiniSite } from "./actions";

const platformNames = { facebook: "Facebook", instagram: "Instagram", youtube: "YouTube", x: "X", linkedin: "LinkedIn" };

type Listing = { id: string; name: string; locality?: string; details: MiniSiteDetails };

function Details({ details, name, editing, published }: { details: MiniSiteDetails; name?: string; editing: boolean; published: boolean }) {
  const [media, setMedia] = useState<MediaEntry[]>((details.media ?? []).map(({ fileId, url, type }) => ({ id: fileId, url, type })));
  const [theme, setTheme] = useState(details.theme ?? "ocean");
  const [design, setDesign] = useState(details.design ?? "classic");
  const [logo, setLogo] = useState<ProfilePhoto | null>(details.logo ?? null);
  const uploadBusy = !!(logo && !logo.id) || media.some((item) => !item.url && !item.error);
  const services = details.services?.map(({ title, price, description }) => {
    const safeTitle = title.replace(/[|\r\n]+/g, " ");
    const safeDescription = description?.replace(/[\r\n]+/g, " ");
    return [safeTitle, price ?? "", safeDescription].join(" | ");
  }).join("\n");

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        <label><span className="label">Website name</span><input name="name" className="input" maxLength={80} required defaultValue={name} /></label>
        <label><span className="label">Call number</span><input name="phone" type="tel" className="input" maxLength={24} defaultValue={details.phone} /></label>
        <label><span className="label">Address</span><input name="address" className="input" maxLength={400} defaultValue={details.address} /></label>
      </div>
      <label className="block"><span className="label">Short intro</span><textarea name="description" className="input" rows={3} maxLength={6000} defaultValue={details.description} /></label>
      <div className="grid gap-4 rounded-2xl border border-line bg-surface2/50 p-4 sm:grid-cols-2">
        <label>
          <span className="label">Color theme</span>
          <span className="flex items-center gap-3">
            <span aria-hidden="true" className="h-10 w-10 shrink-0 rounded-lg border border-line" style={{ background: `linear-gradient(135deg, ${miniSitePalettes[theme].from}, ${miniSitePalettes[theme].to})` }} />
            <select name="theme" className="input" value={theme} onChange={(event) => setTheme(miniSiteThemes.find((value) => value === event.target.value) ?? "ocean")}>
              {miniSiteThemes.map((value) => <option key={value} value={value}>{miniSitePalettes[value].name}</option>)}
            </select>
          </span>
        </label>
        <label>
          <span className="label">Website design</span>
          <select name="design" className="input" value={design} onChange={(event) => setDesign(miniSiteDesigns.find((value) => value === event.target.value) ?? "classic")}>
            {miniSiteDesigns.map((design) => <option key={design} value={design}>{miniSiteDesignNames[design]}</option>)}
          </select>
        </label>
        <div className="rounded-xl border border-line bg-surface p-3 sm:col-span-2">
          <p className="mb-2 text-sm font-semibold">Design preview <span className="font-normal text-soft">{miniSiteDesignNames[design]}</span></p>
          <div className={`grid max-w-md gap-2 rounded-lg p-3 ${design === "classic" || design === "editorial" || design === "mosaic" ? "grid-cols-2" : "grid-cols-1"}`}
            style={{ backgroundImage: `linear-gradient(130deg, ${miniSitePalettes[theme].from}, ${miniSitePalettes[theme].to})` }} aria-hidden="true">
            <div className={`grid content-center gap-1.5 ${design === "editorial" ? "order-2" : ""} ${design === "classic" || design === "editorial" || design === "mosaic" ? "" : "justify-items-center"}`}>
              <span className={`w-3/4 rounded bg-white/90 ${design === "boutique" ? "h-3" : "h-2.5"}`} />
              <span className="h-1.5 w-1/2 rounded bg-white/55" />
              <span className="mt-1 h-3 w-10 rounded-full bg-white/80" />
            </div>
            {design !== "minimal" && <span className={`border border-white/25 bg-white/20 ${design === "spotlight" || design === "showcase" || design === "boutique" ? "h-7" : "h-12"} ${design === "mosaic" ? "rounded-tl-2xl rounded-br-2xl" : "rounded-md"}`} />}
            {design === "mosaic" && <><span className="h-3 rounded-md bg-white/15" /><span className="h-3 rounded-md bg-white/25" /></>}
          </div>
        </div>
      </div>
      <details className="rounded-2xl border border-line p-4">
        <summary className="cursor-pointer font-semibold">Optional details, logo and photos</summary>
        <div className="mt-4 space-y-4">
      <section className="rounded-2xl border border-line p-4">
        <ProfilePhotoPicker value={logo} onChange={setLogo} label="Mini website logo" />
        {logo?.id && <>
          <input type="hidden" name="logoId" value={logo.id} />
          <button type="button" onClick={() => setLogo(null)} className="btn-ghost mt-3">Remove custom logo</button>
        </>}
      </section>
          <div className="grid gap-4 sm:grid-cols-2">
        <label><span className="label">Tagline</span><input name="tagline" className="input" maxLength={160} defaultValue={details.tagline} /></label>
        <label><span className="label">WhatsApp number</span><input name="whatsapp" type="tel" className="input" maxLength={24} defaultValue={details.whatsapp} placeholder="Uses call number if blank" /></label>
        <label><span className="label">Public email</span><input name="email" type="email" className="input" maxLength={254} defaultValue={details.email} /></label>
        <label><span className="label">Existing website link</span><input name="website" type="url" className="input" maxLength={500} defaultValue={details.website} /></label>
        <label><span className="label">Google Maps link</span><input name="mapUrl" type="url" className="input" maxLength={500} defaultValue={details.mapUrl} placeholder="https://maps.app.goo.gl/..." /></label>
        <label><span className="label">Google Business Profile link</span><input name="googleBusinessUrl" type="url" className="input" maxLength={500} defaultValue={details.googleBusinessUrl} /></label>

          </div>
      <fieldset className="rounded-xl border border-line p-3 sm:p-4">
        <legend className="px-1 font-semibold">Opening hours</legend>
        <p className="mb-3 text-xs text-soft">Set opening and closing times for each day. Leave both blank for days with no published hours.</p>
        <div className="space-y-2">
          {miniSiteDays.map(({ key, label }) => (
            <div key={key} className="grid grid-cols-2 items-center gap-2 sm:grid-cols-[7rem_1fr_1fr]">
              <span className="col-span-2 text-sm font-semibold sm:col-span-1">{label}</span>
              <label className="min-w-0"><span className="mb-0.5 block text-xs text-soft">Opens <span className="sr-only">on {label}</span></span><input name={`opens-${key}`} type="time" defaultValue={details.openingHours?.[key]?.opens} className="input min-w-0" /></label>
              <label className="min-w-0"><span className="mb-0.5 block text-xs text-soft">Closes <span className="sr-only">on {label}</span></span><input name={`closes-${key}`} type="time" defaultValue={details.openingHours?.[key]?.closes} className="input min-w-0" /></label>
            </div>
          ))}
        </div>
        {details.hours && <label className="mt-3 block"><span className="label">Previous timings (shown if no days are set)</span><input name="hours" className="input" maxLength={140} defaultValue={details.hours} /></label>}
      </fieldset>
      <fieldset className="space-y-3 rounded-xl border border-line p-3 sm:p-4">
        <legend className="px-1 font-semibold">Shop highlights (optional)</legend>
        <label className="block">
          <span className="label">Section heading</span>
          <input name="missionTitle" className="input" maxLength={80} defaultValue={details.missionTitle} placeholder="What makes our shop special" />
        </label>
        <label className="block">
          <span className="label">What should customers know?</span>
          <textarea name="mission" className="input" rows={3} maxLength={2000} defaultValue={details.mission} placeholder="Our specialties, what you can find here, or our shop's story" />
        </label>
      </fieldset>
      <section>
        <h2 className="mb-2 font-semibold">Social media links</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {SOCIAL_KEYS.map((key) => (
            <label key={key}><span className="label">{platformNames[key]}</span>
              <input name={key} className="input" maxLength={500} defaultValue={details.socials?.[key]} placeholder="Profile link or username" />
            </label>
          ))}
        </div>
      </section>
      <label className="block">
        <span className="label">Services</span>
        <textarea name="services" className="input" rows={4} maxLength={8000} defaultValue={services} placeholder="Example: Home delivery | 100 | Available within Ghazipur" />
        <span className="mt-1 block text-xs text-soft">One service per line. A name alone is fine. Use | to add a price or description.</span>
      </label>
      <label className="block">
        <span className="label">Frequently asked questions</span>
        <textarea name="faqs" rows={4} maxLength={6000} className="input"
          defaultValue={details.faqs?.map(({ question, answer }) => `${question} | ${answer}`).join("\n")}
          placeholder="Do you take bookings? | Yes, message us on WhatsApp." />
        <span className="mt-1 block text-xs text-soft">One question and answer per line, separated by |.</span>
      </label>
      <section>
        <h2 className="mb-2 font-semibold">Additional photos and videos</h2>
        <MediaUploader value={media} onChange={setMedia} />
        {media.filter((item) => item.url).map((item) => <input key={item.id} type="hidden" name="mediaId" value={item.id} />)}
      </section>
        </div>
      </details>
      <details lang="hi" className="rounded-2xl border border-line p-4">
        <summary className="cursor-pointer font-semibold">हिंदी सामग्री (वैकल्पिक)</summary>
        <p className="mb-4 mt-2 text-sm text-soft">जो जानकारी हिंदी में भरेंगे, वही हिंदी मोड में दिखेगी। खाली फ़ील्ड में अंग्रेज़ी की जानकारी दिखेगी।</p>
        <div className="grid gap-4 sm:grid-cols-2">
          <label><span className="label">व्यवसाय का नाम</span><input name="nameHi" className="input" maxLength={80} defaultValue={details.hindi?.name} /></label>
          <label><span className="label">टैगलाइन</span><input name="taglineHi" className="input" maxLength={160} defaultValue={details.hindi?.tagline} /></label>
          <label><span className="label">पता</span><input name="addressHi" className="input" maxLength={400} defaultValue={details.hindi?.address} /></label>
          {details.hours && <label><span className="label">खुलने का समय</span><input name="hoursHi" className="input" maxLength={140} defaultValue={details.hindi?.hours} /></label>}
          <label className="sm:col-span-2"><span className="label">व्यवसाय के बारे में</span><textarea name="descriptionHi" className="input" rows={3} maxLength={6000} defaultValue={details.hindi?.description} /></label>
          <label className="sm:col-span-2"><span className="label">दुकान की खासियत का शीर्षक</span><input name="missionTitleHi" className="input" maxLength={80} defaultValue={details.hindi?.missionTitle} placeholder="हमारे यहाँ क्या मिलेगा?" /></label>
          <label className="sm:col-span-2"><span className="label">दुकान की खासियत का विवरण</span><textarea name="missionHi" className="input" rows={3} maxLength={2000} defaultValue={details.hindi?.mission} placeholder="अपनी दुकान की खासियत या कहानी लिखें" /></label>
          <label className="sm:col-span-2">
            <span className="label">सेवाएँ</span>
            <span className="mb-2 block text-xs text-soft">अंग्रेज़ी वाली सेवाओं के क्रम में लिखें। हर लाइन में नाम | विवरण लिखें। किसी सेवा का अनुवाद न हो तो उसकी लाइन खाली छोड़ें। कीमत वही रहेगी।</span>
            <textarea name="servicesHi" className="input" rows={4} maxLength={8000}
              defaultValue={details.services?.map(({ titleHi, descriptionHi }) => titleHi || descriptionHi ? [titleHi ?? "", descriptionHi ?? ""].join(" | ") : "").join("\n")} />
          </label>
          <label className="sm:col-span-2">
            <span className="label">अक्सर पूछे जाने वाले सवाल</span>
            <span className="mb-2 block text-xs text-soft">अंग्रेज़ी वाले सवालों के क्रम में हर लाइन में सवाल | जवाब लिखें। जिस सवाल का अनुवाद न हो उसकी लाइन खाली छोड़ें।</span>
            <textarea name="faqsHi" className="input" rows={4} maxLength={6000}
              defaultValue={details.faqs?.map(({ questionHi, answerHi }) => questionHi || answerHi ? [questionHi ?? "", answerHi ?? ""].join(" | ") : "").join("\n")} />
          </label>
        </div>
      </details>
      {uploadBusy && <p role="status" className="text-sm text-soft">Waiting for uploads to finish.</p>}
      <div className="flex flex-wrap gap-2">
        <button type="submit" name="intent" value={editing ? "save" : "draft"} disabled={uploadBusy} className="btn-ghost">{editing ? "Save changes" : "Save draft"}</button>
        {!published && <button type="submit" name="intent" value="publish" disabled={uploadBusy} className="btn-primary">{editing ? "Save and publish" : "Publish website"}</button>}
      </div>
    </>
  );
}

export default function MiniSiteEditor({ listings = [], site }: {
  listings?: Listing[];
  site?: { slug: string; name: string; details: MiniSiteDetails; published: boolean };
}) {
  const [state, action, pending] = useActionState(saveMiniSite, {});
  const [selected, setSelected] = useState("");
  const listing = listings.find((item) => item.id === selected);
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const submitter = (event.nativeEvent as SubmitEvent).submitter;
    const form = new FormData(event.currentTarget, submitter);
    startTransition(() => action(form));
  };
  return (
    <form onSubmit={submit} className="card mt-5 p-5 sm:p-6">
      <fieldset disabled={pending} className="min-w-0 space-y-5">
        {site ? <input type="hidden" name="slug" value={site.slug} /> : (
          <label className="block">
            <span className="label">Business source</span>
            <select name="businessId" className="input" value={selected} onChange={(event) => setSelected(event.target.value)}>
              <option value="">New business (not listed)</option>
              {listings.map((item) => <option key={item.id} value={item.id}>{item.name}{item.locality ? ` - ${item.locality}` : ""}</option>)}
            </select>
          </label>
        )}
        {state.error && <p role="alert" className="rounded-xl bg-bad/10 p-3 text-sm text-bad">{state.error}</p>}
        <Details key={site?.slug || selected} details={site?.details ?? listing?.details ?? {}} name={site?.name ?? listing?.name} editing={!!site} published={!!site?.published} />
      </fieldset>
    </form>
  );
}
