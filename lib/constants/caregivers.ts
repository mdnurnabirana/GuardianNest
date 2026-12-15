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
