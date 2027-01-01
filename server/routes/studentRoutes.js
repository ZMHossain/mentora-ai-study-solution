import express from "express";
import {
  createMistake,
  deleteMistake,
  deleteSavedQuestion,
  getMistakes,
  getProgress,
  getSavedQuestions,
} from "../controllers/studentController.js";
import { getAchievements } from "../controllers/achievementController.js";
import {
  createStudyTask,
  deleteStudyTask,
  getStudyTasks,
  updateStudyTask,
} from "../controllers/studyPlanController.js";
import { authenticateToken } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.use(authenticateToken);
router.get("/saved-questions", getSavedQuestions);
router.delete("/saved-questions/:id", deleteSavedQuestion);
router.get("/mistakes", getMistakes);
router.post("/mistakes", createMistake);
router.delete("/mistakes/:id", deleteMistake);
router.get("/progress", getProgress);
router.get("/achievements", getAchievements);
router.get("/study-tasks", getStudyTasks);
router.post("/study-tasks", createStudyTask);
router.put("/study-tasks/:id", updateStudyTask);
router.delete("/study-tasks/:id", deleteStudyTask);

export default router;
