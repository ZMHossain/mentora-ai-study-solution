import "dotenv/config";
import mongoose from "mongoose";
import { PastPaperQuestion } from "../models/PastPaperQuestion.js";

const mongoUri =
  process.env.MONGO_URI || "mongodb://127.0.0.1:27017/mentora";

const demoQuestion = {
  subject: "Physics 5054",
  year: 2024,
  session: "Oct/Nov",
  paper: "22",
  questionNumber: 5,
  questionText:
    "A trolley of mass 2.0 kg is pulled along a horizontal surface. The resultant force on the trolley is 6.0 N. Assume friction is negligible.",
  parts: [
    {
      label: "a",
      text: "Calculate the acceleration of the trolley. Include the unit.",
      marks: 2,
    },
    {
      label: "b",
      text: "The resultant force is doubled while the mass stays the same. State what happens to the acceleration.",
      marks: 1,
    },
  ],
  marks: 3,
  isDemo: true,
};

try {
  await mongoose.connect(mongoUri);
  await PastPaperQuestion.updateOne(
    {
      subject: demoQuestion.subject,
      year: demoQuestion.year,
      session: demoQuestion.session,
      paper: demoQuestion.paper,
      questionNumber: demoQuestion.questionNumber,
    },
    { $set: demoQuestion },
    { upsert: true, runValidators: true },
  );
  console.log("Original demo past-paper question is ready.");
} catch (error) {
  console.error("Unable to seed the demo past-paper question:", error);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
