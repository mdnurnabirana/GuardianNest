import mongoose from "mongoose";

export interface ISetting {
  key: string;
  value: unknown;
  updatedAt?: Date;
  createdAt?: Date;
}

const SettingSchema = new mongoose.Schema<ISetting>(
  {
    key: { type: String, required: true, unique: true },
    value: { type: mongoose.Schema.Types.Mixed, default: null },
  },
  { timestamps: true },
);

export default mongoose.models.Setting ||
  mongoose.model("Setting", SettingSchema);
