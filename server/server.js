import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import express from "express";
import cors from "cors";
import "dotenv/config";
import mongoose from "mongoose";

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

// The host only sends visitors here once the database is connected.
app.get("/api/health", (req, res) => {
  const connected = mongoose.connection.readyState === 1;
  res.status(connected ? 200 : 503).json({ database: connected });
});
app.use("/api", (req, res) => {
  res.status(404).json({ error: `The server has no ${req.originalUrl} route.` });
});

// Online, one service runs both halves of the app: this serves the built pages.
// On a developer's computer there is usually no build, and Vite serves them.
const pages = fileURLToPath(new URL("../frontend/dist", import.meta.url));
if (existsSync(pages)) app.use(express.static(pages));

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
