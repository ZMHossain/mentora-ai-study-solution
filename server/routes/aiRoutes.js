import express from "express";
import {
  getTutorQuestions,
  saveTutorQuestion,
  askOpenAITutor,
  saveTutorFeedback,
  evaluateGemini,
} from "../controllers/aiController.js";
import { authenticateToken } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.get("/questions", authenticateToken, getTutorQuestions);
router.post("/questions", authenticateToken, saveTutorQuestion);
router.post("/ask", authenticateToken, askOpenAITutor);
router.post("/questions/:id/feedback", authenticateToken, saveTutorFeedback);
router.post("/evaluate", evaluateGemini);

export default router;
