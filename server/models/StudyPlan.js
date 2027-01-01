import mongoose from "mongoose";

const studyPlanSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  // The student's own calendar day, such as 2027-01-04. Kept as text so that it
  // never moves to another day when the server is in a different time zone.
  day: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
  taskName: { type: String, required: true, trim: true, maxlength: 200 },
  isCompleted: { type: Boolean, default: false },
  completedAt: { type: Date, default: null },
  createdAt: { type: Date, default: Date.now },
});

studyPlanSchema.index({ userId: 1, day: 1, createdAt: 1 });

export const StudyPlan = mongoose.model("StudyPlan", studyPlanSchema);
