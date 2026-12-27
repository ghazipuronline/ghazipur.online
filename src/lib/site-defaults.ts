import type { Locale } from "./i18n/dict";

export type Bi = { en: string; hi: string };
export interface Slide { image: string; title: Bi; subtitle: Bi; cta: Bi; href: string }
export interface Promo { image: string; title: Bi; sub: Bi; href: string; from: string; to: string }
export interface Faq { q: Bi; a: Bi }
export interface PageDoc { title: Bi; body: Bi }

export interface SiteContent {
  general: { siteName: string; tagline: Bi; announcement: { enabled: boolean; text: Bi; link: string } };
  contact: { phone: string; whatsapp: string; email: string; address: Bi; hours: Bi };
  social: { facebook: string; instagram: string; youtube: string; x: string; linkedin: string };
  home: { activeUsers: { mode: string; count: string; label: Bi }; heroTitle: Bi; heroSub: Bi; slides: Slide[]; promos: Promo[]; sellTitle: Bi; sellBody: Bi };
  footer: { about: Bi };
  pages: { about: PageDoc & { adminName: Bi; adminIntro: Bi; photo: string; video: string; featuredVideo: string; additionalVideo: string; media: { id: string; url: string; type: "image" | "video" }[] }; privacy: PageDoc; terms: PageDoc; disclaimer: PageDoc; help: { title: Bi; intro: Bi; faqs: Faq[] } };
  seo: { title: Bi; description: Bi };
}

export const L = (v: Bi | undefined, locale: Locale) => (v ? v[locale] || v.en : "");

const ABOUT_EN = `Ghazipur Online is the local business directory built for the people of Ghazipur. We help you find hospitals, schools, shops, hotels, restaurants and trusted professionals near you, and call them directly.

## Our mission
To put every honest local business of Ghazipur in front of customers, and to make it simple for customers to reach them without a middleman.

## Contact us
Write to us from the Help and Support page. We read every message.`;
const ABOUT_HI = `ग़ाज़ीपुर ऑनलाइन ग़ाज़ीपुर के लोगों के लिए बनी स्थानीय बिज़नेस डायरेक्टरी है। यहाँ आप अपने आस-पास के अस्पताल, स्कूल, दुकानें, होटल, रेस्तरां और भरोसेमंद पेशेवर खोज सकते हैं और सीधे कॉल कर सकते हैं।

## हमारा उद्देश्य
ग़ाज़ीपुर के हर ईमानदार स्थानीय व्यवसाय को ग्राहकों तक पहुँचाना, और ग्राहकों के लिए बिना बिचौलिए के उन तक पहुँचना आसान बनाना।

## संपर्क करें
हेल्प एंड सपोर्ट पेज से हमें लिखें। हम हर संदेश पढ़ते हैं।`;

