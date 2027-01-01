import mongoose from "mongoose";

const mistakeSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  subject: { type: String, required: true, trim: true, maxlength: 120 },
  topic: { type: String, required: true, trim: true, maxlength: 120 },
  questionText: { type: String, required: true, trim: true, maxlength: 2000 },
  studentAnswer: { type: String, default: "", trim: true, maxlength: 2000 },
  correctMarkScheme: { type: String, default: "", trim: true, maxlength: 2000 },
  isSaved: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
});

mistakeSchema.index({ userId: 1, createdAt: -1 });

export const MistakeBook = mongoose.model("MistakeBook", mistakeSchema);
