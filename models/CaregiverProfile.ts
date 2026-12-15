import mongoose from "mongoose";

export interface ICaregiverProfile {
  userId: mongoose.Types.ObjectId;
  bio: string;
  services: Array<"child" | "elderly" | "sick">;
  location: string;
  hourlyRate: number;
  experienceYears: number;
  languages: string[];
  verified: boolean;
  isActive: boolean;
  payoutMethod?: string;
  payoutDetails?: string;
  ratingAvg: number;
  reviewCount: number;
  createdAt?: Date;
  updatedAt?: Date;
}

const CaregiverProfileSchema = new mongoose.Schema<ICaregiverProfile>(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    bio: { type: String, default: "" },
    services: {
      type: [{ type: String, enum: ["child", "elderly", "sick"] }],
      default: [],
    },
    location: { type: String, default: "" },
    hourlyRate: { type: Number, default: 0, min: 0 },
    experienceYears: { type: Number, default: 0, min: 0 },
    languages: { type: [String], default: [] },
    verified: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
    payoutMethod: { type: String, default: "" },
    payoutDetails: { type: String, default: "" },
    ratingAvg: { type: Number, default: 0, min: 0, max: 5 },
    reviewCount: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true },
);

export default mongoose.models.CaregiverProfile ||
  mongoose.model("CaregiverProfile", CaregiverProfileSchema);
