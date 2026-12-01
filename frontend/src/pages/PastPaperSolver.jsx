import { useEffect, useRef, useState } from "react";
import { apiRequest } from "../api";
import { paperOptions, subjects } from "../data/appData";
import { Field } from "./shared";
import PastPaperQuestion from "./PastPaperQuestion";

const MAX_FILE_SIZE = 20 * 1024 * 1024;
const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const FILE_ACCEPT =
  "application/pdf,image/jpeg,image/png,image/webp,.pdf,.jpg,.jpeg,.png,.webp";
const QUESTION_PAPER_FILENAME =
  /(?:question[\s_.-]*paper|(?:^|[\s_.-])qp(?:[\s_.-]|$)|(?:^|[\s_.-])questions?(?:[\s_.-]|$)|(?:^|[\s_.-])exam[\s_.-]*paper)/i;

function UploadIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 16V4m0 0L7.5 8.5M12 4l4.5 4.5M4 15v4a1 1 0 001 1h14a1 1 0 001-1v-4" />
    </svg>
  );
}

function getPdfNumber(file) {
  const match = file?.name.match(/(\d+)\.pdf$/i);
  return match ? match[1].replace(/^0+(?=\d)/, "") : null;
}

export default function PastPaperSolver({ subject, signedIn }) {
  const [metadataSubject, setMetadataSubject] = useState("");
  const [year, setYear] = useState("");
  const [session, setSession] = useState("");
  const [paper, setPaper] = useState("");
  const [questionSelection, setQuestionSelection] = useState("");
  const [questionPdf, setQuestionPdf] = useState(null);
  const [markSchemePdf, setMarkSchemePdf] = useState(null);
  const [solutionResult, setSolutionResult] = useState(null);
  const [activeSolutionIndex, setActiveSolutionIndex] = useState(0);
  const [solving, setSolving] = useState(false);
  const [error, setError] = useState("");
  const [followUp, setFollowUp] = useState("");
  const [followUpAnswer, setFollowUpAnswer] = useState("");
  const [followUpError, setFollowUpError] = useState("");
  const [followUpLoading, setFollowUpLoading] = useState(false);
  const [activeStep, setActiveStep] = useState(null);
  const [savedQuestionNo, setSavedQuestionNo] = useState("5");
  const [savedQuestion, setSavedQuestion] = useState(null);
  const [savedError, setSavedError] = useState("");
  const [savedLoading, setSavedLoading] = useState(false);
  const [savedHintOpen, setSavedHintOpen] = useState(false);
  const [savedSolutionOpen, setSavedSolutionOpen] = useState(false);
  const [documentMismatchOpen, setDocumentMismatchOpen] = useState(false);
  const [filenameMismatchOpen, setFilenameMismatchOpen] = useState(false);
  const [documentMismatchWarnings, setDocumentMismatchWarnings] = useState([]);
  const [mismatchAcknowledged, setMismatchAcknowledged] = useState(false);
  const questionPdfInput = useRef(null);
  const markSchemePdfInput = useRef(null);
  const followUpPanel = useRef(null);
  const followUpInput = useRef(null);
  const documentMismatchDialog = useRef(null);
  const filenameMismatchDialog = useRef(null);

  useEffect(() => {
    const dialog = documentMismatchDialog.current;
    if (!dialog) return;
    if (documentMismatchOpen && !dialog.open) dialog.showModal();
    if (!documentMismatchOpen && dialog.open) dialog.close();
  }, [documentMismatchOpen]);

  useEffect(() => {
    const dialog = filenameMismatchDialog.current;
    if (!dialog) return;
    if (filenameMismatchOpen && !dialog.open) dialog.showModal();
    if (!filenameMismatchOpen && dialog.open) dialog.close();
  }, [filenameMismatchOpen]);

  const paperFields = [
    ["SUBJECT", metadataSubject, setMetadataSubject, subjects],
    ["YEAR", year, setYear, paperOptions.years],
    ["SESSION", session, setSession, paperOptions.sessions],
    ["PAPER / VARIANT", paper, setPaper, paperOptions.papers],
  ];

  function clearSolution() {
    setSolutionResult(null);
    setActiveSolutionIndex(0);
    setDocumentMismatchOpen(false);
    setDocumentMismatchWarnings([]);
    setMismatchAcknowledged(false);
    setFollowUp("");
    setFollowUpAnswer("");
    setFollowUpError("");
    setActiveStep(null);
  }

  function chooseFile(event, setSelectedFile, field = "") {
    const file = event.target.files?.[0] || null;
    setError("");
    setFilenameMismatchOpen(false);
    clearSolution();
    if (!file) {
      setSelectedFile(null);
      return;
    }

    const fileName = file.name.toLowerCase();
    const isPdf = file.type === "application/pdf" && fileName.endsWith(".pdf");
    const isImage =
      ACCEPTED_IMAGE_TYPES.includes(file.type) &&
      [".jpg", ".jpeg", ".png", ".webp"].some((extension) =>
        fileName.endsWith(extension),
      );
    if (!isPdf && !isImage) {
      setSelectedFile(null);
      setError("Choose a PDF, JPEG, PNG or WebP file.");
      event.target.value = "";
      return;
    }
    if (file.size > MAX_FILE_SIZE) {
      setSelectedFile(null);
      setError("Each uploaded file must be 20 MB or smaller.");
      event.target.value = "";
      return;
    }
    setSelectedFile(file);

    if (
      field === "question" &&
      /(?:mark[\s_-]*scheme|marking[\s_-]*scheme|answer[\s_-]*key|(?:^|[\s_-])ms(?:[\s_.-]|$))/i.test(
        fileName,
      )
    ) {
      setSelectedFile(null);
      event.target.value = "";
      setError(
        "It looks like you uploaded a mark scheme in the Question Paper field. Please upload the actual question paper instead.",
      );
    }
  }

  function isMarkSchemeFilename(file) {
    if (!file) return false;
    return /(?:mark[\s_-]*scheme|marking[\s_-]*scheme|answer[\s_-]*key|(?:^|[\s_-])ms(?:[\s_.-]|$))/i.test(
      file.name.toLowerCase(),
    );
  }

  async function solveQuestions(event) {
    event.preventDefault();
    if (markSchemePdf && QUESTION_PAPER_FILENAME.test(markSchemePdf.name)) {
      setError("");
      setMarkSchemePdf(null);
      if (markSchemePdfInput.current) markSchemePdfInput.current.value = "";
      setError(
        "This file appears to be a question paper, not a mark scheme. Choose the matching mark scheme file instead.",
      );
      return;
    }
    if (!questionPdf || !questionSelection.trim()) {
      setError("Choose a question paper and enter the question numbers.");
      return;
    }
    if (isMarkSchemeFilename(questionPdf)) {
      setError("");
      setQuestionPdf(null);
      if (questionPdfInput.current) questionPdfInput.current.value = "";
      setError(
        "It looks like you uploaded a mark scheme in the Question Paper field. Please upload the actual question paper instead.",
      );
      return;
    }

    if (
      questionPdf.type === "application/pdf" &&
      markSchemePdf?.type === "application/pdf"
    ) {
      const questionPaperNumber = getPdfNumber(questionPdf);
      const markSchemeNumber = getPdfNumber(markSchemePdf);
      if (
        questionPaperNumber === null ||
        markSchemeNumber === null ||
        questionPaperNumber !== markSchemeNumber
      ) {
        setFilenameMismatchOpen(true);
        return;
      }
    }

    setSolving(true);
    setError("");
    clearSolution();
    const formData = new FormData();
    formData.append("questionPdf", questionPdf);
    if (markSchemePdf) formData.append("markSchemePdf", markSchemePdf);
    formData.append("questionSelection", questionSelection.trim());
    formData.append("subject", metadataSubject);
    formData.append("year", year);
    formData.append("session", session);
    formData.append("paper", paper);

    try {
      const result = await apiRequest("/past-papers/solve-upload", {
        method: "POST",
        body: formData,
      });
      if (result.wrongDocument === "question_paper") {
        setMarkSchemePdf(null);
        if (markSchemePdfInput.current) markSchemePdfInput.current.value = "";
        setError(
          "The uploaded Mark Scheme file appears to be a question paper. Choose the matching mark scheme file instead.",
        );
        return;
      }
      if (result.wrongDocument === "mark_scheme") {
        setQuestionPdf(null);
        if (questionPdfInput.current) questionPdfInput.current.value = "";
        setError(
          "It looks like you uploaded a mark scheme in the Question Paper field. Please upload the actual question paper instead.",
        );
        return;
      }
      if (!Array.isArray(result.solutions) || !result.solutions.length) {
        throw new Error("The AI service returned no solutions. Try again.");
      }
      setSolutionResult(result);
      const mismatches = Array.isArray(result.documentWarnings)
        ? result.documentWarnings.filter(
            (warning) => typeof warning === "string" && warning.trim(),
          )
        : [];
      const needsAcknowledgement = Boolean(markSchemePdf && mismatches.length);
      setDocumentMismatchWarnings(mismatches);
      setMismatchAcknowledged(!needsAcknowledgement);
      if (needsAcknowledgement) {
        setDocumentMismatchOpen(true);
      }
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSolving(false);
    }
  }

  async function loadSavedQuestion() {
    setSavedLoading(true);
    setSavedError("");
    setSavedQuestion(null);
    setSavedHintOpen(false);
    setSavedSolutionOpen(false);
    const params = new URLSearchParams({
      subject,
      year: year || "2024",
      session: session || "Oct/Nov",
      paper: paper || "22",
      questionNumber: savedQuestionNo,
    });

    try {
      const result = await apiRequest(
        `/past-papers/question?${params.toString()}`,
      );
      setSavedQuestion(result);
    } catch (requestError) {
      setSavedError(requestError.message);
    } finally {
      setSavedLoading(false);
    }
  }

  async function askMentora(promptOverride) {
    const solution = solutionResult?.solutions[activeSolutionIndex];
    const prompt = promptOverride || followUp.trim();
    if (!solution || !prompt) {
      setFollowUpError("Enter a question for Mentora.");
      return;
    }

    setFollowUpLoading(true);
    setFollowUpError("");
    setFollowUpAnswer("");
    const solutionContext = {
      ...solution,
      ...(activeStep === null
        ? {}
        : { selectedStep: solution.steps[activeStep] }),
    };

    try {
      const result = await apiRequest("/past-papers/ask", {
        method: "POST",
        body: JSON.stringify({
          questionText: solution.questionText,
          solutionContext: JSON.stringify(solutionContext),
          prompt,
        }),
      });
      if (!result.answer) {
        throw new Error("Mentora returned no response. Try again.");
      }
      setFollowUpAnswer(result.answer);
      if (promptOverride) setFollowUp(promptOverride);
    } catch (requestError) {
      setFollowUpError(requestError.message);
    } finally {
      setFollowUpLoading(false);
    }
  }

  function askAboutStep(stepIndex) {
    setActiveStep(stepIndex);
    if (followUpPanel.current) followUpPanel.current.open = true;
    window.setTimeout(() => followUpInput.current?.focus(), 0);
  }

  const activeSolution = solutionResult?.solutions[activeSolutionIndex];
  const warnings = Array.isArray(solutionResult?.warnings)
    ? solutionResult.warnings.filter(
        (warning) => typeof warning === "string" && warning.trim(),
      )
    : [];
  const mayViewSolution =
    !documentMismatchWarnings.length || mismatchAcknowledged;
  return (
    <div className="past-paper-workspace">
      <div className="past-paper-split-screen">
        <section className="past-paper-upload-card card">
          <div className="past-paper-heading">
            <span className="past-paper-eyebrow">EXAM PRACTICE</span>
            <h1>AI Past Paper Solver</h1>
            <p>
              Upload your Question Paper &amp; Mark Scheme for an instant,
              detailed solution.
            </p>
          </div>

          <form onSubmit={solveQuestions}>
            <Field label="WHICH QUESTIONS DO YOU NEED SOLVED?">
              <input
                value={questionSelection}
                onChange={(event) => {
                  setQuestionSelection(event.target.value);
                  clearSolution();
                }}
                maxLength={200}
                placeholder="e.g., Q3, Q5b, or 6-12"
                required
              />
            </Field>

            <details className="past-paper-metadata">
              <summary>Optional paper details for mismatch checks</summary>
              <div className="past-paper-metadata-grid">
                {paperFields.map(([label, value, setValue, options]) => (
                  <Field key={label} label={label}>
                    <select
                      value={value}
                      onChange={(event) => {
                        setValue(event.target.value);
                        clearSolution();
                      }}
                    >
                      <option value="">Not specified</option>
                      {options.map((option) => (
                        <option key={option} value={option}>
                          {label === "PAPER / VARIANT"
                            ? `Paper ${option.slice(0, -1)} · Variant ${option.slice(-1)} (${option})`
                            : option}
                        </option>
                      ))}
                    </select>
                  </Field>
                ))}
              </div>
            </details>

            <div className="past-paper-file-grid">
              <div className="past-paper-file-box">
                <UploadIcon />
                <h2>Upload Question Paper</h2>
                <p>PDF or image · required</p>
                <input
                  ref={questionPdfInput}
                  className="past-paper-file-input"
                  type="file"
                  accept={FILE_ACCEPT}
                  disabled={solving}
                  onChange={(event) =>
                    chooseFile(event, setQuestionPdf, "question")
                  }
                  aria-label="Upload question paper PDF or image"
                />
                <button
                  className="past-paper-browse-button"
                  type="button"
                  onClick={() => {
                    if (!questionPdfInput.current) return;
                    questionPdfInput.current.value = "";
                    questionPdfInput.current.click();
                  }}
                  disabled={solving}
                >
                  Browse Files
                </button>
                {questionPdf && (
                  <span
                    className="past-paper-file-chip"
                    title={questionPdf.name}
                  >
                    <span aria-hidden="true">
                      {questionPdf.type === "application/pdf" ? "PDF" : "IMG"}
                    </span>
                    {questionPdf.name}
                  </span>
                )}
              </div>

              <div className="past-paper-file-box">
                <UploadIcon />
                <h2>Upload Mark Scheme</h2>
                <p>Optional, but recommended · PDF or image</p>
                <input
                  ref={markSchemePdfInput}
                  className="past-paper-file-input"
                  type="file"
                  accept={FILE_ACCEPT}
                  disabled={solving}
                  onChange={(event) =>
                    chooseFile(event, setMarkSchemePdf, "markScheme")
                  }
                  aria-label="Upload mark scheme PDF or image"
                />
                <button
                  className="past-paper-browse-button"
                  type="button"
                  onClick={() => {
                    if (!markSchemePdfInput.current) return;
                    markSchemePdfInput.current.value = "";
                    markSchemePdfInput.current.click();
                  }}
                  disabled={solving}
                >
                  Browse Files
                </button>
                {markSchemePdf && (
                  <span
                    className="past-paper-file-chip"
                    title={markSchemePdf.name}
                  >
                    <span aria-hidden="true">
                      {markSchemePdf.type === "application/pdf" ? "PDF" : "IMG"}
                    </span>
                    {markSchemePdf.name}
                  </span>
                )}
              </div>
            </div>
            <button
              className="past-paper-solve-button"
              type="submit"
              disabled={
                !signedIn ||
                solving ||
                !questionPdf ||
                !questionSelection.trim()
              }
            >
              {solving ? (
                <>
                  <span className="past-paper-spinner" aria-hidden="true" />
                  Uploading PDFs and solving…
                </>
              ) : (
                <>
                  <UploadIcon />
                  Upload PDFs &amp; Solve
                </>
              )}
            </button>
            {!signedIn && (
              <p className="past-paper-signin-note">
                Sign in to solve uploaded papers. Your files are processed for
                this request and aren’t added to the saved-paper library.
              </p>
            )}
            {error && (
              <p className="past-paper-error" role="alert">
                {error}
              </p>
            )}
          </form>

          <details className="past-paper-saved-lookup">
            <summary>Load a saved question instead</summary>
            <p>Use a question already in the past-paper library.</p>
            <Field label="QUESTION NUMBER">
              <input
                type="number"
                min="1"
                value={savedQuestionNo}
                onChange={(event) => setSavedQuestionNo(event.target.value)}
              />
            </Field>
            <button
              className="past-paper-browse-button"
              type="button"
              onClick={loadSavedQuestion}
              disabled={
                savedLoading ||
                !Number.isInteger(Number(savedQuestionNo)) ||
                Number(savedQuestionNo) < 1
              }
            >
              {savedLoading ? (
                <>
                  <span className="past-paper-spinner" aria-hidden="true" />
                  Loading question…
                </>
              ) : (
                "Load saved question"
              )}
            </button>
            {savedError && (
              <p className="past-paper-error" role="alert">
                {savedError}
              </p>
            )}
            {savedQuestion && (
              <div className="past-paper-saved-result">
                <PastPaperQuestion question={savedQuestion} />
                <div className="past-paper-saved-actions">
                  <button
                    type="button"
                    onClick={() => setSavedHintOpen((open) => !open)}
                  >
                    {savedHintOpen ? "Hide hint" : "Give me a hint"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setSavedSolutionOpen((open) => !open)}
                  >
                    {savedSolutionOpen
                      ? "Hide guided solution"
                      : "Show guided solution"}
                  </button>
                </div>
                {savedHintOpen && (
                  <p className="past-paper-saved-note">
                    Separate the given values, identify the relevant formula or
                    principle, and show your first step.
                  </p>
                )}
                {savedSolutionOpen && (
                  <p className="past-paper-saved-note">
                    A generated solution is available for newly uploaded
                    questions. This saved question does not have one yet.
                  </p>
                )}
              </div>
            )}
          </details>
        </section>

        <section
          className="past-paper-solution-panel card"
          aria-live="polite"
          aria-busy={solving}
        >
          {solving ? (
            <div className="past-paper-empty-state">
              <span className="past-paper-spinner" aria-hidden="true" />
              <h2>Reading your paper</h2>
              <p>Finding the requested questions and building clear steps.</p>
            </div>
          ) : !solutionResult ? (
            <div className="past-paper-empty-state">
              <div className="past-paper-empty-icon" aria-hidden="true">
                <svg viewBox="0 0 48 48">
                  <path d="M14 7h14l8 8v26H14a4 4 0 01-4-4V11a4 4 0 014-4z" />
                  <path d="M28 7v9h8M18 25h14M18 31h14M18 19h3" />
                </svg>
              </div>
              <h2>Your solution will appear here</h2>
              <p>
                Add a question paper and choose the question numbers you want
                Mentora to solve.
              </p>
            </div>
          ) : (
            <>
              {warnings.length > 0 && (
                <div className="past-paper-mismatch-warning" role="status">
                  <strong>Paper details may not match</strong>
                  <ul>
                    {warnings.map((warning, index) => (
                      <li key={`${warning}-${index}`}>{warning}</li>
                    ))}
                  </ul>
                </div>
              )}
              <div className="past-paper-solution-header">
                <div>
                  <span className="past-paper-eyebrow">WORKED SOLUTION</span>
                  <h2>
                    Solution: {solutionResult.paperTitle},{" "}
                    {activeSolution?.questionLabel}
                  </h2>
                </div>
                {solutionResult.solutions.length > 1 && (
                  <label className="past-paper-solution-picker">
                    <span className="visually-hidden">Choose solution</span>
                    <select
                      value={activeSolutionIndex}
                      onChange={(event) => {
                        setActiveSolutionIndex(Number(event.target.value));
                        setActiveStep(null);
                        setFollowUp("");
                        setFollowUpAnswer("");
                      }}
                    >
                      {solutionResult.solutions.map((solution, index) => (
                        <option
                          key={`${solution.questionLabel}-${index}`}
                          value={index}
                        >
                          {solution.questionLabel}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
              </div>

              {mayViewSolution && activeSolution && (
                <>
                  {solutionResult.notFoundQuestions?.length > 0 && (
                    <p className="past-paper-not-found" role="status">
                      Not found in the upload:{" "}
                      {solutionResult.notFoundQuestions.join(", ")}
                    </p>
                  )}
                  <p className="past-paper-question-excerpt">
                    {activeSolution.questionText}
                  </p>
                  <div className="past-paper-final-answer">
                    <div className="past-paper-answer-heading">
                      <h3>Final Answer</h3>
                      {activeSolution.finalAnswerMark && (
                        <span className="past-paper-mark-badge">
                          {activeSolution.finalAnswerMark}
                        </span>
                      )}
                    </div>
                    <p>{activeSolution.finalAnswer}</p>
                  </div>

                  <section className="past-paper-steps">
                    <h3>Step-by-Step Explanation</h3>
                    <ol>
                      {activeSolution.steps.map((step, index) => (
                        <li key={`${index}-${step.explanation}`}>
                          <div className="past-paper-step-copy">
                            {step.equation && (
                              <pre className="past-paper-equation">
                                {step.equation}
                              </pre>
                            )}
                            <p>{step.explanation}</p>
                            <button
                              className="past-paper-step-question"
                              type="button"
                              onClick={() => askAboutStep(index)}
                            >
                              Ask about this step
                            </button>
                          </div>
                          {step.mark && (
                            <span className="past-paper-mark-badge">
                              {step.mark}
                            </span>
                          )}
                        </li>
                      ))}
                    </ol>
                  </section>

                  {activeSolution.examinerPitfall && (
                    <aside className="past-paper-pitfall">
                      <h3>Examiner Pitfall</h3>
                      <p>{activeSolution.examinerPitfall}</p>
                    </aside>
                  )}

                  {!markSchemePdf && (
                    <p className="past-paper-generated-note">
                      No mark scheme was provided. Mark tags are omitted and the
                      solution should be checked against your course materials.
                    </p>
                  )}

                  <details
                    className="past-paper-ask-panel"
                    ref={followUpPanel}
                    open
                  >
                    <summary>
                      <span>Ask Mentora about this step...</span>
                      <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path d="m6 9 6 6 6-6" />
                      </svg>
                    </summary>
                    <form
                      onSubmit={(event) => {
                        event.preventDefault();
                        askMentora();
                      }}
                    >
                      <textarea
                        ref={followUpInput}
                        value={followUp}
                        onChange={(event) => {
                          setFollowUp(event.target.value);
                          setFollowUpError("");
                        }}
                        placeholder={
                          activeStep === null
                            ? "Ask a question about this solution..."
                            : `Ask about step ${activeStep + 1}...`
                        }
                        maxLength={1200}
                        aria-label="Ask Mentora about the solution"
                      />
                      <div className="past-paper-follow-up-actions">
                        <div>
                          <button
                            type="button"
                            onClick={() =>
                              askMentora("Explain this step more simply.")
                            }
                            disabled={followUpLoading}
                          >
                            {followUpLoading && (
                              <span
                                className="past-paper-spinner"
                                aria-hidden="true"
                              />
                            )}
                            Explain simpler
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              askMentora("Create a similar practice question.")
                            }
                            disabled={followUpLoading}
                          >
                            {followUpLoading && (
                              <span
                                className="past-paper-spinner"
                                aria-hidden="true"
                              />
                            )}
                            Similar question
                          </button>
                        </div>
                        <button
                          className="past-paper-follow-up-submit"
                          type="submit"
                          disabled={followUpLoading || !followUp.trim()}
                        >
                          {followUpLoading ? (
                            <>
                              <span
                                className="past-paper-spinner"
                                aria-hidden="true"
                              />
                              Asking…
                            </>
                          ) : (
                            "Ask Mentora"
                          )}
                        </button>
                      </div>
                      {followUpError && (
                        <p className="past-paper-error" role="alert">
                          {followUpError}
                        </p>
                      )}
                      {followUpAnswer && (
                        <div
                          className="past-paper-follow-up-answer"
                          role="status"
                        >
                          <strong>Mentora AI</strong>
                          <p>{followUpAnswer}</p>
                        </div>
                      )}
                    </form>
                  </details>
                </>
              )}
            </>
          )}
        </section>
      </div>
      <dialog
        ref={filenameMismatchDialog}
        className="past-paper-pdf-alert past-paper-solver-warning-dialog"
        role="alertdialog"
        aria-labelledby="past-paper-filename-mismatch-title"
        aria-describedby="past-paper-filename-mismatch-message"
        onClose={() => setFilenameMismatchOpen(false)}
      >
        <span className="past-paper-upload-warning-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none">
            <path
              d="M12 3.75 21 19.5H3L12 3.75Z"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinejoin="round"
            />
            <path
              d="M12 9v4.5m0 3h.01"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
            />
          </svg>
        </span>
        <div className="past-paper-upload-warning-copy">
          <h2 id="past-paper-filename-mismatch-title">
            Paper numbers do not match
          </h2>
          <p id="past-paper-filename-mismatch-message">
            The question paper and mark scheme PDF filenames must end with the
            same number before “.pdf” (for example, _12.pdf). Rename the files
            or choose the matching paper before uploading.
          </p>
        </div>
        <div className="past-paper-upload-warning-actions">
          <button
            className="secondary"
            type="button"
            autoFocus
            onClick={() => setFilenameMismatchOpen(false)}
          >
            Review files
          </button>
        </div>
      </dialog>
      <dialog
        ref={documentMismatchDialog}
        className="past-paper-pdf-alert past-paper-solver-warning-dialog"
        role="alertdialog"
        aria-labelledby="past-paper-document-mismatch-title"
        aria-describedby="past-paper-document-mismatch-message"
        onClose={() => setDocumentMismatchOpen(false)}
      >
        <span className="past-paper-upload-warning-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none">
            <path
              d="M12 3.75 21 19.5H3L12 3.75Z"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinejoin="round"
            />
            <path
              d="M12 9v4.5m0 3h.01"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
            />
          </svg>
        </span>
        <div className="past-paper-upload-warning-copy">
          <h2 id="past-paper-document-mismatch-title">
            These PDFs may not match
          </h2>
          <p id="past-paper-document-mismatch-message">
            The mark scheme appears to belong to a different question paper.
            Review the paper details before continuing.
          </p>
        </div>
        <ul className="past-paper-upload-warning-details">
          {documentMismatchWarnings.map((warning, index) => (
            <li key={`${warning}-${index}`}>{warning}</li>
          ))}
        </ul>
        <div className="past-paper-upload-warning-actions">
          <button
            className="secondary"
            type="button"
            onClick={() => setDocumentMismatchOpen(false)}
          >
            Review files
          </button>
          <button
            className="primary"
            type="button"
            autoFocus
            onClick={() => {
              setMismatchAcknowledged(true);
              setDocumentMismatchOpen(false);
            }}
          >
            Continue anyway
          </button>
        </div>
      </dialog>
    </div>
  );
}
