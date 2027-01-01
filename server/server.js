import express from "express";
import cors from "cors";
import "dotenv/config";

import connectDB from "./config/db.js";
import authRoutes from "./routes/authRouter.js";
import routineRoutes from "./routes/routineRoutes.js";
import studentRoutes from "./routes/studentRoutes.js";
import aiRoutes from "./routes/aiRoutes.js";
import pastPaperRoutes from "./routes/pastPaperRoutes.js";

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
// Fits an 8 MB tutor upload, which grows by a third as base64.
app.use(express.json({ limit: "12mb" }));

// Database Connection
connectDB();

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/routine", routineRoutes);
app.use("/api/student", studentRoutes);
app.use("/api/tutor", aiRoutes);
app.use("/api/past-papers", pastPaperRoutes);

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
