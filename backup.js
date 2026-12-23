import "dotenv/config";
import mongoose from "mongoose";
import fs from "fs";

await mongoose.connect(process.env.MONGODB_URI);
const db = mongoose.connection.db;

fs.mkdirSync("backup", { recursive: true });

for (const name of ["subjects", "users"]) {
  const docs = await db.collection(name).find().toArray();
  fs.writeFileSync(`backup/${name}.json`, JSON.stringify(docs, null, 2));
  console.log(`${name}: ${docs.length} documents saved`);
}

await mongoose.disconnect();