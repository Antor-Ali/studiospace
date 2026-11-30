import mongoose from "mongoose";

const connectDB = async (): Promise<void> => {
  try {
    const mongoURI =
      "mongodb://studiospace:studiospace@ac-9jwjtn5-shard-00-00.ddhlldi.mongodb.net:27017,ac-9jwjtn5-shard-00-01.ddhlldi.mongodb.net:27017,ac-9jwjtn5-shard-00-02.ddhlldi.mongodb.net:27017/studiospace?ssl=true&replicaSet=atlas-t6v4kl-shard-0&authSource=admin";

    if (!mongoURI) {
      throw new Error("MONGODB_URI is missing from environment variables");
    }
    await mongoose.connect(mongoURI);
    console.log("MongoDB connected successfully!");
  } catch (error) {
    console.error("MongoDB connection failed:", error);
    process.exit(1);
  }
};

export default connectDB;
