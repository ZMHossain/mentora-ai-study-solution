import mongoose from "mongoose";

const mistakeSchema = new mongoose.Schema({
  questionText: { type: String, required: true },
  studentAnswer: { type: String },
  correctMarkScheme: { type: String },
  isSaved: { type: Boolean, default: true },
});

export const MistakeBook = mongoose.model("MistakeBook", mistakeSchema);
