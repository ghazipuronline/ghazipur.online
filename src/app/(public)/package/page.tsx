import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Camera, CircleHelp, ClipboardList, Globe, LayoutTemplate, MapPin, MessageCircle, Search, ShieldCheck, Store } from "lucide-react";
import { getI18n } from "@/lib/i18n/server";
import { getLaunchPackageOffer, packagePricing } from "@/lib/launch-package";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Complete Digital Business Package",
  description: "Explore the business listing, mini website, Google Business Profile assistance and initial local SEO included in the Ghazipur Online package.",
};

const benefits = [
  { icon: Store, title: "Business listing on Ghazipur Online", items: [
    "Business name, category and subcategory, address, city, district, PIN code and contact details.",
    "Business description, products, services, photos, logo, cover image and Google Maps location.",
    "Call Now, WhatsApp and enquiry options.",
  ] },
  { icon: LayoutTemplate, title: "Your own professional mini website", items: [
    "Our team builds a dedicated page on Ghazipur.online from the details you submit. The layout fits phones, tablets and desktops.",
    "Logo, cover banner, About Us, products and services, photo gallery, Google Maps and social links.",
    "Contact details, Call Now, WhatsApp and a Get Quote or enquiry form.",
  ] },
  { icon: ClipboardList, title: "Complete business profile", items: [
    "Owner and business name, establishment year, category, subcategory, description, products and services.",
    "Working hours, weekly holidays, full address, city, district, PIN code, mobile, WhatsApp and email.",
    "Website and social links, plus applicable registration details or professional credentials.",
  ] },
  { icon: Search, title: "Local business search", items: [
    "Customers can search by category, service and location. Eligible listings can appear in relevant results.",
    "Examples include doctors, advocates, CAs, coaching centres, hardware shops, restaurants, contractors and real estate consultants in Ghazipur.",
  ] },
  { icon: MessageCircle, title: "Direct customer enquiries", items: [
    "Customers can call, message on WhatsApp or share requirements through the Get Quote or enquiry form.",
    "Business owners receive enquiry notifications through configured channels.",
    "Enquiry volume varies with demand, competition, listing relevance, traffic and marketing.",
  ] },
  { icon: MapPin, title: "Google Business Profile assistance", items: [
    "Guidance for creating a new profile or making basic improvements to an existing profile.",
    "Help with business details, categories, service information and setup for Google Maps.",
    "Google eligibility, ownership authorization, verification and approval requirements apply.",
  ] },
  { icon: Globe, title: "Initial local SEO setup", items: [
    "Basic keyword research, page title and meta description, headings, on-page SEO and applicable structured data.",
    "Sitemap setup and help with Google Search Console and search indexing.",
  ] },
  { icon: Camera, title: "Photos and business information setup", items: [
    "Upload your logo, cover image and gallery photos within the configured upload limits.",
    "We enter products, services, contact details, address, timings and location, and format the information you provide.",
  ] },
  { icon: ClipboardList, title: "Setup and publishing support", items: [
    "Our team collects your details and media, prepares your website and checks the information.",
    "You get a preview, one correction round and the live website link after publishing.",
  ] },
  { icon: ShieldCheck, title: "Basic business listing access", items: [
    "Ongoing access to your basic listing is subject to platform continuity, applicable policies and service terms.",
  ] },
];

const steps = [
  "Fill in the online registration form.",
  "Submit your business details, logo and photos.",
  "Complete the package payment at the applicable price and wait for confirmation.",
  "Our office team receives and reviews your application.",
  "We prepare the website and share a preview for one round of corrections.",
  "We publish your website and share the live link with you.",
];

const terms = [
  "The launch price, when available, applies to the first 100 eligible successful paid registrations. The regular price applies after the offer ends.",
  "This is a one-time package with no monthly listing subscription fee. Basic listing access depends on platform continuity, policies and service terms.",
  "Guaranteed leads, calls, visitors, sales, Google rankings, verification and approvals are outside the package. Google Business Profile outcomes depend on Google policies and eligibility.",
  "Monthly SEO, paid advertising budgets, campaign management and social media management are outside the package.",
  "Your mini website is hosted on Ghazipur.online. A separate domain, renewals, ongoing maintenance, lifetime hosting, major redesign and extra development are outside the package unless separately agreed.",
  "One correction round is included. Extra corrections, customization and work outside the stated scope may be charged separately.",
];

const questions = [
  { question: "Do I have to build the website myself?", answer: "Our team prepares and publishes the mini website using the business information and media you submit." },
  { question: "Will I get a separate domain?", answer: "Your business gets a shareable mini website link on Ghazipur.online. A separate domain is outside this package." },
  { question: "Can customers contact me directly?", answer: "Customers can call you, message your WhatsApp number or submit an enquiry through the available contact options." },
  { question: "What happens after registration?", answer: "The office team reviews your details, prepares a preview and includes one correction round before publishing." },
  { question: "Will I definitely receive enquiries or rank first on Google?", answer: "Enquiries and rankings vary. The package includes initial SEO setup and Google Business Profile assistance." },
];

