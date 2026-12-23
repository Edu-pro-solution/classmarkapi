import express from "express";
import Pin from "../models/Pin.js";

const router = express.Router();

router.post("/user/activate", async (req, res) => {
  try {
    const pin = String(req.body?.pin || req.body?.activationKey || "").trim().toUpperCase();
    const phoneNumber = req.body?.phoneNumber || "";

    if (!pin) {
      return res.status(400).json({ status: false, message: "PIN is required" });
    }

    const record = await Pin.findOne({ pin });
    if (!record) {
      return res.status(404).json({ status: false, message: "Invalid PIN" });
    }
    if (record.used) {
      return res.status(409).json({ status: false, message: "PIN already used" });
    }

    record.used = true;
    record.usedBy = phoneNumber;
    record.productKey = req.body?.productKey || "";
    record.usedAt = new Date();
    await record.save();

    return res.json({
      status: true,
      activationKey: record.pin,
      expiresAt: null,
      message: "Activated",
    });
  } catch (err) {
    console.error("[activate]", err);
    return res.status(500).json({ status: false, message: "Activation failed" });
  }
});

export default router;