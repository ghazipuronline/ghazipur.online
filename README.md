# Ghazipur Online: Multi-District Business Directory
Next.js 15 + MongoDB (Mongoose) + NextAuth. Bilingual (English / हिंदी) with light and dark themes.

## Quick setup
1. `npm install`
2. Keep your existing `.env.local` (or copy `.env.example`). Needs `MONGODB_URI` and `NEXTAUTH_SECRET`.
   Optional: `NEXT_PUBLIC_SITE_URL` (used for sitemap, QR and share links).
3. `npm run db:seed` (add `-- --demo` for 7 extra sample listings)
4. `npm run dev`

## Seeded logins
- Super Admin: `admin@ghazipur.in` / `Admin@ghazipur2026`
- Demo Seller: `sahil.seller@ghazipur.in` / `Sahil@Seller2026`
Change these passwords before going live.

## Plans
Free Trial Listing (Rs 0, 1 listing, 30 days), Business Monthly (Rs 999, 3 listings, 30 days), Business Quarterly (Rs 2499, 3 listings, 90 days, sponsored). Run `npm run db:seed` to create them (old demo plans are switched off).
- The plan clock starts when the listing is approved. After it ends the listing disappears from the public site until renewed.
- There is no online payment yet. The seller taps "Upgrade or renew" (opens WhatsApp). After you receive payment, open Admin, All listings and choose the plan in the Plan column. The new period starts that day.
- A seller can add as many listings as their best live plan allows. Older listings that have no plan are not limited.

## Loading screen
First page load shows the logo with a 1 to 100% counter (pure CSS, visible even before JavaScript loads, and only if loading takes more than about 0.35 s). Page-to-page loading shows the same logo loader.

## Active users card
Home page, top right. Admin, Website content, Home page: choose "Fixed number" (default 2159) or "Live" (real visitors in the last 3 minutes). Fixed is only a display number.

## Photos and videos
- Sellers must add at least one photo and can add any number of photos and videos (photo up to 12 MB, video up to 80 MB; large photos are resized in the browser).
- Files are stored inside your MongoDB (GridFS) and served from `/api/media/<id>`. No extra service needed.
- Hosting note: some hosts (for example Vercel) limit request size to about 4.5 MB. For videos use a server or VPS, or move storage to S3/Cloudinary later.
- Files uploaded but never attached to a listing stay in the database; delete them occasionally.

## Website content (CMS)
Admin, then "Website content": banners, promo cards, home texts, contact details, 5 social links, footer text, About, Privacy, Terms, Disclaimer, Help FAQs and SEO. Every text has English and Hindi fields. "Restore defaults" resets a section.
Social links and contact details are placeholders. Replace them with your real accounts.
The Privacy, Terms and Disclaimer texts are general templates. Have a lawyer review them before launch.

## Map
Each listing page shows a satellite Google Map under the QR and details. Sellers can paste a Google Maps link or "lat, lng" for an exact pin. Otherwise the address is used.

## Images used
`public/promo/*` (doctor, real estate, repair, b2b) came from Justdial's website. They are Justdial's property. Replace them with your own or licensed images before you go live (Admin, Website content, Home page, Promo cards).
`public/ghazipur/ganga-ghat.jpg` and `ghat-morning.jpg` look like Varanasi ghats. Replace with Ghazipur photos.

## Mobile app feel
On phones the site shows an Instagram-style bottom bar (Home, Browse, Add, Categories, Profile) with a categories bottom sheet. It is installable from the browser.

## Admin panel
Overview with charts, All listings, Sellers, Categories, Website content, Plans, Districts, Support inbox, Activity log.

## What's new
- **Design**: sunrise (light) and dusk (dark) themes built from the logo's navy and saffron. Theme switch uses a circular reveal. Preference is saved and follows the OS on first visit.
- **Language**: EN / हिं toggle, saved in a cookie. Category, locality and district names have Hindi fields (`nameHi`).
- **Logo**: `public/brand/` has light, dark and mark-only versions, plus favicon (`src/app/icon.png`) and the share image.
- **Search**: live suggestions (`/api/search/suggest`), sorting, pagination, category chips.
- **Business page**: WhatsApp, directions, share, QR, similar businesses, SEO metadata and JSON-LD.
- **Seller flow**: 2-step registration with categories and localities loaded from the database.
- **Admin**: themed panel, toasts instead of alerts, plan on/off switch (hidden plans disappear from the home page).
- **Backend hardening**: input validation (zod), rate limits on call clicks, suggestions and registration, ObjectId checks, `/api/health`, `sitemap.xml`, `robots.txt`, security headers, `trustHost` for production, safe `callbackUrl` after login.

## Adding a language name
Add `nameHi` to a Category, District or locality in MongoDB. If missing, the app falls back to a built-in map, then to English.
