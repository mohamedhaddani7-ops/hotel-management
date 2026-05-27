import { Schema, model, models } from "mongoose";

export type UserDocument = {
  name: string;
  email: string;
  password: string;
  role: "Admin" | "Receptionist";
  createdAt: Date;
  updatedAt: Date;
};

const userSchema = new Schema<UserDocument>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
      select: false,
    },
    role: {
      type: String,
      enum: ["Admin", "Receptionist"],
      default: "Receptionist",
    },
  },
  {
    timestamps: true,
  },
);

userSchema.index({ email: 1 }, { unique: true });

export const User = models.User || model<UserDocument>("User", userSchema);
