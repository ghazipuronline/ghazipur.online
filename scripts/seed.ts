import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import fs from "fs";
import path from "path";

// Match the local app's environment precedence.
for (const file of [".env.local", ".env"]) {
  const envPath = path.resolve(process.cwd(), file);
  if (fs.existsSync(envPath)) process.loadEnvFile(envPath);
}

import { District } from "../src/models/District";
import { User } from "../src/models/User";
import { Category } from "../src/models/Category";
import { Plan } from "../src/models/Plan";
import { Business } from "../src/models/Business";

const ghazipurDefaults = {
  name: "Ghazipur",
  nameHi: "ग़ाज़ीपुर",
  slug: "ghazipur",
  domain: "ghazipur.in",
  isActive: true,
  seoTitle: "Ghazipur.in — Local Business Directory, Shops & Services in Ghazipur",
  seoDesc: "Discover verified shops, hospitals, schools, real estate & local services in Ghazipur.",
  localities: [
    { name: "Lanka", nameHi: "लंका", slug: "lanka", pincode: "233001" },
    { name: "Mahuabagh", nameHi: "महुआबाग", slug: "mahuabagh", pincode: "233001" },
    { name: "Rauza", nameHi: "रौज़ा", slug: "rauza", pincode: "233001" },
    { name: "Saidpur", nameHi: "सैदपुर", slug: "saidpur", pincode: "233304" },
    { name: "Zamania", nameHi: "जमानिया", slug: "zamania", pincode: "232331" },
    { name: "Mohammadabad", nameHi: "मोहम्मदाबाद", slug: "mohammadabad", pincode: "233227" },
    { name: "Gahmar", nameHi: "गहमर", slug: "gahmar", pincode: "232327" },
    { name: "Dildarnagar", nameHi: "दिलदारनगर", slug: "dildarnagar", pincode: "232328" },
    { name: "Ghazipur City (Sadar)", nameHi: "ग़ाज़ीपुर सिटी (सदर)", slug: "ghazipur-city", pincode: "233001" },
    { name: "Jakhania", nameHi: "जखनिया", slug: "jakhania", pincode: "233232" },
    { name: "Sadat", nameHi: "सादात", slug: "sadat", pincode: "233225" },
    { name: "Nandganj", nameHi: "नंदगंज", slug: "nandganj", pincode: "233302" },
  ],
};

