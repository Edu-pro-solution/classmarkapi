import crypto from "crypto";
import Pin from "../models/Pin.js";

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
const PIN_LENGTH = 10;
const MAX_PER_REQUEST = 100;

function randomPin() {
  let pin = "";
  for (let i = 0; i < PIN_LENGTH; i++) {
    pin += ALPHABET[crypto.randomInt(ALPHABET.length)];
  }
  return pin;
}

// 15-digit serial, like the one in your saved record
function randomSerial() {
  let serial = String(1 + crypto.randomInt(9)); // first digit never 0
  for (let i = 1; i < 15; i++) {
    serial += crypto.randomInt(10);
  }
  return serial;
}

function buildDocs(count) {
  const docs = [];
  const seen = new Set();
  while (docs.length < count) {
    const pin = randomPin();
    if (seen.has(pin)) continue;
    seen.add(pin);
    docs.push({ pin, serial: randomSerial(), used: false, createdAt: new Date() });
  }
  return docs;
}

export const generatePins = async (req, res) => {
  try {
    const count = Number(req.body?.count);

    if (!Number.isInteger(count) || count < 1 || count > MAX_PER_REQUEST) {
      return res.status(400).json({
        status: false,
        message: `count must be a whole number from 1 to ${MAX_PER_REQUEST}`,
      });
    }

    let docs = buildDocs(count);

    try {
      await Pin.insertMany(docs);
    } catch (err) {
      // 11000 = duplicate pin already in the database. Regenerate once and retry.
      if (err.code !== 11000) throw err;
      docs = buildDocs(count);
      await Pin.insertMany(docs);
    }

    const pins = docs.map((d) => ({
      pin: d.pin,
      serial: d.serial,
      display: `PIN: ${d.pin}\nSerial: ${d.serial}`,
    }));

    return res.status(201).json({ status: true, pins });
  } catch (err) {
    console.error("[generatePins]", err);
    return res.status(500).json({ status: false, message: "Failed to generate pins" });
  }
};