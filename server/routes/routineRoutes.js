import express from "express";
import {
  getRoutines,
  createRoutine,
  updateRoutine,
  deleteRoutine,
  seedRoutine,
} from "../controllers/routineController.js";
import { authenticateToken } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.get("/", authenticateToken, getRoutines);
router.post("/", authenticateToken, createRoutine);
router.put("/:id", authenticateToken, updateRoutine);
router.delete("/:id", authenticateToken, deleteRoutine);
router.post("/seed", authenticateToken, seedRoutine);

export default router;
