import dotenv from "dotenv";
import mongoose from "mongoose";

dotenv.config();

async function main() {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    console.log("MONGODB_URI missing");
    return;
  }

  await mongoose.connect(uri);
  console.log("Connected. Host:", mongoose.connection.host);

  // Which database is the app actually using?
  console.log("Default DB in use:", mongoose.connection.db?.databaseName);

  // Try to list all databases on the cluster.
  try {
    const admin = mongoose.connection.db!.admin();
    const result = await admin.command({ listDatabases: 1, nameOnly: true });
    console.log(
      "Databases on cluster:",
      result.databases.map((d: { name: string }) => d.name).join(", ")
    );

    // Count key collections in every database that exists.
    for (const dbInfo of result.databases as Array<{ name: string }>) {
      const db = mongoose.connection.client.db(dbInfo.name);
      const collections = await db.listCollections({}, { nameOnly: true }).toArray();
      const counts: string[] = [];
      for (const c of collections) {
        const n = await db.collection(c.name).countDocuments();
        if (n > 0) counts.push(`${c.name}=${n}`);
      }
      console.log(`  [${dbInfo.name}] ${counts.length ? counts.join(", ") : "(all collections empty)"}`);
    }
  } catch (err) {
    console.log("listDatabases denied:", (err as Error).message);
  }

  await mongoose.disconnect();
}

main().catch((err) => {
  console.error("FAILED:", err.message);
  process.exit(1);
});
