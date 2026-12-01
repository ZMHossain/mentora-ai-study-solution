import mongoose from "mongoose";

const mockExamSchema = new mongoose.Schema({
  examTitle: { type: String, required: true },
  totalQuestions: { type: Number, required: true },
  durationMinutes: { type: Number, required: true },
  score: { type: Number, default: 0 },
});

export const MockExam = mongoose.model("MockExam", mockExamSchema);
