/**
 * Dev seed: demo accounts plus the caregivers, bookings and reviews that the
 * public site renders from the database. Idempotent — safe to re-run.
 *
 * Guarded on purpose — run it only against a dev database:
 *   ALLOW_SEED=1 npm run seed
 * (package script loads .env via node --env-file)
 *
 * Demo password for all three accounts is the same one shown by the
 * login page's demo autofill buttons. Change it after first login.
 */
import bcrypt from "bcryptjs";
import mongoose from "mongoose";

if (process.env.ALLOW_SEED !== "1") {
  console.error("Refusing to seed: set ALLOW_SEED=1 (dev databases only).");
  process.exit(1);
}
if (process.env.NODE_ENV === "production") {
  console.error("Refusing to seed a production environment.");
  process.exit(1);
}
if (!process.env.MONGODB_URI) {
  console.error("MONGODB_URI is not set (expected via .env).");
  process.exit(1);
}

const loose = (name, collection) =>
  mongoose.models[name] ||
  mongoose.model(name, new mongoose.Schema({}, { strict: false, timestamps: true }), collection);

const User = loose("SeedUser", "users");
const CaregiverProfile = loose("SeedCaregiverProfile", "caregiverprofiles");
const Booking = loose("SeedBooking", "bookings");
const Review = loose("SeedReview", "reviews");

const DEMO_PASSWORD = "User#1";

const DEMO_USERS = [
  { email: "adminone@gmail.com", nidNo: "SEED-ADMIN-001", name: "Demo Admin", contact: "+8801000000001", role: "admin" },
  { email: "userone@gmail.com", nidNo: "SEED-USER-001", name: "Demo Customer", contact: "+8801000000002", role: "customer" },
  { email: "caregiverone@gmail.com", nidNo: "SEED-CAREGIVER-001", name: "Demo Caregiver", contact: "+8801000000003", role: "caregiver",
    profile: { category: "child", bio: "Demo caregiver profile for trying the caregiver dashboard.", location: "Dhaka", hourlyRate: 250, experienceYears: 3, languages: ["Bangla", "English"] } },
];

const CAREGIVERS = [
  { email: "nusrat.jahan@guardiannest.test", name: "Nusrat Jahan", img: "caregiver-nusrat", category: "child", location: "Dhanmondi, Dhaka", rate: 220, years: 6, langs: ["Bangla", "English"], bio: "Six years caring for infants and toddlers, from feeding routines to sleep schedules. Parents get a short written update after every visit." },
  { email: "rahim.uddin@guardiannest.test", name: "Rahim Uddin", img: "caregiver-rahim", category: "elderly", location: "Mirpur, Dhaka", rate: 260, years: 8, langs: ["Bangla"], bio: "Patient, mobility-trained companion for seniors — medication reminders, morning walks, and honest daily updates to family members." },
  { email: "farhana.akter@guardiannest.test", name: "Farhana Akter", img: "caregiver-farhana", category: "sick", location: "Uttara, Dhaka", rate: 320, years: 5, langs: ["Bangla", "English"], bio: "Trained in post-illness home care: hygiene assistance, meal support, vital-sign checks, and calm escalation when something changes." },
  { email: "tanvir.hasan@guardiannest.test", name: "Tanvir Hasan", img: "caregiver-tanvir", category: "elderly", location: "Chattogram", rate: 250, years: 4, langs: ["Bangla", "Chittagonian"], bio: "Calm daily-living support for elderly clients — bathing, dressing, meal preparation, and companionship that respects independence." },
  { email: "maria.gomes@guardiannest.test", name: "Maria Gomes", img: "caregiver-maria", category: "child", location: "Banani, Dhaka", rate: 240, years: 7, langs: ["Bangla", "English"], bio: "Newborn and toddler care with structured play, feeding logs, and nap routines — communication in Bangla or English, whichever you prefer." },
  { email: "sumon.barua@guardiannest.test", name: "Sumon Barua", img: "caregiver-sumon", category: "sick", location: "Sylhet", rate: 300, years: 6, langs: ["Bangla", "Sylheti"], bio: "Recovery-at-home support after illness or surgery: mobility help, medication administration, and clear notes for the family each day." },
];

const FAMILIES = [
  { email: "sarah.ahmed@guardiannest.test", name: "Sarah Ahmed", img: "avatar-1" },
  { email: "karim.rahman@guardiannest.test", name: "Karim Rahman", img: "avatar-2" },
  { email: "nadia.islam@guardiannest.test", name: "Nadia Islam", img: "avatar-3" },
  { email: "imran.hossain@guardiannest.test", name: "Imran Hossain", img: "avatar-4" },
  { email: "tasnim.chowdhury@guardiannest.test", name: "Tasnim Chowdhury", img: "avatar-5" },
  { email: "rafiq.alam@guardiannest.test", name: "Rafiq Alam", img: "avatar-6" },
];

