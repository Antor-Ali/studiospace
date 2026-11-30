
import mongoose, { Schema, Document } from "mongoose";

export interface IWishlist extends Document {
  userId: mongoose.Types.ObjectId;
  studioId: mongoose.Types.ObjectId;
  createdAt: Date;
}

const wishlistSchema = new Schema<IWishlist>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    studioId: {
      type: Schema.Types.ObjectId,
      ref: "Studio",
      required: true,
    },
  },
  { timestamps: true }
);

// One saved entry per user per studio.
wishlistSchema.index({ userId: 1, studioId: 1 }, { unique: true });

const Wishlist = mongoose.model<IWishlist>("Wishlist", wishlistSchema);

export default Wishlist;
