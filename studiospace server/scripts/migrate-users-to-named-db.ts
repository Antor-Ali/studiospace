import dotenv from "dotenv";
import mongoose from "mongoose";

dotenv.config();

/**
 * One-off migration: the connection string used to have no database name,
 * so Mongoose wrote to the default `test` database. Copy the existing user
 * accounts into the properly named `studiospace` database.
 *
 * The originals in `test` are left untouched as a backup.
 */
async function main() {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    throw new Error("MONGODB_URI missing");
  }

  if (!uri.endsWith("/studiospace")) {
    throw new Error(
      "MONGODB_URI does not end with /studiospace — refusing to run. " +
        "Current value ends with: ..." + uri.slice(-40)
    );
  }

  await mongoose.connect(uri);
  const target = mongoose.connection.db!; // "studiospace"
  const source = mongoose.connection.client.db("test");

  console.log("Source DB:", source.databaseName);
  console.log("Target DB:", target.databaseName);

  const sourceUsers = await source
    .collection("users")
    .find({}, { projection: { password: 0 } })
    .toArray();
  const targetCount = await target.collection("users").countDocuments();

  console.log(
    `users — source(${source.databaseName}): ${sourceUsers.length}, ` +
      `target(${target.databaseName}): ${targetCount}`
  );

  if (targetCount > 0) {
    console.log("Target already has users — nothing to migrate.");
    await mongoose.disconnect();
    return;
  }

  const docs = await source.collection("users").find({}).toArray();

  if (docs.length > 0) {
    await target.collection("users").insertMany(docs);
    console.log(`Copied ${docs.length} user account(s) into ${target.databaseName}.users`);
  } else {
    console.log("No source users to copy.");
  }

  const after = await target.collection("users").countDocuments();
  console.log(`Target now has ${after} user(s). Originals remain in test.users as backup.`);

  await mongoose.disconnect();
}

main().catch((err) => {
  console.error("MIGRATION FAILED:", err.message);
  process.exit(1);
});
