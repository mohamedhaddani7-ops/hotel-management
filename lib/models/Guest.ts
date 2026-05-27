import { Schema, model, models } from "mongoose";

export type GuestDocument = {
  appId: string;
  fullName: string;
  origin: string;
  roomNumber: number;
  checkInDate: string;
  departureDate: string;
  serviceCosts: number;
  checkedOut: boolean;
  createdAt: Date;
  updatedAt: Date;
};

const guestSchema = new Schema<GuestDocument>(
  {
    appId: {
      type: String,
      required: true,
      unique: true,
    },
    fullName: {
      type: String,
      required: true,
      trim: true,
    },
    origin: {
      type: String,
      required: true,
      trim: true,
    },
    roomNumber: {
      type: Number,
      required: true,
    },
    checkInDate: {
      type: String,
      required: true,
    },
    departureDate: {
      type: String,
      required: true,
    },
    serviceCosts: {
      type: Number,
      required: true,
      min: 0,
    },
    checkedOut: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  },
);

export const Guest = models.Guest || model<GuestDocument>("Guest", guestSchema);
