const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
require("dotenv").config();

import { GoogleGenAI } from "@google/genai";

const app = express();
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/mentora";
const JWT_SECRET = process.env.JWT_SECRET || "mentora_secret_key_123";

// Middleware
app.use(cors());
app.use(express.json({ limit: "10mb" }));

// Database Connection
mongoose
  .connect(MONGO_URI)
  .then(() => console.log("Successfully connected to MongoDB"))
  .catch((err) => console.error("MongoDB connection error:", err));

// Schemas & Models
const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  },
  password: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
});

const User = mongoose.model("User", userSchema);

const routineSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  title: { type: String, required: true },
  time: { type: String, default: "" },
  completed: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
});

const Routine = mongoose.model("Routine", routineSchema);

const tutorQuestionSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  subject: { type: String, required: true },
  topic: { type: String, required: true },
  question: { type: String, required: true, trim: true },
  response: { type: String, default: "" },
  feedback: { type: String, default: "" },
  mode: { type: String, enum: ["hint", "check", "explain"], default: "hint" },
  createdAt: { type: Date, default: Date.now },
});

const TutorQuestion = mongoose.model("TutorQuestion", tutorQuestionSchema);

// JWT Auth Middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    return res.status(401).json({ error: "Access token required" });
  }

  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) {
      return res.status(403).json({ error: "Invalid or expired token" });
    }
    req.user = decoded;
    next();
  });
};

