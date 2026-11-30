import dotenv from "dotenv";
import mongoose from "mongoose";

dotenv.config();

/** Reassigns all seeded studios to the examiner test account. */
async function main() {
  const uri = process.env.MONGODB_URI;

  if (!uri) throw new Error("MONGODB_URI missing");
  if (!uri.endsWith("/studiospace")) {
    throw new Error("MONGODB_URI does not end with /studiospace — refusing.");
  }

  await mongoose.connect(uri);
  const db = mongoose.connection.db!;

  const owner = await db
    .collection("users")
    .findOne({ email: "examiner@studiospace.com" });

  if (!owner) throw new Error("examiner@studiospace.com not found");

  const result = await db.collection("studios").updateMany(
    {},
    {
      $set: {
        ownerId: owner._id,
        ownerName: owner.name,
        ownerEmail: owner.email,
      },
    }
  );

  console.log(`Reassigned ${result.modifiedCount} studio(s) to ${owner.email}`);
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error("FAILED:", err.message);
  process.exit(1);
});
