import mongoose from "mongoose";
import { MistakeBook } from "../models/MistakeBook.js";
import { TutorQuestion } from "../models/tutorQuestion.js";

// Both kinds of tutor question share one collection. "Save question" stores the
// question alone, while asking the tutor always stores a non-empty response.
const SAVED_ONLY = { response: "" };

const serverError = (res, action, error) => {
  console.error(`${action} error:`, error);
  res.status(500).json({ error: "Internal server error" });
};

export const getSavedQuestions = async (req, res) => {
  try {
    const questions = await TutorQuestion.find({
      userId: req.user.userId,
      ...SAVED_ONLY,
    })
      .select("subject topic question createdAt")
      .sort({ createdAt: -1 });
    res.json(questions);
  } catch (error) {
    serverError(res, "Fetch saved questions", error);
  }
};

export const deleteSavedQuestion = async (req, res) => {
  try {
    const found =
      mongoose.isValidObjectId(req.params.id) &&
      (await TutorQuestion.findOneAndDelete({
        _id: req.params.id,
        userId: req.user.userId,
        ...SAVED_ONLY,
      }));
    if (!found) {
      return res.status(404).json({ error: "Saved question not found" });
    }
    res.json({ message: "Saved question removed" });
  } catch (error) {
    serverError(res, "Delete saved question", error);
  }
};

export const getMistakes = async (req, res) => {
  try {
    const mistakes = await MistakeBook.find({ userId: req.user.userId })
      .select("-userId")
      .sort({ createdAt: -1 });
    res.json(mistakes);
  } catch (error) {
    serverError(res, "Fetch mistakes", error);
  }
};

export const createMistake = async (req, res) => {
  try {
    const { subject, topic, questionText, studentAnswer, correctMarkScheme } =
      req.body ?? {};
    const mistake = await MistakeBook.create({
      userId: req.user.userId,
      subject,
      topic,
      questionText,
      studentAnswer,
      correctMarkScheme,
    });
    const { userId: _userId, ...saved } = mistake.toObject();
    res.status(201).json(saved);
  } catch (error) {
    if (error instanceof mongoose.Error.ValidationError) {
      return res.status(400).json({
        error:
          "Subject, topic and question are required, and each answer must be 2000 characters or fewer.",
      });
    }
    serverError(res, "Create mistake", error);
  }
};

export const deleteMistake = async (req, res) => {
  try {
    const found =
      mongoose.isValidObjectId(req.params.id) &&
      (await MistakeBook.findOneAndDelete({
        _id: req.params.id,
        userId: req.user.userId,
      }));
    if (!found) {
      return res.status(404).json({ error: "Mistake not found" });
    }
    res.json({ message: "Mistake removed" });
  } catch (error) {
    serverError(res, "Delete mistake", error);
  }
};

export const getProgress = async (req, res) => {
  try {
    const { subject } = req.query;
    if (typeof subject !== "string" || !subject) {
      return res.status(400).json({ error: "Subject is required" });
    }

    // aggregate() does not cast the id string from the login token.
    const match = {
      $match: {
        userId: new mongoose.Types.ObjectId(req.user.userId),
        subject,
      },
    };
    const [questionTopics, mistakeTopics] = await Promise.all([
      TutorQuestion.aggregate([
        match,
        {
          $group: {
            _id: "$topic",
            asked: { $sum: { $cond: [{ $gt: ["$response", ""] }, 1, 0] } },
            saved: { $sum: { $cond: [{ $eq: ["$response", ""] }, 1, 0] } },
            lastActivity: { $max: "$createdAt" },
          },
        },
      ]),
      MistakeBook.aggregate([
        match,
        {
          $group: {
            _id: "$topic",
            mistakes: { $sum: 1 },
            lastActivity: { $max: "$createdAt" },
          },
        },
      ]),
    ]);

    const byTopic = new Map();
    for (const { _id, lastActivity, ...counts } of [
      ...questionTopics,
      ...mistakeTopics,
    ]) {
      const topic = byTopic.get(_id) ?? {
        topic: _id,
        asked: 0,
        saved: 0,
        mistakes: 0,
        lastActivity,
      };
      Object.assign(topic, counts);
      if (lastActivity > topic.lastActivity) topic.lastActivity = lastActivity;
      byTopic.set(_id, topic);
    }
    const topics = [...byTopic.values()].sort(
      (a, b) => b.lastActivity - a.lastActivity,
    );
    const total = (key) => topics.reduce((sum, topic) => sum + topic[key], 0);

    res.json({
      subject,
      asked: total("asked"),
      saved: total("saved"),
      mistakes: total("mistakes"),
      topics,
    });
  } catch (error) {
    serverError(res, "Fetch progress", error);
  }
};
