import express from "express";
import {
  getTutorQuestions,
  saveTutorQuestion,
  askOpenAITutor,
  saveTutorFeedback,
} from "../controllers/aiController.js";
import { authenticateToken } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.get("/questions", authenticateToken, getTutorQuestions);
router.post("/questions", authenticateToken, saveTutorQuestion);
router.post("/ask", authenticateToken, askOpenAITutor);
router.post("/questions/:id/feedback", authenticateToken, saveTutorFeedback);

export default router;
