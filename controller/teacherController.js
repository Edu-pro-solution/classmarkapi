import express from "express";
import mongoose from "mongoose";
import bcryptjs from "bcryptjs"; // use bcryptjs instead if that's what your register controller imports
import User from "../models/userModel.js";
import Session from "../models/sessionModel.js"; // adjust this path to your session model

const router = express.Router();

// Create a Teacher (Authenticated Route)

export const createTeacher = async (req, res) => {
  try {
    // Only admins can create teachers
    if (req.user.role !== "admin") {
      return res.status(403).json({ message: "Permission denied" });
    }

    const { username, email, password, address, phone, sessionId } = req.body;

    if (!sessionId || !mongoose.isValidObjectId(sessionId)) {
      return res.status(400).json({ message: "A valid sessionId is required" });
    }

    const session = await Session.findById(sessionId).exec();
    if (!session) {
      return res.status(400).json({ message: "Invalid session ID" });
    }

    const existingUser = await User.findOne({ username }).exec();
    if (existingUser) {
      return res.status(400).json({ message: "Username already exists" });
    }

    const hashedPassword = await bcryptjs.hash(password, 10);

    const teacher = new User({
      role: "teacher",
      username,
      email,
      password: hashedPassword,
      address,
      phone,
      session: sessionId,
    });

    const createdTeacher = await teacher.save();

    const safeTeacher = createdTeacher.toObject();
    delete safeTeacher.password;

    return res.status(201).json(safeTeacher);
  } catch (error) {
    console.error("Create teacher error:", error);
    return res.status(500).json({ message: "Server Error" });
  }
};

// Get All Teachers for a Session (Authenticated Route)

export const getTeachers = async (req, res) => {
  const { sessionId } = req.params;

  try {
    if (!mongoose.isValidObjectId(sessionId)) {
      return res.status(400).json({ message: "Invalid session ID" });
    }

    const sessionObjectId = new mongoose.Types.ObjectId(sessionId);

    const teachers = await User.find({
      role: "teacher",
      session: sessionObjectId,
    })
      .select("username email address phone _id")
      .exec();

    if (teachers.length === 0) {
      return res
        .status(404)
        .json({ message: "No teachers found for that session" });
    }

    return res.status(200).json(teachers);
  } catch (error) {
    console.error("Error fetching teachers:", error);
    return res.status(500).json({ message: "Server Error" });
  }
};

export default router;