const PRIVACY_EN = `This policy explains what information Ghazipur Online collects and how we use it. By using the website you agree to it.

## Information we collect
- Account details you give us: name, email, phone number and password (stored as a secure hash).
- Business details you publish: name, address, phone, description, photos and videos.
- Basic usage data such as pages viewed and call button clicks, used to show businesses their statistics.
- Messages you send through the Help and Support form.

## How we use it
- To create and run your seller account and show your listing to customers.
- To verify listings and prevent fraud or duplicate entries.
- To send one-time codes to your email for sign in and registration.
- To improve the website and answer your questions.

## What we do not do
- We do not sell your personal data.
- A business phone number you publish is public by design, because customers need it to call you.

## Cookies and local storage
We use cookies to keep you signed in and to remember your language. Your theme choice is saved in your browser.

## Photos and videos
Media you upload is stored on our servers and displayed on your listing. You can remove it from your dashboard at any time.

## Your choices
You can ask us to correct or delete your account and listing by writing from the Help and Support page.

## Changes
We may update this policy. The latest version is always on this page.`;
const TERMS_EN = `Please read these terms before using Ghazipur Online. By using the website you accept them.

## Using the website
You must give correct information. You are responsible for everything you publish on your listing.

## Listings
- Every listing is reviewed. We may approve, reject, suspend or remove a listing at our discretion.
- At least one clear photo of the business is required.
- You must be the owner of the business or authorised to list it.
- Do not post false, misleading, illegal or copied content.

## Photos and videos
You confirm that you own the media you upload or have permission to use it. Content that is unlawful, adult or violates someone else's rights will be removed.

## Calls and transactions
Ghazipur Online only connects customers and businesses. Any deal, payment or service is between you and the other party. We are not responsible for the quality of goods or services.

## Paid plans
If a plan has a fee, the price and duration are shown when you choose it. Fees already paid are non-refundable unless stated on the plan.

## Suspension
We can suspend accounts that break these terms or misuse the service.

## Limitation of liability
The website is provided as is. We try to keep information accurate but cannot guarantee it.

## Governing law
These terms are governed by the laws of India. Disputes are subject to the courts at Ghazipur, Uttar Pradesh.`;
const DISCLAIMER_EN = `Information on Ghazipur Online is provided by business owners and reviewed by our team, but we cannot guarantee that it is complete or up to date.

## Not professional advice
Listings of doctors, lawyers, financial or other professionals are for information only. Please verify credentials before you rely on a service.

## Third-party content
Maps, links and embedded content may come from other services. We do not control them.

## Check before you pay
Never pay in advance to a stranger. Visit the business and confirm prices and details first.

## Report a problem
If you see a wrong or misleading listing, tell us from the Help and Support page and we will look into it.`;

const bi = (en: string, hi: string): Bi => ({ en, hi });

export const ROYAL_PROMO_GRADIENTS = {
  repairs: { from: "#274BC4", to: "#1E369A" },
  quotes: { from: "#3458C4", to: "#223E9B" },
};