// Auth Routes
app.post("/api/auth/signup", async (req, res) => {
  try {
    const name = req.body.name?.trim();
    const email = req.body.email?.trim().toLowerCase();
    const password = req.body.password;

    if (!name || !email || typeof password !== "string") {
      return res.status(400).json({ error: "All fields are required" });
    }
    if (password.length < 6) {
      return res
        .status(400)
        .json({ error: "Password must be at least 6 characters" });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ error: "Email already registered" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = new User({ name, email, password: hashedPassword });
    await user.save();

    const token = jwt.sign(
      { userId: user._id, name: user.name, email: user.email },
      JWT_SECRET,
      { expiresIn: "7d" },
    );
    res.status(201).json({
      token,
      user: { id: user._id, name: user.name, email: user.email },
    });
  } catch (error) {
    console.error("Signup error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

app.post("/api/auth/login", async (req, res) => {
  try {
    const email = req.body.email?.trim().toLowerCase();
    const password = req.body.password;

    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    const token = jwt.sign(
      { userId: user._id, name: user.name, email: user.email },
      JWT_SECRET,
      { expiresIn: "7d" },
    );
    res.status(200).json({
      token,
      user: { id: user._id, name: user.name, email: user.email },
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

app.get("/api/auth/me", authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select("-password");
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: "Internal server error" });
  }
});

// Routine Routes
app.get("/api/routine", authenticateToken, async (req, res) => {
  try {
    const routines = await Routine.find({ userId: req.user.userId }).sort({
      createdAt: 1,
    });
    res.json(routines);
  } catch (error) {
    console.error("Fetch routines error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

app.post("/api/routine", authenticateToken, async (req, res) => {
  try {
    const { title, time } = req.body;
    if (!title) {
      return res.status(400).json({ error: "Title is required" });
    }

    const routine = new Routine({
      userId: req.user.userId,
      title,
      time: time || "",
    });

    await routine.save();
    res.status(201).json(routine);
  } catch (error) {
    console.error("Create routine error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

app.put("/api/routine/:id", authenticateToken, async (req, res) => {
  try {
    const { title, time, completed } = req.body;
    const routine = await Routine.findOne({
      _id: req.params.id,
      userId: req.user.userId,
    });

    if (!routine) {
      return res
        .status(404)
        .json({ error: "Routine item not found or unauthorized" });
    }

    if (title !== undefined) routine.title = title;
    if (time !== undefined) routine.time = time;
    if (completed !== undefined) routine.completed = completed;

    await routine.save();
    res.json(routine);
  } catch (error) {
    console.error("Update routine error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

app.delete("/api/routine/:id", authenticateToken, async (req, res) => {
  try {
    const result = await Routine.deleteOne({
      _id: req.params.id,
      userId: req.user.userId,
    });
    if (result.deletedCount === 0) {
      return res
        .status(404)
        .json({ error: "Routine item not found or unauthorized" });
    }
    res.json({ message: "Routine item deleted successfully" });
  } catch (error) {
    console.error("Delete routine error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Tutor question routes
app.get("/api/tutor/questions", authenticateToken, async (req, res) => {
  try {
    const questions = await TutorQuestion.find({ userId: req.user.userId })
      .select("-userId")
      .sort({ createdAt: -1 });
    res.json(questions);
  } catch (error) {
    console.error("Fetch tutor questions error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

app.post("/api/tutor/questions", authenticateToken, async (req, res) => {
  try {
    const { subject, topic, question, mode } = req.body;
    if (!subject || !topic || !question?.trim()) {
      return res
        .status(400)
        .json({ error: "Subject, topic and question are required" });
    }

    const savedQuestion = await TutorQuestion.create({
      userId: req.user.userId,
      subject,
      topic,
      question: question.trim(),
      mode,
    });
    res.status(201).json(savedQuestion);
  } catch (error) {
    console.error("Save tutor question error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

app.post("/api/tutor/ask", authenticateToken, async (req, res) => {
  try {
    const {
      subject,
      topic,
      question,
      mode = "hint",
      messages = [],
      imageData = "",
      imageType = "",
    } = req.body;
    if (!subject || !topic || !question?.trim()) {
      return res
        .status(400)
        .json({ error: "Subject, topic and question are required" });
    }
    if (!process.env.OPENAI_API_KEY) {
      return res.status(503).json({
        error:
          "AI service is not configured. Add OPENAI_API_KEY to the server environment.",
      });
    }

    const instructions = {
      hint: "Give a concise hint without revealing the full answer.",
      check:
        "Check the student's approach, identify errors, and suggest the next step.",
      explain:
        "Explain the solution step by step, including formulas, units, and the final answer.",
    };
    const aiBaseUrl =
      process.env.OPENAI_BASE_URL || "https://api.openai.com/v1";
    const conversation = Array.isArray(messages)
      ? messages
          .filter(
            (message) =>
              ["user", "assistant"].includes(message.role) &&
              typeof message.content === "string",
          )
          .slice(-12)
      : [];
    const questionContent =
      imageData && imageType.startsWith("image/")
        ? [
            {
              type: "text",
              text: `Subject: ${subject}\nTopic: ${topic}\nStudent question or attempt:\n${question.trim()}`,
            },
            { type: "image_url", image_url: { url: imageData } },
          ]
        : `Subject: ${subject}\nTopic: ${topic}\nStudent question or attempt:\n${question.trim()}`;
    const promptMessages = conversation.length
      ? [...conversation, { role: "user", content: question.trim() }]
      : [{ role: "user", content: questionContent }];

    const openAiResponse = await fetch(`${aiBaseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
        ...(process.env.OPENAI_BASE_URL?.includes("openrouter.ai")
          ? {
              "HTTP-Referer": process.env.APP_URL || "http://localhost:5173",
              "X-Title": "Mentora AI",
            }
          : {}),
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "openai/gpt-4o-mini",
        temperature: 0.2,
        messages: [
          {
            role: "system",
            content: `You are Mentora AI, a careful Cambridge exam tutor. ${instructions[mode] || instructions.hint} Adapt explanations to the subject and topic. Do not invent missing information.`,
          },
          ...promptMessages,
        ],
      }),
    });
    const aiBody = await openAiResponse.json().catch(() => ({}));
    if (!openAiResponse.ok) {
      console.error("OpenAI request failed:", aiBody);
      return res
        .status(502)
        .json({ error: "The AI service could not process your question." });
    }

    const response = aiBody.choices?.[0]?.message?.content?.trim();
    if (!response) {
      return res
        .status(502)
        .json({ error: "The AI service returned an empty response." });
    }

    const savedQuestion = await TutorQuestion.create({
      userId: req.user.userId,
      subject,
      topic,
      question: question.trim(),
      response,
      mode,
    });
    res.json({ response, question: savedQuestion });
  } catch (error) {
    console.error("Tutor AI error:", error);
    res.status(500).json({ error: "Unable to contact the AI service." });
  }
});

app.post(
  "/api/tutor/questions/:id/feedback",
  authenticateToken,
  async (req, res) => {
    try {
      const feedback = req.body.feedback?.trim();
      if (!feedback) {
        return res.status(400).json({ error: "Feedback is required" });
      }

      const question = await TutorQuestion.findOneAndUpdate(
        { _id: req.params.id, userId: req.user.userId },
        { feedback },
        { new: true, runValidators: true },
      ).select("-userId");
      if (!question) {
        return res.status(404).json({ error: "Tutor question not found" });
      }
      res.json(question);
    } catch (error) {
      console.error("Save tutor feedback error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  },
);

// Seed default tasks for new user
app.post("/api/routine/seed", authenticateToken, async (req, res) => {
  try {
    const count = await Routine.countDocuments({ userId: req.user.userId });
    if (count > 0) {
      return res.json({ message: "Routine already has items" });
    }

    const defaults = [
      { title: "Morning Study & Goal Setting", time: "07:30 AM" },
      { title: "School / Core Lectures", time: "09:00 AM" },
      { title: "Ask AI Tutor (Doubt Solving)", time: "03:30 PM" },
      { title: "Past Paper Solver Practice", time: "05:00 PM" },
      { title: "Mock Exam Timed Session", time: "08:00 PM" },
      { title: "Review Mistakes & Flashcards", time: "10:00 PM" },
    ];

    const seeded = await Routine.insertMany(
      defaults.map((item) => ({ ...item, userId: req.user.userId })),
    );

    res.json(seeded);
  } catch (error) {
    console.error("Seed error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Google Gen AI SDK ইনিশিয়ালাইজ করা
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// এভ্যালুয়েশন বা মূল্যায়নের জন্য API Endpoint
app.post("/api/evaluate", async (req, res) => {
  try {
    const { studentAnswer, questionText, officialMarkScheme } = req.body;

    // ১. সিস্টেম প্রম্পট বা পরীক্ষকের পার্সোনা ডিফাইন করা (সবচেয়ে গুরুত্বপূর্ণ অংশ)
    const systemInstruction = `
      You are an expert, strict, and encouraging Cambridge O-Level Examiner and Tutor. 
      Your task is to evaluate the student's answer based EXCLUSIVELY on the provided official mark scheme.
      
      CRITICAL RULES:
      1. DO NOT give away the direct, full answer or solve the question for the student.
      2. Check which key terms, scientific keywords, or calculation steps from the mark scheme are missing in the student's answer.
      3. Guide the student by giving constructive hints, pointing out what they missed, and asking guiding questions so they can improve their answer themselves.
      4. Maintain a supportive, pedagogical tone.
    `;

    // ২. প্রম্পট সাজানো যেখানে প্রশ্ন, মার্ক স্কিম এবং ছাত্রের উত্তর ইনজেক্ট করা হচ্ছে
    const userPrompt = `
      Question: ${questionText}
      
      Official Mark Scheme: ${officialMarkScheme}
      
      Student's Answer: ${studentAnswer}
      
      Please provide your examiner feedback and hints according to the rules.
    `;

    // ৩. Gemini API কল করা (খরচ বাঁচাতে ফাস্ট মডেল 'gemini-2.5-flash' ব্যবহার করা হচ্ছে)
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [
        {
          role: "user",
          parts: [{ text: systemInstruction + "\n\n" + userPrompt }],
        },
      ],
      config: {
        temperature: 0.3, // কম তাপমাত্রা যাতে মূল্যায়ন নির্ভুল ও সামঞ্জস্যপূর্ণ হয়
      },
    });

    // ৪. AI-এর রেসপন্স ফ্রন্টএন্ডে পাঠিয়ে দেওয়া
    res.json({
      success: true,
      feedback: response.text,
    });
  } catch (error) {
    console.error("API Error:", error);
    res
      .status(500)
      .json({ success: false, error: "AI মূল্যায়নের সময় সমস্যা হয়েছে।" });
  }
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
