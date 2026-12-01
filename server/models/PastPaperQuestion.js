import mongoose from "mongoose";

const questionSubpartSchema = new mongoose.Schema(
  {
    label: { type: String, trim: true },
    text: { type: String, default: "", trim: true },
    marks: { type: Number, min: 0 },
  },
  { _id: false },
);

const questionPartSchema = new mongoose.Schema(
  {
    label: { type: String, trim: true },
    text: { type: String, default: "", trim: true },
    marks: { type: Number, min: 0 },
    subparts: { type: [questionSubpartSchema], default: [] },
  },
  { _id: false },
);

const pastPaperQuestionSchema = new mongoose.Schema(
  {
    subject: { type: String, required: true, trim: true },
    year: { type: Number, required: true, min: 1900 },
    session: { type: String, required: true, trim: true },
    paper: { type: String, required: true, trim: true },
    questionNumber: { type: Number, required: true, min: 1 },
    questionText: { type: String, default: "", trim: true },
    parts: { type: [questionPartSchema], default: [] },
    marks: { type: Number, min: 0 },
    isDemo: { type: Boolean, default: false },
  },
  { timestamps: true },
);

pastPaperQuestionSchema.index(
  { subject: 1, year: 1, session: 1, paper: 1, questionNumber: 1 },
  { unique: true },
);

export const PastPaperQuestion = mongoose.model(
  "PastPaperQuestion",
  pastPaperQuestionSchema,
);
