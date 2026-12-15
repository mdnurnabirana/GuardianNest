import mongoose from "mongoose";

export interface IReview {
  bookingId: mongoose.Types.ObjectId;
  customerId: mongoose.Types.ObjectId;
  caregiverId?: mongoose.Types.ObjectId | null;
  rating: number;
  comment: string;
  isHidden: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

const ReviewSchema = new mongoose.Schema<IReview>(
  {
    bookingId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Booking",
      required: true,
      unique: true,
    },
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    caregiverId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, default: "" },
    isHidden: { type: Boolean, default: false },
  },
  { timestamps: true },
);

ReviewSchema.index({ caregiverId: 1, createdAt: -1 });
ReviewSchema.index({ customerId: 1, createdAt: -1 });

export default mongoose.models.Review ||
  mongoose.model("Review", ReviewSchema);
