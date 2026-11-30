
import mongoose, { Schema, Document } from "mongoose";

export interface IStudio extends Document {
  title: string;
  category: string;
  hourlyRate: number;
  securityDeposit: number;
  maxCapacity: number;
  location: string;
  imageUrl: string;
  images: string[];
  amenities: string[];
  overview: string;
  ownerName: string;
  ownerEmail: string;
  ownerId: mongoose.Types.ObjectId;
  rating: number;
  bookingVersion: number;
  createdAt: Date;
  updatedAt: Date;
}

const studioSchema = new Schema<IStudio>(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },

    category: {
      type: String,
      required: true,
      enum: [
        "Photo Studio",
        "Film Stage",
        "Podcast Lounge",
        "Music Suite",
        "Workshop",
      ],
    },

    hourlyRate: {
      type: Number,
      required: true,
      min: 0,
    },

    securityDeposit: {
      type: Number,
      required: true,
      min: 0,
    },

    maxCapacity: {
      type: Number,
      required: true,
      min: 1,
    },

    location: {
      type: String,
      required: true,
      trim: true,
    },

    imageUrl: {
      type: String,
      required: true,
      trim: true,
    },

    images: {
      type: [String],
      default: [],
    },

    amenities: {
      type: [String],
      default: [],
    },

    overview: {
      type: String,
      required: true,
      trim: true,
    },

    ownerName: {
      type: String,
      required: true,
      trim: true,
    },

    ownerEmail: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },

    ownerId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },

    bookingVersion: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

const Studio =
  mongoose.models.Studio ||
  mongoose.model<IStudio>("Studio", studioSchema);

export default Studio;
