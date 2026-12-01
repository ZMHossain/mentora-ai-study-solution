import { Routine } from "../models/Routine.js";

export const getRoutines = async (req, res) => {
  try {
    const routines = await Routine.find({ userId: req.user.userId }).sort({
      createdAt: 1,
    });
    res.json(routines);
  } catch (error) {
    console.error("Fetch routines error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

export const createRoutine = async (req, res) => {
  try {
    const { title, time } = req.body;
    if (!title) {
      return res.status(400).json({ error: "Title is required" });
    }

    const routine = new Routine({
      userId: req.user.userId,
      title,
      time: time || "",
    });

    await routine.save();
    res.status(201).json(routine);
  } catch (error) {
    console.error("Create routine error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

export const updateRoutine = async (req, res) => {
  try {
    const { title, time, completed } = req.body;
    const routine = await Routine.findOne({
      _id: req.params.id,
      userId: req.user.userId,
    });

    if (!routine) {
      return res
        .status(404)
        .json({ error: "Routine item not found or unauthorized" });
    }

    if (title !== undefined) routine.title = title;
    if (time !== undefined) routine.time = time;
    if (completed !== undefined) routine.completed = completed;

    await routine.save();
    res.json(routine);
  } catch (error) {
    console.error("Update routine error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

export const deleteRoutine = async (req, res) => {
  try {
    const result = await Routine.deleteOne({
      _id: req.params.id,
      userId: req.user.userId,
    });
    if (result.deletedCount === 0) {
      return res
        .status(404)
        .json({ error: "Routine item not found or unauthorized" });
    }
    res.json({ message: "Routine item deleted successfully" });
  } catch (error) {
    console.error("Delete routine error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

export const seedRoutine = async (req, res) => {
  try {
    const count = await Routine.countDocuments({ userId: req.user.userId });
    if (count > 0) {
      return res.json({ message: "Routine already has items" });
    }

    const defaults = [
      { title: "Morning Study & Goal Setting", time: "07:30 AM" },
      { title: "School / Core Lectures", time: "09:00 AM" },
      { title: "Ask AI Tutor (Doubt Solving)", time: "03:30 PM" },
      { title: "Past Paper Solver Practice", time: "05:00 PM" },
      { title: "Mock Exam Timed Session", time: "08:00 PM" },
      { title: "Review Mistakes & Flashcards", time: "10:00 PM" },
    ];

    const seeded = await Routine.insertMany(
      defaults.map((item) => ({ ...item, userId: req.user.userId })),
    );

    res.json(seeded);
  } catch (error) {
    console.error("Seed error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};