// Keep existing slugs so current listings stay linked.
async function seedCategories() {
  const categories: [string, string, string, string][] = [
    ["hospitals-clinics", "Hospitals & Clinics", "अस्पताल व क्लिनिक", "Stethoscope"],
    ["doctors-specialists", "Doctors & Specialists", "डॉक्टर व विशेषज्ञ", "HeartPulse"],
    ["dentists", "Dentists", "दंत चिकित्सक", "Smile"],
    ["diagnostic-labs", "Diagnostic Labs", "डायग्नोस्टिक लैब", "FlaskConical"],
    ["medical-stores", "Medical Stores", "मेडिकल स्टोर", "Pill"],
    ["schools", "Schools", "स्कूल", "School"],
    ["colleges-universities", "Colleges & Universities", "कॉलेज व विश्वविद्यालय", "GraduationCap"],
    ["schools-coaching", "Coaching & Institutes", "कोचिंग व संस्थान", "BookOpen"],
    ["computer-training", "Computer & Skill Training", "कंप्यूटर व स्किल ट्रेनिंग", "Laptop"],
    ["hotels-banquets", "Hotels & Lodges", "होटल व लॉज", "Hotel"],
    ["restaurants-sweets", "Restaurants & Sweets", "रेस्तरां व मिठाई", "UtensilsCrossed"],
    ["banquet-halls", "Banquet Halls", "बैंक्वेट हॉल", "PartyPopper"],
    ["wedding-events", "Wedding & Event Planners", "शादी व इवेंट प्लानर", "Music"],
    ["property-real-estate", "Real Estate & Property", "रियल एस्टेट व प्रॉपर्टी", "Building2"],
    ["electronics-appliances", "Electronics & Appliances", "इलेक्ट्रॉनिक्स व उपकरण", "Tv"],
    ["mobiles-computers", "Mobiles & Computers", "मोबाइल व कंप्यूटर", "Smartphone"],
    ["home-services", "Home Services", "घरेलू सेवाएँ", "Wrench"],
    ["construction-hardware", "Construction & Hardware", "निर्माण व हार्डवेयर", "Hammer"],
    ["furniture-interiors", "Furniture & Interiors", "फ़र्नीचर व इंटीरियर", "Sofa"],
    ["auto-transport", "Auto Dealers & Repair", "ऑटो डीलर व रिपेयर", "Car"],
    ["taxi-travel", "Taxi & Travel", "टैक्सी व ट्रैवल", "Plane"],
    ["packers-couriers", "Packers & Couriers", "पैकर्स व कूरियर", "Truck"],
    ["gyms-fitness", "Gyms & Fitness", "जिम व फ़िटनेस", "Dumbbell"],
    ["beauty-wellness", "Salons, Spa & Beauty", "सैलून, स्पा व ब्यूटी", "Scissors"],
    ["clothing-boutiques", "Clothing & Boutiques", "कपड़े व बुटीक", "Shirt"],
    ["jewellers", "Jewellers", "ज्वेलर्स", "Gem"],
    ["banks-finance", "Banks & Finance", "बैंक व वित्त", "Landmark"],
    ["legal-finance", "Lawyers & CA", "वकील व सीए", "Scale"],
    ["agriculture", "Agriculture & Farm Supplies", "कृषि व खेती सामग्री", "Sprout"],
    ["pet-care", "Pet Care & Vets", "पेट केयर व पशु चिकित्सक", "PawPrint"],
    ["photo-printing", "Photography & Printing", "फ़ोटोग्राफ़ी व प्रिंटिंग", "Camera"],
    ["opticians", "Opticians", "चश्मा व ऑप्टिशियन", "Glasses"],
    ["grocery-supermarkets", "Grocery & Supermarkets", "?????? ? ???????????", "Store"],
    ["bakeries-cafes", "Bakeries & Caf?s", "????? ? ?????", "Cake"],
    ["laundry-dry-cleaning", "Laundry & Dry Cleaning", "???????? ? ????? ????????", "Shirt"],
    ["stationery-bookshops", "Stationery & Bookshops", "???????? ? ?????? ???????", "BookOpen"],
    ["solar-inverter-services", "Solar & Inverter Services", "???? ? ???????? ??????", "Sparkles"],
    ["guest-houses-homestays", "Guest Houses & Homestays", "????? ???? ? ???????", "BedDouble"],
  ];
  await Category.init();
  const result = await Category.bulkWrite(categories.map(([slug, name, nameHi, icon], index) => ({
    updateOne: {
      filter: { slug },
      update: { $setOnInsert: { slug, name, nameHi, icon, sortOrder: index + 1, isActive: true, parentId: null } },
      upsert: true,
    },
  })));
  const records = await Category.find({ slug: { $in: categories.map(([slug]) => slug) } }).lean();
  console.log(`Categories: ${result.upsertedCount} added, ${records.filter((category) => category.isActive).length} active defaults.`);
  return Object.fromEntries(records.map((category) => [category.slug, category]));
}

const defaultPlans = [
  { name: "Free Trial Listing", type: "FREE", price: 0, durationDays: 30, listingLimit: 1, mediaLimit: 20, isFeatured: false },
  { name: "Business Monthly", type: "MONTHLY", price: 999, durationDays: 30, listingLimit: 3, mediaLimit: 50, isFeatured: false },
  { name: "Business Quarterly", type: "CUSTOM", price: 2499, durationDays: 90, listingLimit: 3, mediaLimit: 100, isFeatured: true },
];

async function seedGhazipurDistrict() {
  await District.init();
  const result = await District.updateOne(
    { slug: ghazipurDefaults.slug },
    { $setOnInsert: ghazipurDefaults },
    { upsert: true }
  );
  console.log(result.upsertedCount ? "Ghazipur district added." : "Ghazipur district already exists.");
}

