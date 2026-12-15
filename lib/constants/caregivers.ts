export interface FeaturedCaregiver {
  id: string;
  name: string;
  role: string;
  category: "child" | "elderly" | "sick";
  rating: number;
  reviews: number;
  bookings: number;
  location: string;
  hourlyRate: number;
  experienceYears: number;
  languages: string[];
  image: string;
  bio: string;
}

/**
 * Placeholder featured caregivers for the public frontend (Step 05).
 * Replaced by database-backed CaregiverProfile records in Step 11.
 */
export const featuredCaregivers: FeaturedCaregiver[] = [
  {
    id: "nusrat-jahan",
    name: "Nusrat Jahan",
    role: "Baby Care Specialist",
    category: "child",
    rating: 4.9,
    reviews: 86,
    bookings: 140,
    location: "Dhanmondi, Dhaka",
    hourlyRate: 220,
    experienceYears: 6,
    languages: ["Bangla", "English"],
    image:
      "/images/caregiver-nusrat.jpg",
    bio: "Six years caring for infants and toddlers, from feeding routines to sleep schedules. Parents get a short written update after every visit.",
  },
  {
    id: "rahim-uddin",
    name: "Rahim Uddin",
    role: "Elderly Care Companion",
    category: "elderly",
    rating: 4.8,
    reviews: 64,
    bookings: 110,
    location: "Mirpur, Dhaka",
    hourlyRate: 260,
    experienceYears: 8,
    languages: ["Bangla"],
    image:
      "/images/caregiver-rahim.jpg",
    bio: "Patient, mobility-trained companion for seniors — medication reminders, morning walks, and honest daily updates to family members.",
  },
  {
    id: "farhana-akter",
    name: "Farhana Akter",
    role: "Sick Care Assistant",
    category: "sick",
    rating: 5.0,
    reviews: 52,
    bookings: 95,
    location: "Uttara, Dhaka",
    hourlyRate: 320,
    experienceYears: 5,
    languages: ["Bangla", "English"],
    image:
      "/images/caregiver-farhana.jpg",
    bio: "Trained in post-illness home care: hygiene assistance, meal support, vital-sign checks, and calm escalation when something changes.",
  },
  {
    id: "tanvir-hasan",
    name: "Tanvir Hasan",
    role: "Elderly Care Companion",
    category: "elderly",
    rating: 4.7,
    reviews: 43,
    bookings: 88,
    location: "Chattogram",
    hourlyRate: 250,
    experienceYears: 4,
    languages: ["Bangla", "Chittagonian"],
    image:
      "/images/caregiver-tanvir.jpg",
    bio: "Calm daily-living support for elderly clients — bathing, dressing, meal preparation, and companionship that respects independence.",
  },
  {
    id: "maria-gomes",
    name: "Maria Gomes",
    role: "Baby Care Specialist",
    category: "child",
    rating: 4.9,
    reviews: 71,
    bookings: 125,
    location: "Banani, Dhaka",
    hourlyRate: 240,
    experienceYears: 7,
    languages: ["Bangla", "English"],
    image:
      "/images/caregiver-maria.jpg",
    bio: "Newborn and toddler care with structured play, feeding logs, and nap routines — communication in Bangla or English, whichever you prefer.",
  },
  {
    id: "sumon-barua",
    name: "Sumon Barua",
    role: "Sick Care Assistant",
    category: "sick",
    rating: 4.8,
    reviews: 39,
    bookings: 76,
    location: "Sylhet",
    hourlyRate: 300,
    experienceYears: 6,
    languages: ["Bangla", "Sylheti"],
    image:
      "/images/caregiver-sumon.jpg",
    bio: "Recovery-at-home support after illness or surgery: mobility help, medication administration, and clear notes for the family each day.",
  },
];
