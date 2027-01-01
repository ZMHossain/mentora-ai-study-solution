import { TutorQuestion } from "../models/tutorQuestion.js";
import { GoogleGenAI } from "@google/genai";
import {
  extractVisualPrompt,
  generateTutorIllustration,
} from "../services/tutorIllustration.js";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export const getTutorQuestions = async (req, res) => {
  try {
    const questions = await TutorQuestion.find({ userId: req.user.userId })
      .select("-userId")
      .sort({ createdAt: -1 });
    res.json(questions);
  } catch (error) {
    console.error("Fetch tutor questions error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

export const saveTutorQuestion = async (req, res) => {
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
};

export const askOpenAITutor = async (req, res) => {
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
    const mathFormatting = String.raw`Use the renderer-supported math delimiters consistently: $...$ for inline expressions and $$...$$ for display equations. Put every complete mathematical expression inside delimiters; never emit naked LaTeX or use \( ... \) / \[ ... \]. Write fractions with \frac{numerator}{denominator}. Use _ and ^ for actual subscripts and superscripts; never escape a subscript underscore as \_. For example, write the alcohol formula as $\mathrm{C}_n\mathrm{H}_{2n+1}\mathrm{OH}$ and typeset units with \mathrm{...}. Preserve the given values, units, and scientific meaning.`;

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
            content: `You are Mentora AI, a careful Cambridge exam tutor. ${instructions[mode] || instructions.hint} ${mathFormatting} Adapt explanations to the subject and topic. Do not invent missing information. If a simple, accurate diagram would materially help the student understand, append one metadata tag in exactly this format: <visual_prompt>brief diagram description</visual_prompt>. Otherwise omit it. The tag is not part of the student-facing answer.`,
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

    const rawResponse = aiBody.choices?.[0]?.message?.content?.trim();
    if (!rawResponse) {
      return res
        .status(502)
        .json({ error: "The AI service returned an empty response." });
    }
    const { answer, visualPrompt } = extractVisualPrompt(rawResponse);
    if (!answer) {
      return res
        .status(502)
        .json({ error: "The AI service returned an empty response." });
    }
    const illustration = visualPrompt
      ? await generateTutorIllustration(ai, visualPrompt)
      : null;

    const savedQuestion = await TutorQuestion.create({
      userId: req.user.userId,
      subject,
      topic,
      question: question.trim(),
      response: answer,
      mode,
    });
    res.json({
      response: answer,
      question: savedQuestion,
      ...(illustration ? { illustration } : {}),
    });
  } catch (error) {
    console.error("Tutor AI error:", error);
    res.status(500).json({ error: "Unable to contact the AI service." });
  }
};

export const saveTutorFeedback = async (req, res) => {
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
};
