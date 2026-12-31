import express from "express";
import {
  createMistake,
  deleteMistake,
  deleteSavedQuestion,
  getMistakes,
  getProgress,
  getSavedQuestions,
} from "../controllers/studentController.js";
import { authenticateToken } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.use(authenticateToken);
router.get("/saved-questions", getSavedQuestions);
router.delete("/saved-questions/:id", deleteSavedQuestion);
router.get("/mistakes", getMistakes);
router.post("/mistakes", createMistake);
router.delete("/mistakes/:id", deleteMistake);
router.get("/progress", getProgress);

export default router;
