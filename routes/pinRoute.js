import express from "express";
import { generatePins } from "../controller/pinController.js";

const router = express.Router();

router.post("/generate", generatePins);

export default router;