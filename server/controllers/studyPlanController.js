import mongoose from "mongoose";
import { StudyPlan } from "../models/StudyPlan.js";

const DAY = /^\d{4}-\d{2}-\d{2}$/;

const serverError = (res, action, error) => {
  console.error(`${action} error:`, error);
  res.status(500).json({ error: "Internal server error" });
};

export const getStudyTasks = async (req, res) => {
  try {
    const { from, to } = req.query;
    if (![from, to].every((day) => typeof day === "string" && DAY.test(day))) {
      return res
        .status(400)
        .json({ error: "Give the first and last day as YYYY-MM-DD" });
    }
    const tasks = await StudyPlan.find({
      userId: req.user.userId,
      day: { $gte: from, $lte: to },
    })
      .select("-userId")
      .sort({ day: 1, createdAt: 1 });
    res.json(tasks);
  } catch (error) {
    serverError(res, "Fetch study tasks", error);
  }
};

export const createStudyTask = async (req, res) => {
  try {
    const { day, taskName } = req.body ?? {};
    const task = await StudyPlan.create({
      userId: req.user.userId,
      day,
      taskName,
    });
    const { userId: _userId, ...saved } = task.toObject();
    res.status(201).json(saved);
  } catch (error) {
    if (error instanceof mongoose.Error.ValidationError) {
      return res.status(400).json({
        error: "Write a task of 200 characters or fewer and choose a day.",
      });
    }
    serverError(res, "Create study task", error);
  }
};

export const updateStudyTask = async (req, res) => {
  try {
    const { isCompleted } = req.body ?? {};
    if (typeof isCompleted !== "boolean") {
      return res.status(400).json({ error: "Say if the task is completed" });
    }
    const task =
      mongoose.isValidObjectId(req.params.id) &&
      (await StudyPlan.findOneAndUpdate(
        { _id: req.params.id, userId: req.user.userId },
        { isCompleted, completedAt: isCompleted ? new Date() : null },
        { returnDocument: "after", projection: "-userId" },
      ));
    if (!task) return res.status(404).json({ error: "Task not found" });
    res.json(task);
  } catch (error) {
    serverError(res, "Update study task", error);
  }
};

export const deleteStudyTask = async (req, res) => {
  try {
    const found =
      mongoose.isValidObjectId(req.params.id) &&
      (await StudyPlan.findOneAndDelete({
        _id: req.params.id,
        userId: req.user.userId,
      }));
    if (!found) return res.status(404).json({ error: "Task not found" });
    res.json({ message: "Task removed" });
  } catch (error) {
    serverError(res, "Delete study task", error);
  }
};
