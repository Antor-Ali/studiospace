import { Schema, model, models, Document } from "mongoose";

export type BookingStatus =
  | "Pending"
  | "Confirmed"
  | "Completed"
  | "Cancelled";

export interface IBooking extends Document {
  studioId: Schema.Types.ObjectId;
  userId: Schema.Types.ObjectId;
  studioTitle: string;
  studioImage: string;
  bookingDate: string;
  startTime: string;
  endTime: string;
  totalHours: number;
  hourlyRate: number;
  totalPrice: number;
  securityDeposit: number;
  status: BookingStatus;
}

const bookingSchema = new Schema<IBooking>(
  {
    studioId: {
      type: Schema.Types.ObjectId,
      ref: "Studio",
      required: true,
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    studioTitle: { type: String, required: true },
    studioImage: { type: String, default: "" },
    bookingDate: { type: String, required: true },
    startTime: { type: String, required: true },
    endTime: { type: String, required: true },
    totalHours: { type: Number, required: true },
    hourlyRate: { type: Number, required: true },
    totalPrice: { type: Number, required: true },
    securityDeposit: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ["Pending", "Confirmed", "Completed", "Cancelled"],
      default: "Pending",
    },
  },
  { timestamps: true }
);

const Booking =
  models.Booking || model<IBooking>("Booking", bookingSchema);

export default Booking;