const SERVICE = {
  child: { id: "baby-care", name: "Baby Care Service" },
  elderly: { id: "elderly-care", name: "Elderly Care Service" },
  sick: { id: "sick-care", name: "Sick People Care Service" },
};

const COMMENTS = {
  child: [
    "Excellent baby care! She was professional and loving, and our baby felt comfortable immediately.",
    "Clear updates after every visit and a very calm routine for naps and feeding. Highly recommended.",
    "Patient with our toddler and always on time. We will book again.",
  ],
  elderly: [
    "Very respectful with my mother. Medication reminders and walks were never missed.",
    "Patient and kind. The daily notes let our whole family stay in the loop.",
    "Reliable, gentle and honest. My father looks forward to the visits.",
  ],
  sick: [
    "Calm and capable after my husband's surgery. Knew exactly when to call us.",
    "Careful with hygiene and meals, and the written notes were very clear.",
    "Made recovery at home so much easier for the whole family.",
  ],
};
const RATINGS = [5, 5, 4];

await mongoose.connect(process.env.MONGODB_URI);
const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);

async function upsertUser(u, extra = {}) {
  const doc = await User.findOneAndUpdate(
    { email: u.email },
    {
      $set: { name: u.name, role: u.role, isActive: true, password: passwordHash, ...extra },
      $setOnInsert: { nidNo: u.nidNo ?? `SEED-${u.email.split("@")[0].toUpperCase()}`, contact: u.contact ?? "+8801700000000", email: u.email },
    },
    { upsert: true, new: true },
  );
  console.log(`ok ${u.email} (${u.role})`);
  return doc;
}

async function upsertProfile(userId, p) {
  await CaregiverProfile.findOneAndUpdate(
    { userId },
    {
      $set: {
        userId,
        bio: p.bio,
        services: [p.category],
        location: p.location,
        hourlyRate: p.hourlyRate,
        experienceYears: p.experienceYears,
        languages: p.languages,
        verified: true,
        isActive: true,
      },
    },
    { upsert: true },
  );
}

const customers = [];
for (const u of DEMO_USERS) {
  const doc = await upsertUser(u);
  if (u.role === "caregiver") await upsertProfile(doc._id, u.profile);
  if (u.role === "customer") customers.push(doc);
}
for (const f of FAMILIES) {
  customers.push(await upsertUser({ ...f, role: "customer" }, { profileImage: `/images/${f.img}.jpg` }));
}

let n = 0;
for (const c of CAREGIVERS) {
  const user = await upsertUser({ ...c, role: "caregiver" }, { profileImage: `/images/${c.img}.jpg` });
  await upsertProfile(user._id, { category: c.category, bio: c.bio, location: c.location, hourlyRate: c.rate, experienceYears: c.years, languages: c.langs });

  const ratings = [];
  for (let i = 0; i < 3; i++) {
    const customer = customers[(n + i) % customers.length];
    const key = `seed-${c.email}-${i}`;
    const svc = SERVICE[c.category];
    const hours = 4 + i * 2;
    const day = new Date(Date.now() - (14 + n * 3 + i * 9) * 86400000);
    const booking = await Booking.findOneAndUpdate(
      { stripeSessionId: key },
      {
        $set: {
          userId: customer._id,
          caregiverId: user._id,
          serviceId: svc.id,
          serviceName: svc.name,
          duration: { value: hours, unit: "hours" },
          location: { division: "Dhaka", district: "Dhaka", city: "Dhaka", area: "Dhanmondi", address: "House 12, Road 5" },
          totalCost: hours * c.rate,
          status: "Completed",
          paymentStatus: "Paid",
          paidAt: day,
          scheduledDate: day,
          stripeSessionId: key,
        },
      },
      { upsert: true, new: true },
    );
    await Review.findOneAndUpdate(
      { bookingId: booking._id },
      { $set: { bookingId: booking._id, customerId: customer._id, caregiverId: user._id, rating: RATINGS[i], comment: COMMENTS[c.category][i], isHidden: false } },
      { upsert: true },
    );
    ratings.push(RATINGS[i]);
  }
  const avg = Math.round((ratings.reduce((a, b) => a + b, 0) / ratings.length) * 10) / 10;
  await CaregiverProfile.updateOne({ userId: user._id }, { $set: { ratingAvg: avg, reviewCount: ratings.length } });
  n++;
}

await mongoose.disconnect();
console.log("Seed complete.");
