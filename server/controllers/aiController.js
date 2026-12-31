import { TutorQuestion } from "../models/tutorQuestion.js";
import { GoogleGenAI } from "@google/genai";
import {
  extractVisualPrompt,
  generateTutorIllustration,
} from "../services/tutorIllustration.js";

const GEMINI_MODEL = "gemini-3.8-flash";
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

const PDF_DATA_PREFIX = "data:application/pdf;base64,";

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
      pdfData = "",
      pdfName = "",
    } = req.body;

    if (!subject || !topic || !question?.trim()) {
      return res
        .status(400)
        .json({ error: "Subject, topic and question are required" });
    }
    if (
      pdfData &&
      (typeof pdfData !== "string" ||
        !pdfData.startsWith(PDF_DATA_PREFIX) ||
        pdfData.length === PDF_DATA_PREFIX.length)
    ) {
      return res.status(400).json({
        error: "This PDF could not be read. Choose the file again.",
      });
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

    const questionText = conversation.length
      ? question.trim()
      : `Subject: ${subject}\nTopic: ${topic}\nStudent question or attempt:\n${question.trim()}`;

    // OpenAI and OpenRouter both take PDFs as a "file" part.
    let attachment = null;
    if (pdfData) {
      attachment = {
        type: "file",
        file: {
          filename: String(pdfName || "question.pdf").slice(0, 200),
          file_data: pdfData,
        },
      };
    } else if (imageData && imageType.startsWith("image/")) {
      attachment = { type: "image_url", image_url: { url: imageData } };
    }

    const promptMessages = [
      ...conversation,
      {
        role: "user",
        content: attachment
          ? [{ type: "text", text: questionText }, attachment]
          : questionText,
      },
    ];
    const pdfInstruction = pdfData
      ? "The student attached a PDF. Use its contents to answer, and say so plainly if you cannot read it or it does not contain what they ask about."
      : "";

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
            content: `You are Mentora AI, a careful Cambridge exam tutor. ${instructions[mode] || instructions.hint} ${mathFormatting} Adapt explanations to the subject and topic. Do not invent missing information. ${pdfInstruction} If a simple, accurate diagram would materially help the student understand, append one metadata tag in exactly this format: <visual_prompt>brief diagram description</visual_prompt>. Otherwise omit it. The tag is not part of the student-facing answer.`,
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
        .json({
          error: pdfData
            ? "The AI service could not process your question with this PDF. Check that the PDF opens without a password, try a shorter one, or upload a photo of the question instead."
            : "The AI service could not process your question.",
        });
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

export const evaluateGemini = async (req, res) => {
  try {
    const { studentAnswer, questionText, officialMarkScheme } = req.body;
    if (
      typeof studentAnswer !== "string" ||
      !studentAnswer.trim() ||
      typeof questionText !== "string" ||
      !questionText.trim() ||
      typeof officialMarkScheme !== "string" ||
      !officialMarkScheme.trim()
    ) {
      return res.status(400).json({
        success: false,
        error: "Question, markscheme and student answer are required.",
      });
    }

    const systemInstruction = `
      You are an expert, strict, and encouraging Cambridge O-Level Examiner and Tutor. 
      Your task is to evaluate the student's answer based EXCLUSIVELY on the provided official mark scheme.
      
      CRITICAL RULES:
      1. DO NOT give away the direct, full answer or solve the question for the student.
      2. Check which key terms, scientific keywords, or calculation steps from the mark scheme are missing in the student's answer.
      3. Guide the student by giving constructive hints, pointing out what they missed, and asking guiding questions so they can improve their answer themselves.
      4. Maintain a supportive, pedagogical tone.
      5. Format every mathematical expression with $...$ inline or $$...$$ for display equations. Do not emit naked LaTeX. Use _ and ^ for actual subscripts and superscripts, not escaped subscript underscores. Preserve values, units, and scientific meaning.
      6. If a simple, accurate diagram would materially help, append exactly one metadata tag: <visual_prompt>brief diagram description</visual_prompt>. Otherwise omit it.
    `;

    const userPrompt = `
      Question: ${questionText}
      Official Mark Scheme: ${officialMarkScheme}
      Student's Answer: ${studentAnswer}
      Please provide your examiner feedback and hints according to the rules.
    `;

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: [
        {
          role: "user",
          parts: [{ text: systemInstruction + "\n\n" + userPrompt }],
        },
      ],
    });

    if (!response.text?.trim()) {
      return res.status(502).json({
        success: false,
        error: "The AI service returned no feedback. Please try again.",
      });
    }

    const { answer, visualPrompt } = extractVisualPrompt(response.text.trim());
    if (!answer) {
      return res.status(502).json({
        success: false,
        error: "The AI service returned no feedback. Please try again.",
      });
    }
    const illustration = visualPrompt
      ? await generateTutorIllustration(ai, visualPrompt)
      : null;

    res.json({
      success: true,
      feedback: answer,
      ...(illustration ? { illustration } : {}),
    });
  } catch (error) {
    console.error("API Error:", error);
    res
      .status(500)
      .json({ success: false, error: "AI মূল্যায়নের সময় সমস্যা হয়েছে।" });
  }
};
