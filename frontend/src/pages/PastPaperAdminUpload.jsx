import { useEffect, useRef, useState } from "react";
import { apiRequest } from "../api";
import { paperOptions, subjects } from "../data/appData";
import { Field } from "./shared";

const MAX_PDF_SIZE = 20 * 1024 * 1024;

export default function PastPaperAdminUpload({
  defaultSubject,
  onUploaded = () => {},
  collapsible = true,
}) {
  const [subject, setSubject] = useState(defaultSubject || subjects[0]);
  const [year, setYear] = useState("2024");
  const [session, setSession] = useState("Oct/Nov");
  const [paper, setPaper] = useState("22");
  const [questionPdf, setQuestionPdf] = useState(null);
  const [markSchemePdf, setMarkSchemePdf] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [pdfAlertOpen, setPdfAlertOpen] = useState(false);
  const [pdfAlertTitle, setPdfAlertTitle] = useState("PDF required");
  const [pdfAlertMessage, setPdfAlertMessage] = useState(
    "Please select a PDF first.",
  );
  const questionPdfInput = useRef(null);
  const markSchemePdfInput = useRef(null);
  const pdfAlertDialog = useRef(null);

  useEffect(() => {
    const dialog = pdfAlertDialog.current;
    if (!dialog) return;
    if (pdfAlertOpen && !dialog.open) dialog.showModal();
    if (!pdfAlertOpen && dialog.open) dialog.close();
  }, [pdfAlertOpen]);

  const paperFields = [
    ["SUBJECT", subject, setSubject, subjects],
    ["YEAR", year, setYear, paperOptions.years],
    ["SESSION", session, setSession, paperOptions.sessions],
    ["PAPER / VARIANT", paper, setPaper, paperOptions.papers],
  ];

  function chooseFile(event, setSelectedPdf) {
    const selectedFile = event.target.files?.[0] || null;
    setError("");
    setMessage("");

    if (!selectedFile) {
      setSelectedPdf(null);
      return;
    }
    if (!selectedFile.name.toLowerCase().endsWith(".pdf")) {
      setSelectedPdf(null);
      setError("Choose a PDF file.");
      event.target.value = "";
      return;
    }
    if (selectedFile.size > MAX_PDF_SIZE) {
      setSelectedPdf(null);
      setError("PDF files must be 20 MB or smaller.");
      event.target.value = "";
      return;
    }
    setSelectedPdf(selectedFile);
  }

  function editPdf(inputRef, selectedPdf) {
    if (!selectedPdf) {
      setError("");
      setPdfAlertTitle("PDF required");
      setPdfAlertMessage("Please select a PDF first.");
      setPdfAlertOpen(true);
      return;
    }
    setError("");
    if (!inputRef.current) return;
    inputRef.current.value = "";
    inputRef.current.click();
  }

  async function uploadPdf(event) {
    event.preventDefault();
    if (!questionPdf || !markSchemePdf) {
      const missingFiles = [
        !questionPdf && "question paper",
        !markSchemePdf && "mark scheme",
      ].filter(Boolean);
      setError(
        `Select the ${missingFiles.join(" and ")} PDF${missingFiles.length > 1 ? "s" : ""} before uploading.`,
      );
      (!questionPdf ? questionPdfInput : markSchemePdfInput).current?.focus();
      return;
    }

    setLoading(true);
    setError("");
    setMessage("");
    const formData = new FormData();
    formData.append("questionPdf", questionPdf);
    formData.append("markSchemePdf", markSchemePdf);
    formData.append("subject", subject);
    formData.append("year", year);
    formData.append("session", session);
    formData.append("paper", paper);

    try {
      const result = await apiRequest("/past-papers/upload-pdf", {
        method: "POST",
        body: formData,
      });
      setMessage(`Uploaded and saved ${result.count} question${result.count === 1 ? "" : "s"}.`);
      if (result.questions?.[0]) onUploaded(result.questions[0]);

      const warnings = Array.isArray(result.warnings)
        ? result.warnings.filter(
            (warning) => typeof warning === "string" && warning.trim(),
          )
        : [];
      if (warnings.length) {
        setPdfAlertTitle("Check paper details");
        setPdfAlertMessage(
          `The PDF details do not match your selections:\n\n${warnings.join("\n")}\n\nReview your selections and uploaded PDFs before continuing.`,
        );
        setPdfAlertOpen(true);
      }

      setQuestionPdf(null);
      setMarkSchemePdf(null);
      if (questionPdfInput.current) questionPdfInput.current.value = "";
      if (markSchemePdfInput.current) markSchemePdfInput.current.value = "";
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  const formContent = (
    <>
      <h2 className="past-paper-solver-title">Upload your PDFs</h2>
      <p className="past-paper-admin-note">
        Choose the paper details, then upload the question paper and its
        matching markscheme. Each PDF can be up to 20 MB.
      </p>
      <form onSubmit={uploadPdf} aria-busy={loading}>
        <div className="form-grid">
          {paperFields.map(([label, value, setValue, options]) => (
            <Field key={label} label={label}>
              <select
                value={value}
                onChange={(event) => {
                  setValue(event.target.value);
                  setError("");
                  setMessage("");
                }}
              >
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
        <div className="past-paper-pdf-fields">
          <Field label="QUESTION PDF" htmlFor="admin-question-pdf">
            <div className="past-paper-pdf-control">
              <input
                id="admin-question-pdf"
                ref={questionPdfInput}
                type="file"
                accept="application/pdf,.pdf"
                onChange={(event) => chooseFile(event, setQuestionPdf)}
                disabled={loading}
              />
              <button
                className="secondary compact past-paper-pdf-edit"
                type="button"
                onClick={() => editPdf(questionPdfInput, questionPdf)}
                disabled={loading}
                aria-label="Edit question PDF"
              >
                Edit PDF
              </button>
            </div>
            {questionPdf && (
              <span className="past-paper-admin-file">
                {questionPdf.name} · {(questionPdf.size / (1024 * 1024)).toFixed(1)} MB
              </span>
            )}
          </Field>
          <Field label="MARKSCHEME PDF" htmlFor="admin-mark-scheme-pdf">
            <div className="past-paper-pdf-control">
              <input
                id="admin-mark-scheme-pdf"
                ref={markSchemePdfInput}
                type="file"
                accept="application/pdf,.pdf"
                onChange={(event) => chooseFile(event, setMarkSchemePdf)}
                disabled={loading}
              />
              <button
                className="secondary compact past-paper-pdf-edit"
                type="button"
                onClick={() => editPdf(markSchemePdfInput, markSchemePdf)}
                disabled={loading}
                aria-label="Edit markscheme PDF"
              >
                Edit PDF
              </button>
            </div>
            {markSchemePdf && (
              <span className="past-paper-admin-file">
                {markSchemePdf.name} · {(markSchemePdf.size / (1024 * 1024)).toFixed(1)} MB
              </span>
            )}
          </Field>
        </div>
        <button
          className="primary"
          type="submit"
          disabled={loading}
        >
          {loading ? (
            <>
              <span className="past-paper-spinner" aria-hidden="true" />
              Processing PDFs…
            </>
          ) : (
            "Upload PDFs"
          )}
        </button>
        {loading && (
          <p className="past-paper-admin-note" role="status">
            Reading the question paper and markscheme, then saving its
            questions. This may take a little while.
          </p>
        )}
        {error && (
          <p className="past-paper-error" role="alert">
            {error}
          </p>
        )}
        {message && (
          <p className="past-paper-success" role="status">
            {message}
          </p>
        )}
      </form>
    </>
  );

  return (
    <>
      {!collapsible ? (
        <section className="card past-paper-solver past-paper-admin-upload">
          {formContent}
        </section>
      ) : (
        <details className="card past-paper-solver past-paper-admin-upload">
          <summary>Admin upload · Complete past-paper PDF</summary>
          {formContent}
        </details>
      )}
      <dialog
        ref={pdfAlertDialog}
        className="past-paper-pdf-alert"
        role="alertdialog"
        aria-labelledby="admin-pdf-alert-title"
        aria-describedby="admin-pdf-alert-message"
        onClose={() => setPdfAlertOpen(false)}
      >
        <h2 id="admin-pdf-alert-title">{pdfAlertTitle}</h2>
        <p id="admin-pdf-alert-message">{pdfAlertMessage}</p>
        <button
          className="primary"
          type="button"
          autoFocus
          onClick={() => setPdfAlertOpen(false)}
        >
          OK
        </button>
      </dialog>
    </>
  );
}
