import "dotenv/config";
import mongoose from "mongoose";

await mongoose.connect(process.env.MONGODB_URI);

const db = mongoose.connection.db;

const users = await db.collection("users").find({}).toArray();
const userByName = new Map(
  users.map((u) => [String(u.username || u.name || "").trim().toLowerCase(), u._id])
);

const all = await db.collection("subjects").find().sort({ createdAt: 1 }).toArray();
const subjects = all.filter((s) => s.session && s.name && s.classname);
console.log(`Found ${all.length} subjects, ${all.length - subjects.length} skipped (missing fields)`);
// Group duplicates: same subject name in the same class
const groups = new Map();
for (const s of subjects) {
const key = `${String(s.name).trim().toLowerCase()}|${String(s.classname).trim().toLowerCase()}`;
  if (!groups.has(key)) groups.set(key, []);
  groups.get(key).push(s);
}

for (const [key, list] of groups) {
  const keep = list[0];
  const sessionIds = [...new Set(list.map((s) => String(s.session)))].map(
    (id) => new mongoose.Types.ObjectId(id)
  );

  const teacherId = userByName.get(String(keep.teacher).trim().toLowerCase());
  if (!teacherId) {
    console.warn(`No user found for teacher "${keep.teacher}" (subject ${key})`);
  }

  const set = { sessionIds };
  if (teacherId) set.teacher = teacherId;

  await db.collection("subjects").updateOne(
    { _id: keep._id },
    { $set: set, $unset: { session: "" } }
  );

  const dupIds = list.slice(1).map((s) => s._id);
  if (dupIds.length) {
    await db.collection("subjects").deleteMany({ _id: { $in: dupIds } });
  }

  // Duplicates may have had different teachers; you'll want to check those by hand
  const differentTeachers = new Set(list.map((s) => String(s.teacher)));
  if (differentTeachers.size > 1) {
    console.warn(`Subject "${key}" had different teachers across sessions. Kept "${keep.teacher}".`);
  }
}

console.log("Migration done");
await mongoose.disconnect();