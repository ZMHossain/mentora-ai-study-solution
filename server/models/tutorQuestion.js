import mongoose from "mongoose";

const tutorQuestionSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  subject: { type: String, required: true },
  topic: { type: String, required: true },
  question: { type: String, required: true, trim: true },
  response: { type: String, default: "" },
  feedback: { type: String, default: "" },
  mode: { type: String, enum: ["hint", "check", "explain"], default: "hint" },
  createdAt: { type: Date, default: Date.now },
});

export const TutorQuestion = mongoose.model(
  "TutorQuestion",
  tutorQuestionSchema,
);
