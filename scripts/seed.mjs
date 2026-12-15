/**
 * Dev seed: demo admin / customer / caregiver accounts.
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

const userSchema = new mongoose.Schema(
  {
    nidNo: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    contact: { type: String, required: true },
    password: { type: String, required: true },
    role: { type: String, default: "customer" },
    profileImage: { type: String, default: null },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

const profileSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "SeedUser", required: true, unique: true },
    bio: { type: String, default: "" },
    services: { type: [String], default: [] },
    location: { type: String, default: "" },
    hourlyRate: { type: Number, default: 0 },
    experienceYears: { type: Number, default: 0 },
    languages: { type: [String], default: [] },
    verified: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
    ratingAvg: { type: Number, default: 0 },
    reviewCount: { type: Number, default: 0 },
  },
  { timestamps: true },
);

const User = mongoose.models.SeedUser || mongoose.model("SeedUser", userSchema);
const CaregiverProfile =
  mongoose.models.SeedCaregiverProfile ||
  mongoose.model("SeedCaregiverProfile", profileSchema);

const DEMO_PASSWORD = "User#1";

const SEED_USERS = [
  {
    email: "adminone@gmail.com",
    nidNo: "SEED-ADMIN-001",
    name: "Demo Admin",
    contact: "+8801000000001",
    role: "admin",
  },
  {
    email: "userone@gmail.com",
    nidNo: "SEED-USER-001",
    name: "Demo Customer",
    contact: "+8801000000002",
    role: "customer",
  },
  {
    email: "caregiverone@gmail.com",
    nidNo: "SEED-CAREGIVER-001",
    name: "Demo Caregiver",
    contact: "+8801000000003",
    role: "caregiver",
  },
];

await mongoose.connect(process.env.MONGODB_URI);
const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);

let caregiverId = null;
for (const seedUser of SEED_USERS) {
  const existing = await User.findOne({ email: seedUser.email });
  if (existing) {
    existing.name = seedUser.name;
    existing.role = seedUser.role;
    existing.isActive = true;
    existing.password = passwordHash;
    await existing.save();
    console.log(`updated ${seedUser.email} (${seedUser.role})`);
    if (seedUser.role === "caregiver") caregiverId = existing._id;
  } else {
    const created = await User.create({ ...seedUser, password: passwordHash });
    console.log(`created ${seedUser.email} (${seedUser.role})`);
    if (seedUser.role === "caregiver") caregiverId = created._id;
  }
}

if (caregiverId) {
  await CaregiverProfile.findOneAndUpdate(
    { userId: caregiverId },
    {
      userId: caregiverId,
      bio: "Demo caregiver profile created by scripts/seed.mjs.",
      services: ["child", "elderly"],
      location: "Dhaka",
      hourlyRate: 250,
      experienceYears: 3,
      languages: ["Bangla", "English"],
      verified: true,
      isActive: true,
    },
    { upsert: true, new: true },
  );
  console.log("upserted demo caregiver profile");
}

await mongoose.disconnect();
console.log("Seed complete.");
