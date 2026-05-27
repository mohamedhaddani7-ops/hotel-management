import { Schema, model, models } from "mongoose";

export type RoomDocument = {
  appId: string;
  roomNumber: number;
  roomClass: "Standard" | "Deluxe" | "Suite" | "Family";
  beds: number;
  price: number;
  createdAt: Date;
  updatedAt: Date;
};

const roomSchema = new Schema<RoomDocument>(
  {
    appId: {
      type: String,
      required: true,
      unique: true,
    },
    roomNumber: {
      type: Number,
      required: true,
      unique: true,
    },
    roomClass: {
      type: String,
      required: true,
      enum: ["Standard", "Deluxe", "Suite", "Family"],
    },
    beds: {
      type: Number,
      required: true,
      min: 1,
      max: 6,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
      max: 5000,
    },
  },
  {
    timestamps: true,
  },
);

export const Room = models.Room || model<RoomDocument>("Room", roomSchema);
