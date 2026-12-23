import "dotenv/config";
import mongoose from "mongoose";
import fs from "fs";

await mongoose.connect(process.env.MONGODB_URI);
const db = mongoose.connection.db;

const docs = JSON.parse(fs.readFileSync("backup/subjects.json", "utf8"));
const restored = docs.map((d) => ({
  ...d,
  _id: new mongoose.Types.ObjectId(d._id),
  session: new mongoose.Types.ObjectId(String(d.session)),
  createdAt: new Date(d.createdAt),
  updatedAt: new Date(d.updatedAt),
}));

await db.collection("subjects").deleteMany({});
await db.collection("subjects").insertMany(restored);
console.log(`Restored ${restored.length} subjects`);
await mongoose.disconnect();