export const SITE_DEFAULTS: SiteContent = {
  general: {
    siteName: "Ghazipur Online",
    tagline: bi("Ghazipur Ka Business, Ab Online.", "गाज़ीपुर का बिज़नेस, अब ऑनलाइन।"),
    announcement: { enabled: false, text: bi("List your Ghazipur business this month.", "इस महीने अपना ग़ाज़ीपुर का व्यवसाय सूचीबद्ध करें।"), link: "/register" },
  },
  contact: {
    phone: "+91 82965 31599",
    whatsapp: "918296531599",
    email: "ghazipurbusinessonline@gmail.com",
    address: bi("Muhammadpur Chahuraha Near Alampatti Ghazipur Uttar Pradesh", "मुहम्मदपुर चौराहा, आलमपट्टी के पास, गाज़ीपुर, उत्तर प्रदेश"),
    hours: bi("Monday to Saturday, 10 AM to 7 PM", "सोमवार से शनिवार, सुबह 10 से शाम 7 बजे"),
  },
  social: {
    facebook: "https://www.facebook.com/ghazipuronline",
    instagram: "https://www.instagram.com/ghazipuronline",
    youtube: "https://www.youtube.com/@ghazipuronline",
    x: "https://x.com/ghazipuronline",
    linkedin: "https://www.linkedin.com/company/ghazipuronline",
  },
  home: {
    activeUsers: { mode: "static", count: "2159", label: bi("Active users", "सक्रिय उपयोगकर्ता") },
    heroTitle: bi("Find Local Businesses & Services in {district}", "{district} में स्थानीय व्यवसाय और सेवाएँ खोजें"),
    heroSub: bi("Hospitals, schools, hotels, shops and more. Call them directly.", "अस्पताल, स्कूल, होटल, दुकानें और बहुत कुछ। सीधे कॉल करें।"),
    slides: [
      { image: "/ghazipur/ganga-ghat.jpg", title: bi("Everything in Ghazipur, one call away", "पूरा ग़ाज़ीपुर, बस एक कॉल दूर"), subtitle: bi("Verified local businesses with direct phone numbers.", "वेरिफ़ाइड लोकल व्यवसाय, सीधे फ़ोन नंबर के साथ।"), cta: bi("Browse businesses", "व्यवसाय देखें"), href: "/search" },
      { image: "/ghazipur/banquet.jpg", title: bi("Banquet halls for every occasion", "हर अवसर के लिए बैंक्वेट हॉल"), subtitle: bi("Compare halls near you and call the owner.", "अपने पास के हॉल देखें और मालिक को कॉल करें।"), cta: bi("See halls", "हॉल देखें"), href: "/search?category=banquet-halls" },
      { image: "", title: bi("List your business", "अपना व्यवसाय जोड़ें"), subtitle: bi("Photos, videos, map and QR code on your own page.", "अपने पेज पर फ़ोटो, वीडियो, मैप और QR कोड।"), cta: bi("Listing", "लिस्टिंग"), href: "/register" },
    ],
    promos: [
      { image: "/promo/doctor.webp", title: bi("Doctors", "डॉक्टर"), sub: bi("Book now", "अभी मिलें"), href: "/search?category=doctors-specialists", from: "#0f9d6b", to: "#0a7a55" },
      { image: "/promo/realestate.webp", title: bi("Real Estate", "रियल एस्टेट"), sub: bi("Finest agents", "बेहतरीन एजेंट"), href: "/search?category=property-real-estate", from: "#6d5dfc", to: "#4b3fd6" },
      { image: "/promo/repair.webp", title: bi("Repairs & Services", "रिपेयर व सेवाएँ"), sub: bi("Get nearest vendor", "नज़दीकी विक्रेता पाएँ"), href: "/search?category=home-services", ...ROYAL_PROMO_GRADIENTS.repairs },
      { image: "/promo/b2b.webp", title: bi("Quick Quotes", "क्विक कोट्स"), sub: bi("Compare prices", "दाम की तुलना करें"), href: "/search?category=packers-couriers", ...ROYAL_PROMO_GRADIENTS.quotes },
    ],
    sellTitle: bi("Get Your Business Listed Online", "अपने व्यवसाय को ऑनलाइन सूचीबद्ध करें"),
    sellBody: bi("Create your business profile in under 2 minutes. Add photos and videos, get a map and QR code, and receive calls directly.", "2 मिनट से कम में अपनी बिज़नेस प्रोफ़ाइल बनाएँ। फ़ोटो और वीडियो जोड़ें, मैप और QR कोड पाएँ और सीधे कॉल पाएँ।"),
  },
  footer: { about: bi("Find hospitals, schools, hotels, restaurants and trusted professionals in Ghazipur. Call them directly. No middlemen.", "ग़ाज़ीपुर के अस्पताल, स्कूल, होटल, रेस्तरां और भरोसेमंद पेशेवर खोजें। सीधे कॉल करें। कोई बिचौलिया नहीं।") },
  pages: {
    about: { title: bi("About Ghazipur Online", "ग़ाज़ीपुर ऑनलाइन के बारे में"), body: bi(ABOUT_EN, ABOUT_HI), adminName: bi("", ""), adminIntro: bi("", ""), photo: "", video: "", featuredVideo: "/ghazipur/about-intro.mp4", additionalVideo: "/ghazipur/about-second.mp4", media: [] },
    privacy: { title: bi("Privacy Policy", "गोपनीयता नीति"), body: bi(PRIVACY_EN, PRIVACY_EN) },
    terms: { title: bi("Terms and Conditions", "नियम व शर्तें"), body: bi(TERMS_EN, TERMS_EN) },
    disclaimer: { title: bi("Disclaimer", "अस्वीकरण"), body: bi(DISCLAIMER_EN, DISCLAIMER_EN) },
    help: {
      title: bi("Help and Support", "हेल्प एंड सपोर्ट"),
      intro: bi("Find quick answers below, or send us a message. We usually reply within one working day.", "नीचे जल्दी जवाब देखें, या हमें संदेश भेजें। हम आमतौर पर एक कार्यदिवस में जवाब देते हैं।"),
      faqs: [
        { q: bi("How do I list my business?", "मैं अपना व्यवसाय कैसे जोड़ूँ?"), a: bi("Open Listing, enter your business details and verify your email. Then apply any coupon, complete payment and enter the 12-digit UTR. Our team checks the payment before reviewing your listing.", "लिस्टिंग खोलें, व्यवसाय की जानकारी भरें और ईमेल की पुष्टि करें। फिर कूपन लगाएँ, भुगतान करें और 12 अंकों का UTR दर्ज करें। हमारी टीम भुगतान की पुष्टि के बाद लिस्टिंग की समीक्षा करेगी।") },
        { q: bi("How much does a listing cost?", "लिस्टिंग की कीमत क्या है?"), a: bi("See the package page for current pricing. Apply a valid coupon at checkout to see your final amount.", "मौजूदा कीमत पैकेज पेज पर देखें। अंतिम राशि के लिए चेकआउट पर वैध कूपन लगाएँ।") },
        { q: bi("How many photos and videos can I add?", "मैं कितनी फ़ोटो और वीडियो जोड़ सकता हूँ?"), a: bi("As many as you like. At least one photo is required. Photos up to 12 MB and videos up to 80 MB each.", "जितनी चाहें। कम से कम एक फ़ोटो ज़रूरी है। हर फ़ोटो 12 MB तक और वीडियो 80 MB तक।") },
        { q: bi("How long does approval take?", "अप्रूवल में कितना समय लगता है?"), a: bi("Usually within one working day. You can see the status in your dashboard.", "आमतौर पर एक कार्यदिवस के भीतर। स्टेटस आप अपने डैशबोर्ड में देख सकते हैं।") },
        { q: bi("My listing was rejected. What now?", "मेरी लिस्टिंग रिजेक्ट हो गई, अब क्या करूँ?"), a: bi("Open your dashboard and read the reason in the review history. Fix the issue and submit again, or write to us for help.", "डैशबोर्ड में समीक्षा इतिहास में कारण पढ़ें। सुधार करके दोबारा जमा करें, या हमें लिखें।") },
        { q: bi("How do I change photos or details later?", "मैं बाद में फ़ोटो या जानकारी कैसे बदलूँ?"), a: bi("Open your dashboard and use Manage photos and videos on the listing. For other changes, send us a message.", "डैशबोर्ड खोलें और लिस्टिंग पर फ़ोटो और वीडियो प्रबंधित करें चुनें। बाकी बदलाव के लिए हमें संदेश भेजें।") },
        { q: bi("I am a customer. How do I contact a business?", "मैं ग्राहक हूँ, व्यवसाय से कैसे संपर्क करूँ?"), a: bi("Open the business page and tap Call or WhatsApp. You talk to the owner directly.", "व्यवसाय का पेज खोलें और कॉल या व्हाट्सऐप दबाएँ। आप सीधे मालिक से बात करते हैं।") },
        { q: bi("How do I report a wrong listing?", "गलत लिस्टिंग की शिकायत कैसे करूँ?"), a: bi("Send us a message with the business name and what is wrong. We will review it.", "व्यवसाय का नाम और गलती बताते हुए हमें संदेश भेजें। हम जाँच करेंगे।") },
      ],
    },
  },
  seo: { title: bi("Ghazipur Online: Local Business Directory", "ग़ाज़ीपुर ऑनलाइन: स्थानीय बिज़नेस डायरेक्टरी"), description: bi("Find hospitals, schools, hotels, restaurants, shops and services in Ghazipur. Call businesses directly.", "ग़ाज़ीपुर के अस्पताल, स्कूल, होटल, रेस्तरां, दुकानें और सेवाएँ खोजें। सीधे कॉल करें।") },
};