async function seed() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is required");
  if (process.argv.includes("--district-only")) {
    await mongoose.connect(uri);
    await seedGhazipurDistrict();
    await mongoose.disconnect();
    return;
  }

  if (process.argv.includes("--categories-only")) {
    await mongoose.connect(uri);
    await seedCategories();
    await mongoose.disconnect();
    return;
  }

  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const adminSecret = process.env.ADMIN_PASSWORD;
  const demoSellerEmail = "sahil.seller@ghazipur.in";
  const adminOnly = process.argv.includes("--admin-only");
  const setupOnly = process.argv.includes("--setup");
  if (!adminOnly && !setupOnly && adminEmail === demoSellerEmail) {
    throw new Error("ADMIN_EMAIL must differ from the demo seller email");
  }
  if (!adminEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(adminEmail)) {
    throw new Error("Set ADMIN_EMAIL to a valid email address");
  }
  if (!adminSecret || adminSecret.length < 8 || Buffer.byteLength(adminSecret) > 72) {
    throw new Error("Set ADMIN_PASSWORD to at least 8 characters and at most 72 bytes");
  }

  await mongoose.connect(uri);
  console.log("Connected to MongoDB...");

  const adminPassword = await bcrypt.hash(adminSecret, 12);
  await User.init();
  const superAdmin = await User.findOneAndUpdate(
    { email: adminEmail },
    {
      $setOnInsert: {
        name: "Admin User (Super Admin)",
        email: adminEmail,
        phone: "9835000001",
        passwordHash: adminPassword,
        role: "SUPER_ADMIN",
        isActive: true,
      },
    },
    { upsert: true, new: true }
  );
  if (superAdmin.role !== "SUPER_ADMIN" || !superAdmin.isActive) {
    throw new Error("ADMIN_EMAIL belongs to an account that is not an active Super Admin");
  }
  if (!(await bcrypt.compare(adminSecret, superAdmin.passwordHash))) {
    if (!adminOnly) {
      throw new Error("ADMIN_PASSWORD does not match. Run npm run db:seed:admin to sync it.");
    }
    const updated = await User.findOneAndUpdate(
      { _id: superAdmin._id, email: adminEmail, role: "SUPER_ADMIN", isActive: true, passwordHash: superAdmin.passwordHash },
      { $set: { passwordHash: adminPassword } },
      { new: true }
    );
    if (!updated || !(await bcrypt.compare(adminSecret, updated.passwordHash))) {
      throw new Error("Super Admin changed during password sync. Run the command again.");
    }
  }
  if (adminOnly) {
    console.log("Super Admin login verified:", superAdmin.email);
    await mongoose.disconnect();
    return;
  }

  if (setupOnly) {
    await seedGhazipurDistrict();
    await seedCategories();
    for (const plan of defaultPlans) {
      await Plan.updateOne({ name: plan.name }, { $setOnInsert: { ...plan, isActive: true } }, { upsert: true });
    }
    console.log("Database setup complete. Super Admin:", superAdmin.email);
    await mongoose.disconnect();
    return;
  }

  // 2. Districts with Embedded Localities
  const ghazipur = await District.findOneAndUpdate(
    { domain: ghazipurDefaults.domain },
    ghazipurDefaults,
    { upsert: true, new: true }
  );

  await District.findOneAndUpdate(
    { domain: "varanasi.in" },
    {
      name: "Varanasi",
      nameHi: "वाराणसी",
      slug: "varanasi",
      domain: "varanasi.in",
      isActive: true,
      seoTitle: "Varanasi.in — Local Business Directory in Varanasi",
      seoDesc: "Find trusted local businesses and service providers across Varanasi.",
      localities: [
        { name: "Sigra", slug: "sigra", pincode: "221010" },
        { name: "Lanka BHU", slug: "lanka-bhu", pincode: "221005" },
      ],
    },
    { upsert: true, new: true }
  );

  await District.findOneAndUpdate(
    { domain: "lucknow.in" },
    {
      name: "Lucknow",
      slug: "lucknow",
      domain: "lucknow.in",
      isActive: false,
      seoTitle: "Lucknow.in — Local Business Directory in Lucknow",
      seoDesc: "Explore local businesses, professionals, and services in Lucknow.",
      localities: [{ name: "Gomti Nagar", slug: "gomti-nagar", pincode: "226010" }],
    },
    { upsert: true, new: true }
  );

  const cat = await seedCategories();
  const hospitals = cat["hospitals-clinics"];
  const electronics = cat["electronics-appliances"];

  // 4. Dynamic Pricing Plans
  // Plans: free for the first month, then Rs 999 (1 month, 3 listings) and Rs 2499 (3 months, 3 listings, sponsored).
  for (const pl of defaultPlans) await Plan.findOneAndUpdate({ name: pl.name }, { ...pl, isActive: true }, { upsert: true });
  await Plan.updateMany({ name: { $in: ["Free Basic Listing", "Ghazipur Growth Yearly", "Featured Spotlight Monthly"] } }, { isActive: false });

  // 5. Demo Seller (Sahil) + Approved & Pending Businesses
  const sellerPassword = await bcrypt.hash("Sahil@Seller2026", 12);
  const seller = await User.findOneAndUpdate(
    { email: demoSellerEmail, role: "SELLER" },
    {
      name: "Demo Seller",
      email: demoSellerEmail,
      phone: "9415012345",
      passwordHash: sellerPassword,
      role: "SELLER",
      emailVerified: new Date(),
      isActive: true,
    },
    { upsert: true, new: true }
  );

  await Business.findOneAndUpdate(
    { slug: "purvanchal-multi-speciality-hospital-ghazipur" },
    {
      ownerId: seller._id,
      districtId: ghazipur._id,
      localitySlug: "lanka",
      localityName: "Lanka",
      categoryId: hospitals._id,
      name: "Purvanchal Multi-Speciality Hospital",
      slug: "purvanchal-multi-speciality-hospital-ghazipur",
      description: "24x7 Emergency, Orthopedics, General Medicine & Diagnostic Lab in Lanka, Ghazipur.",
      ownerContact: "Dr. R. K. Singh",
      publicPhone: "+919415012345",
      address: "Near Lanka Maidan, Station Road, Ghazipur",
      pincode: "233001",
      status: "APPROVED",
      isVerified: true,
      isFeatured: true,
      yearEstablished: 2016,
      services: [
        { title: "24x7 Trauma & Emergency", description: "Round-the-clock ambulance & emergency care", price: 500 },
        { title: "Full Body Health Checkup", description: "Complete blood profile, ECG & consultation", price: 1499 },
      ],
    },
    { upsert: true, new: true }
  );

  await Business.findOneAndUpdate(
    { slug: "sahil-electronics-solar-mahuabagh" },
    {
      ownerId: seller._id,
      districtId: ghazipur._id,
      localitySlug: "mahuabagh",
      localityName: "Mahuabagh",
      categoryId: electronics._id,
      name: "Sahil Electronics & Solar Hub",
      slug: "sahil-electronics-solar-mahuabagh",
      description: "Authorized dealer for ACs, Refrigerators, Inverters and Rooftop Solar installations.",
      ownerContact: "Admin User",
      publicPhone: "+919415099887",
      address: "Main Market, Mahuabagh, Ghazipur",
      pincode: "233001",
      status: "PENDING_APPROVAL",
      isVerified: false,
      isFeatured: false,
    },
    { upsert: true, new: true }
  );

  // 6. Optional extra demo listings: `npm run db:seed -- --demo`
  if (process.argv.includes("--demo")) {
    const demos = [
      ["Gyan Deep Coaching Classes", "schools-coaching", "rauza", "Rauza", "Maths, Science and competitive exam batches for classes 8 to 12.", "+919415011111", "Rauza Chauraha, Ghazipur", true],
      ["Kashi Sweets & Restaurant", "restaurants-sweets", "lanka", "Lanka", "Fresh mithai, chaat and family dining. Order for weddings and functions.", "+919415022222", "Lanka Road, Ghazipur", false],
      ["Ganga View Banquet", "banquet-halls", "saidpur", "Saidpur", "Air-conditioned banquet hall with catering and parking for 300 guests.", "+919415033333", "NH-31, Saidpur", true],
      ["Quick Fix Plumbing & Electric", "home-services", "mahuabagh", "Mahuabagh", "Plumbers and electricians at your door within 60 minutes.", "+919415044444", "Mahuabagh Market, Ghazipur", false],
      ["Rose Glow Beauty Studio", "beauty-wellness", "lanka", "Lanka", "Bridal makeup, skin and hair care by trained professionals.", "+919415055555", "Near Lanka Maidan, Ghazipur", false],
      ["Advocate A. K. Rai & Associates", "legal-finance", "rauza", "Rauza", "Civil, property and family matters at the District Court.", "+919415066666", "Collectorate Road, Ghazipur", false],
      ["Purvanchal Motors", "auto-transport", "zamania", "Zamania", "Two-wheeler sales, service and genuine spare parts.", "+919415077777", "Station Road, Zamania", false],
    ] as const;
    for (const [name, c, locSlug, locName, description, phone, address, featured] of demos) {
      const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") + "-ghazipur";
      await Business.findOneAndUpdate(
        { slug },
        { ownerId: seller._id, districtId: ghazipur._id, categoryId: cat[c]._id, localitySlug: locSlug, localityName: locName, name, slug, description,
          ownerContact: "Demo Owner", publicPhone: phone, address, pincode: "233001", status: "APPROVED", isVerified: true, isFeatured: featured, callClicks: 12 + name.length, profileViews: 80 + name.length * 3 },
        { upsert: true, new: true }
      );
    }
    console.log("Demo listings added.");
  }

  console.log("MongoDB Seed completed! Super Admin:", superAdmin.email);
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
