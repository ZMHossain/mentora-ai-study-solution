import mongoose from "mongoose";

const studyPlanSchema = new mongoose.Schema({
  day: { type: String, required: true }, // যেমন: Monday
  taskName: { type: String, required: true },
  isCompleted: { type: Boolean, default: false },
});

export const StudyPlan = mongoose.model("StudyPlan", studyPlanSchema);
