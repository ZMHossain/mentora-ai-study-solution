import mongoose from "mongoose";
import { MistakeBook } from "../models/MistakeBook.js";
import { StudyPlan } from "../models/StudyPlan.js";
import { TutorQuestion } from "../models/tutorQuestion.js";

const ASKED = { response: { $gt: "" } };
const DAY_MS = 24 * 60 * 60 * 1000;

const isTimeZone = (value) => {
  try {
    new Intl.DateTimeFormat("en", { timeZone: value });
    return typeof value === "string" && value.length > 0;
  } catch {
    return false;
  }
};

// The longest run of calendar days in a row, from days such as "2027-01-04".
export function longestStreak(days) {
  let longest = 0;
  let run = 0;
  let previous;
  for (const time of [...new Set(days)].sort().map((day) => Date.parse(day))) {
    run = time - previous === DAY_MS ? run + 1 : 1;
    longest = Math.max(longest, run);
    previous = time;
  }
  return longest;
}

// Every badge is counted from records the app really keeps.
export const getAchievements = async (req, res) => {
  try {
    const timezone = isTimeZone(req.query.timeZone) ? req.query.timeZone : "UTC";
    const userId = new mongoose.Types.ObjectId(req.user.userId);
    const activeDays = (model, field, filter = {}) =>
      model.aggregate([
        { $match: { userId, ...filter } },
        {
          $group: {
            _id: {
              $dateToString: { date: `$${field}`, format: "%Y-%m-%d", timezone },
            },
          },
        },
      ]);

    const [asked, mistakes, tasks, topics, ...days] = await Promise.all([
      TutorQuestion.countDocuments({ userId, ...ASKED }),
      MistakeBook.countDocuments({ userId }),
      StudyPlan.countDocuments({ userId, isCompleted: true }),
      TutorQuestion.aggregate([
        { $match: { userId, ...ASKED } },
        { $group: { _id: { subject: "$subject", topic: "$topic" } } },
      ]),
      activeDays(TutorQuestion, "createdAt"),
      activeDays(MistakeBook, "createdAt"),
      activeDays(StudyPlan, "completedAt", { completedAt: { $ne: null } }),
    ]);
    const streak = longestStreak(days.flat().map(({ _id }) => _id));

    res.json(
      [
        ["First Question", "Ask the AI Tutor a question", asked, 1],
        ["3 Day Streak", "Study on 3 days in a row", streak, 3],
        ["Topic Explorer", "Ask about 5 different topics", topics.length, 5],
        ["Mistake Hunter", "Record 5 mistakes to retry", mistakes, 5],
        ["Plan Keeper", "Finish 5 study plan tasks", tasks, 5],
        ["Curious Mind", "Ask the AI Tutor 25 questions", asked, 25],
      ].map(([name, goal, count, target]) => ({
        name,
        goal,
        count: Math.min(count, target),
        target,
        unlocked: count >= target,
      })),
    );
  } catch (error) {
    console.error("Fetch achievements error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};
