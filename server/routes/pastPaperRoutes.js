import express from "express";
import multer from "multer";
import {
  askPastPaperSolver,
  getPastPaperQuestion,
  uploadPastPaperPdf,
  uploadPastPaperQuestion,
  uploadSolverPdfs,
} from "../controllers/pastPaperController.js";
import {
  authenticateToken,
  requireAdmin,
} from "../middlewares/authMiddleware.js";

const router = express.Router();
const parseQuestionAndMarkSchemePdfs = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 20 * 1024 * 1024, files: 2 },
  fileFilter: (req, file, callback) => {
    if (
      file.mimetype !== "application/pdf" ||
      !file.originalname.toLowerCase().endsWith(".pdf")
    ) {
      callback(new Error("Only PDF files are accepted."));
      return;
    }
    callback(null, true);
  },
}).fields([
  { name: "questionPdf", maxCount: 1 },
  { name: "markSchemePdf", maxCount: 1 },
]);

const solverImageTypes = new Map([
  ["image/jpeg", [".jpg", ".jpeg"]],
  ["image/png", [".png"]],
  ["image/webp", [".webp"]],
]);

const parseSolverFiles = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 20 * 1024 * 1024, files: 2 },
  fileFilter: (req, file, callback) => {
    const fileName = file.originalname.toLowerCase();
    const supportedPdf =
      file.mimetype === "application/pdf" && fileName.endsWith(".pdf");
    const imageExtensions = solverImageTypes.get(file.mimetype);
    const supportedImage = imageExtensions?.some((extension) =>
      fileName.endsWith(extension),
    );
    if (!supportedPdf && !supportedImage) {
      callback(
        new Error("Use a PDF, JPEG, PNG or WebP file for each upload."),
      );
      return;
    }
    callback(null, true);
  },
}).fields([
  { name: "questionPdf", maxCount: 1 },
  { name: "markSchemePdf", maxCount: 1 },
]);

function handleFileUpload(parse) {
  return (req, res, next) => {
    parse(req, res, (error) => {
      if (!error) {
        next();
        return;
      }
      const tooLarge = error.code === "LIMIT_FILE_SIZE";
      const unexpectedField = error.code === "LIMIT_UNEXPECTED_FILE";
      res.status(tooLarge ? 413 : 400).json({
        error: tooLarge
          ? "Each uploaded file must be 20 MB or smaller."
          : unexpectedField
            ? `The server rejected the "${error.field}" file field. Restart the backend to load the latest upload route.`
            : error.message,
      });
    });
  };
}

router.get("/question", getPastPaperQuestion);
router.post("/ask", authenticateToken, askPastPaperSolver);
router.post(
  "/upload-pdf",
  authenticateToken,
  requireAdmin,
  handleFileUpload(parseQuestionAndMarkSchemePdfs),
  uploadPastPaperPdf,
);
router.post(
  "/solve-upload",
  authenticateToken,
  handleFileUpload(parseSolverFiles),
  uploadSolverPdfs,
);
router.post(
  "/questions",
  authenticateToken,
  requireAdmin,
  uploadPastPaperQuestion,
);

export default router;
