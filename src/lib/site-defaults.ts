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
  pages: { about: PageDoc; privacy: PageDoc; terms: PageDoc; disclaimer: PageDoc; help: { title: Bi; intro: Bi; faqs: Faq[] } };
  seo: { title: Bi; description: Bi };
}

export const L = (v: Bi | undefined, locale: Locale) => (v ? v[locale] || v.en : "");

const ABOUT_EN = `Ghazipur Online is the local business directory built for the people of Ghazipur. We help you find hospitals, schools, shops, hotels, restaurants and trusted professionals near you, and call them directly.

## Our mission
To put every honest local business of Ghazipur in front of customers, and to make it simple for customers to reach them without a middleman.

## What makes us different
- Every listing is reviewed by our team before it goes live.
- You get the owner's phone number. We do not sell your number or charge commission on calls.
- Listings carry photos and videos, a satellite map and a QR code you can share.
- Available in English and Hindi, in light and dark mode.

## For business owners
Create a free profile in a few minutes. Add photos, videos, your address and services, and start receiving calls from customers around you.

## Contact us
Write to us from the Help and Support page. We read every message.`;
const ABOUT_HI = `ग़ाज़ीपुर ऑनलाइन ग़ाज़ीपुर के लोगों के लिए बनी स्थानीय बिज़नेस डायरेक्टरी है। यहाँ आप अपने आस-पास के अस्पताल, स्कूल, दुकानें, होटल, रेस्तरां और भरोसेमंद पेशेवर खोज सकते हैं और सीधे कॉल कर सकते हैं।

## हमारा उद्देश्य
ग़ाज़ीपुर के हर ईमानदार स्थानीय व्यवसाय को ग्राहकों तक पहुँचाना, और ग्राहकों के लिए बिना बिचौलिए के उन तक पहुँचना आसान बनाना।

## हम अलग कैसे हैं
- हर लिस्टिंग लाइव होने से पहले हमारी टीम जाँचती है।
- आपको मालिक का फ़ोन नंबर मिलता है। हम आपका नंबर नहीं बेचते और कॉल पर कमीशन नहीं लेते।
- लिस्टिंग में फ़ोटो, वीडियो, सैटेलाइट मैप और शेयर करने लायक QR कोड होता है।
- अंग्रेज़ी और हिंदी में, लाइट और डार्क मोड के साथ।

## व्यवसायियों के लिए
कुछ ही मिनटों में मुफ़्त प्रोफ़ाइल बनाएँ। फ़ोटो, वीडियो, पता और सेवाएँ जोड़ें और अपने आस-पास के ग्राहकों से कॉल पाएँ।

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
    tagline: bi("Ghazipur's local business directory", "ग़ाज़ीपुर की स्थानीय बिज़नेस डायरेक्टरी"),
    announcement: { enabled: false, text: bi("Free listing for every Ghazipur business this month.", "इस महीने ग़ाज़ीपुर के हर व्यवसाय की लिस्टिंग मुफ़्त।"), link: "/register" },
  },
  contact: {
    phone: "+91 82965 31599",
    whatsapp: "918296531599",
    email: "ghazipuronline@gmail.com",
    address: bi("Ghazipur, Uttar Pradesh 233001, India", "ग़ाज़ीपुर, उत्तर प्रदेश 233001, भारत"),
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
    heroTitle: bi("Search across {count}+ businesses in {district}", "{district} के {count}+ व्यवसायों में खोजें"),
    heroSub: bi("Hospitals, schools, hotels, shops and more. Call them directly.", "अस्पताल, स्कूल, होटल, दुकानें और बहुत कुछ। सीधे कॉल करें।"),
    slides: [
      { image: "/ghazipur/ganga-ghat.jpg", title: bi("Everything in Ghazipur, one call away", "पूरा ग़ाज़ीपुर, बस एक कॉल दूर"), subtitle: bi("Verified local businesses with direct phone numbers.", "वेरिफ़ाइड लोकल व्यवसाय, सीधे फ़ोन नंबर के साथ।"), cta: bi("Browse businesses", "व्यवसाय देखें"), href: "/search" },
      { image: "/ghazipur/banquet.jpg", title: bi("Banquet halls for every occasion", "हर अवसर के लिए बैंक्वेट हॉल"), subtitle: bi("Compare halls near you and call the owner.", "अपने पास के हॉल देखें और मालिक को कॉल करें।"), cta: bi("See halls", "हॉल देखें"), href: "/search?category=banquet-halls" },
      { image: "", title: bi("List your business for free", "अपना व्यवसाय मुफ़्त जोड़ें"), subtitle: bi("Photos, videos, map and QR code on your own page.", "अपने पेज पर फ़ोटो, वीडियो, मैप और QR कोड।"), cta: bi("Free listing", "मुफ़्त लिस्टिंग"), href: "/register" },
    ],
    promos: [
      { image: "/promo/doctor.webp", title: bi("Doctors", "डॉक्टर"), sub: bi("Book now", "अभी मिलें"), href: "/search?category=doctors-specialists", from: "#0f9d6b", to: "#0a7a55" },
      { image: "/promo/realestate.webp", title: bi("Real Estate", "रियल एस्टेट"), sub: bi("Finest agents", "बेहतरीन एजेंट"), href: "/search?category=property-real-estate", from: "#6d5dfc", to: "#4b3fd6" },
      { image: "/promo/repair.webp", title: bi("Repairs & Services", "रिपेयर व सेवाएँ"), sub: bi("Get nearest vendor", "नज़दीकी विक्रेता पाएँ"), href: "/search?category=home-services", ...ROYAL_PROMO_GRADIENTS.repairs },
      { image: "/promo/b2b.webp", title: bi("Quick Quotes", "क्विक कोट्स"), sub: bi("Compare prices", "दाम की तुलना करें"), href: "/search?category=packers-couriers", ...ROYAL_PROMO_GRADIENTS.quotes },
    ],
    sellTitle: bi("Connect with customers across {district}", "{district} के ग्राहकों से जुड़ें"),
    sellBody: bi("Create your business profile in under 2 minutes. Add photos and videos, get a map and QR code, and receive calls directly.", "2 मिनट से कम में अपनी बिज़नेस प्रोफ़ाइल बनाएँ। फ़ोटो और वीडियो जोड़ें, मैप और QR कोड पाएँ और सीधे कॉल पाएँ।"),
  },
  footer: { about: bi("Find hospitals, schools, hotels, restaurants and trusted professionals in Ghazipur. Call them directly. No middlemen.", "ग़ाज़ीपुर के अस्पताल, स्कूल, होटल, रेस्तरां और भरोसेमंद पेशेवर खोजें। सीधे कॉल करें। कोई बिचौलिया नहीं।") },
  pages: {
    about: { title: bi("About Ghazipur Online", "ग़ाज़ीपुर ऑनलाइन के बारे में"), body: bi(ABOUT_EN, ABOUT_HI) },
    privacy: { title: bi("Privacy Policy", "गोपनीयता नीति"), body: bi(PRIVACY_EN, PRIVACY_EN) },
    terms: { title: bi("Terms and Conditions", "नियम व शर्तें"), body: bi(TERMS_EN, TERMS_EN) },
    disclaimer: { title: bi("Disclaimer", "अस्वीकरण"), body: bi(DISCLAIMER_EN, DISCLAIMER_EN) },
    help: {
      title: bi("Help and Support", "हेल्प एंड सपोर्ट"),
      intro: bi("Find quick answers below, or send us a message. We usually reply within one working day.", "नीचे जल्दी जवाब देखें, या हमें संदेश भेजें। हम आमतौर पर एक कार्यदिवस में जवाब देते हैं।"),
      faqs: [
        { q: bi("How do I list my business?", "मैं अपना व्यवसाय कैसे जोड़ूँ?"), a: bi("Click Free Listing, fill in your business details, add at least one photo, verify your email with the code we send, and submit. Our team reviews it before it goes live.", "मुफ़्त लिस्टिंग पर क्लिक करें, व्यवसाय की जानकारी भरें, कम से कम एक फ़ोटो जोड़ें, ईमेल पर आए कोड से वेरिफ़ाई करें और जमा करें। लाइव होने से पहले हमारी टीम जाँचती है।") },
        { q: bi("Is listing really free?", "क्या लिस्टिंग सच में मुफ़्त है?"), a: bi("Yes, the basic listing is free. Paid plans add sponsored placement and more photos.", "हाँ, बेसिक लिस्टिंग मुफ़्त है। पेड प्लान में स्पॉन्सर्ड प्लेसमेंट और ज़्यादा फ़ोटो मिलते हैं।") },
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
