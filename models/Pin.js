import mongoose from "mongoose";

const pinSchema = new mongoose.Schema({
  pin: { type: String, required: true, unique: true, index: true },
  serial: { type: String, required: true },
  used: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
  usedBy: String,
productKey: String,
usedAt: Date,
});

// Uses the "pins" collection. If your existing collection has another name,
// pass it as the third argument: mongoose.model("Pin", pinSchema, "yourcollection")
export default mongoose.model("Pin", pinSchema);