export default async function PackagePage() {
  const [{ t }, offer] = await Promise.all([getI18n(), getLaunchPackageOffer()]);
  const launch = offer.remaining !== 0;
  const regular = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(packagePricing.regular);
  const price = launch ? "\u20b9" + packagePricing.launch.toLocaleString("en-IN") : regular;

  return (
    <div className="pb-28 md:pb-12">
      <header className="bg-slate-950 bg-[linear-gradient(100deg,#08152bf5,#08152b99),url(/login-bazaar.webp)] bg-cover bg-center text-white">
        <div className="wrap grid items-center gap-7 py-10 sm:py-16 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <h1 className="max-w-2xl text-4xl font-extrabold tracking-tight sm:text-6xl">{t("package.title")}</h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/85 sm:text-lg">Give your business a professional online presence. Help customers in Ghazipur find your services, see your work and reach you by call, WhatsApp or enquiry.</p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link href="/register" className="btn-primary">Register your business <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
              <a href="#package-benefits" className="rounded-full border border-white/40 px-4 py-2 text-sm font-semibold hover:bg-white/10">See what you get</a>
            </div>
          </div>
          <div className="rounded-3xl border border-white/25 bg-slate-950/50 p-6 sm:p-8">
            {launch && <p className="text-sm font-bold text-sun">{t("package.offer")}</p>}
            {launch && <s className="mt-2 block text-white/75" aria-label={t("package.regularPrice", { price: regular })}>{regular}</s>}
            <p className="font-display text-5xl font-extrabold text-sun">{price}</p>
            <p className="mt-2 font-semibold">{t("package.oneTime")}</p>
            <p className="mt-1 text-sm text-white/80">{t("package.noSubscription")}</p>
            {offer.remaining !== null && offer.remaining > 0 && (
              <div className="mt-4 border-t border-white/20 pt-3 text-sm text-white/90">
                <p>{t("package.eligibility", { count: packagePricing.limit })}</p>
                <p className="mt-1 font-semibold">{t("package.remaining", { count: offer.remaining })}</p>
              </div>
            )}
            {offer.remaining === null && <p className="mt-3 text-sm text-white/80">Confirm launch pricing with our team before payment.</p>}
          </div>
        </div>
      </header>

      <div className="wrap space-y-10 py-10">
        <section id="package-benefits" className="scroll-mt-24">
          <h2 className="mb-5 text-2xl font-extrabold sm:text-3xl">What the package includes</h2>
          <div className="grid gap-4 md:grid-cols-2">
            {benefits.map(({ icon: Icon, title, items }) => (
              <article key={title} className="card p-5 sm:p-6">
                <div className="flex items-center gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary"><Icon className="h-5 w-5" aria-hidden="true" /></span>
                  <h3 className="text-lg font-bold">{title}</h3>
                </div>
                <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-relaxed text-soft">
                  {items.map((item) => <li key={item}>{item}</li>)}
                </ul>
              </article>
            ))}
          </div>
        </section>

        <section className="card p-5 sm:p-7">
          <h2 className="text-2xl font-extrabold">See how customers find and contact you</h2>
          <p className="mt-2 max-w-3xl text-soft">Your website keeps services, photos, opening hours and contact details in one shareable link. Customers can discover businesses through search and use the contact options on a business website.</p>
          <div className="mt-5 flex flex-wrap gap-2">
            <Link href="/websites" className="btn-primary">View published websites <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
            <Link href="/search?q=doctor" className="btn-ghost">Try a doctor search</Link>
            <Link href="/categories" className="btn-ghost">Explore categories</Link>
          </div>
        </section>

        <section className="grid gap-5 lg:grid-cols-2">
          <article className="card p-5 sm:p-7">
            <h2 className="text-2xl font-extrabold">Who can register?</h2>
            <p className="mt-3 leading-relaxed text-soft">Doctors, clinics, hospitals, advocates, law firms, CA, CS and CMA professionals, consultants, freelancers, schools, colleges, coaching centres, local shops, hotels, restaurants, cafés, manufacturers, wholesalers, builders, architects, engineers, real estate businesses, travel agencies, salons, gyms, repair and home service providers, distributors and other local professionals.</p>
          </article>
          <article className="card p-5 sm:p-7">
            <h2 className="text-2xl font-extrabold">From registration to publishing</h2>
            <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-soft">
              {steps.map((step) => <li key={step}>{step}</li>)}
            </ol>
          </article>
        </section>

        <section id="package-terms" className="card scroll-mt-24 p-5 sm:p-7">
          <h2 className="text-2xl font-extrabold">Package terms and exclusions</h2>
          <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-relaxed text-soft">
            {terms.map((term) => <li key={term}>{term}</li>)}
          </ul>
          <div className="mt-5 flex flex-wrap gap-4 text-sm font-semibold text-primary">
            <Link href="/terms">Terms of service</Link>
            <Link href="/privacy">Privacy policy</Link>
            <Link href="/help#support-message">Contact support</Link>
          </div>
        </section>

        <section className="card p-5 sm:p-7">
          <h2 className="mb-3 flex items-center gap-2 text-2xl font-extrabold"><CircleHelp className="h-5 w-5 text-primary" aria-hidden="true" />Frequently asked questions</h2>
          <div className="divide-y divide-line">
            {questions.map(({ question, answer }) => (
              <details key={question} className="py-3">
                <summary className="cursor-pointer font-semibold">{question}</summary>
                <p className="mt-2 text-sm leading-relaxed text-soft">{answer}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="grad-hero rounded-3xl p-6 text-white sm:p-8">
          <h2 className="text-2xl font-extrabold">Bring your business online</h2>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link href="/register" className="btn-primary">Register your business <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
            <Link href="/help#support-message" className="rounded-full border border-white/40 px-4 py-2 text-sm font-semibold hover:bg-white/10">{t("package.ask")}</Link>
          </div>
        </section>
      </div>
      <div className="fixed inset-x-0 bottom-[calc(3.5rem+max(env(safe-area-inset-bottom,0px),6px))] z-40 border-t border-line bg-surface px-4 py-2 md:hidden">
        <Link href="/register" className="btn-primary mx-auto flex max-w-sm">Register your business <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
      </div>
    </div>
  );
}
