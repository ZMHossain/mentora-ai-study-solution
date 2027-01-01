import { useState } from "react";
import { getTopicsForSubject, questionExamples, subjects, tutorModeDetails, tutorModes } from "../data/appData";
import { apiRequest } from "../api";
import { Field, PageHeader } from "./shared";
import TutorIllustration from "../Components/TutorIllustration";
import MathText from "../Components/MathText";
import Spinner from "../Components/Spinner";
import { readTutorAttachment } from "../utils/tutorAttachment";

export default function AskTutor({ subject, setSubject }) {
  const [mode, setMode] = useState("hint");
  const [input, setInput] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [fileError, setFileError] = useState("");
  const [selectedTopic, setSelectedTopic] = useState("");
  const [submitted, setSubmitted] = useState("");
  const [chatMessages, setChatMessages] = useState([]);
  const [followUp, setFollowUp] = useState("");
  const [followUpState, setFollowUpState] = useState("idle");
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [submitState, setSubmitState] = useState("idle");
  const [error, setError] = useState("");
  const availableTopics = getTopicsForSubject(subject);
  const topic = availableTopics.some((item) => item.name === selectedTopic)
    ? selectedTopic
    : availableTopics[0]?.name || "";
  const questionPlaceholder = questionExamples[topic]
    || `Ask a ${topic} question from ${subject} and include your working.`;
  const selectedMode = tutorModeDetails[mode];

  function handleFileChange(event) {
    const file = event.target.files?.[0];
    setFileError("");
    if (!file) return;
    if (!file.type.startsWith("image/") && file.type !== "application/pdf") {
      setFileError("Please choose an image or PDF file.");
      event.target.value = "";
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setFileError("Files must be smaller than 8 MB.");
      event.target.value = "";
      return;
    }
    setSelectedFile(file);
  }

  function clearFile(event) {
    event.preventDefault();
    setSelectedFile(null);
    setFileError("");
    const inputElement = event.currentTarget.closest(".upload")?.querySelector("input");
    if (inputElement) inputElement.value = "";
  }

  function saveQuestion() {
    const value = input.trim();
    if (!value) return;
    setError("");
    setSaving(true);
    apiRequest("/tutor/questions", {
      method: "POST",
      body: JSON.stringify({ subject, topic, question: value, mode }),
    }).then(() => {
      setSaved(true);
    }).catch((requestError) => {
      setError(requestError.message);
    }).finally(() => {
      setSaving(false);
    });
  }

  function submitQuestion(event) {
    event.preventDefault();
    const value = input.trim();
    if (!value) return;
    setError("");
    setSubmitState("submitting");
    readTutorAttachment(selectedFile).then((attachment) => apiRequest("/tutor/ask", {
      method: "POST",
      body: JSON.stringify({ subject, topic, question: value, mode, ...attachment }),
    })).then((result) => {
      setSubmitted(result.response);
      setChatMessages([{ role: "user", content: value }, { role: "assistant", content: result.response, illustration: result.illustration }]);
      setSubmitState("submitted");
    }).catch((requestError) => {
      setSubmitState("idle");
      setError(requestError.message);
    });
  }

  function submitFollowUp(event) {
    event.preventDefault();
    const value = followUp.trim();
    if (!value || !chatMessages.length) return;
    setFollowUpState("submitting");
    setError("");
    readTutorAttachment(selectedFile).then((attachment) => apiRequest("/tutor/ask", {
      method: "POST",
      body: JSON.stringify({ subject, topic, question: value, mode, messages: chatMessages, ...attachment }),
    })).then((result) => {
      setChatMessages((messages) => [...messages, { role: "user", content: value }, { role: "assistant", content: result.response, illustration: result.illustration }]);
      setSubmitted(result.response);
      setFollowUp("");
      setFollowUpState("submitted");
    }).catch((requestError) => {
      setError(requestError.message);
      setFollowUpState("idle");
    });
  }

  return (
    <>
      <PageHeader
        badge="AI TUTOR"
        title="Ask AI Tutor"
        subtitle="Ask any question, upload a photo or PDF, or paste your attempt."
      />
      <div className="two-col">
        <form className="card tutor-panel" onSubmit={submitQuestion}>
          <Field label="SUBJECT">
            <select
              value={subject}
              onChange={(event) => {
                setSubject(event.target.value);
                setSelectedTopic("");
              }}
            >
              {subjects.map((item) => <option key={item}>{item}</option>)}
            </select>
          </Field>
          <Field label="TOPIC">
            <select
              value={topic}
              onChange={(event) => setSelectedTopic(event.target.value)}
            >
              {availableTopics.map((item) => (
                <option key={item.id} value={item.name}>{item.name}</option>
              ))}
            </select>
          </Field>
          <div className="topic-context">
            <span>{subject}</span>
            <b>·</b>
            <span>{topic}</span>
          </div>
          <Field label="QUESTION OR ATTEMPT">
            <textarea
              value={input}
              onChange={(event) => {
                setInput(event.target.value);
                setSaved(false);
                setSaving(false);
                setSubmitState("idle");
                setError("");
              }}
              placeholder={questionPlaceholder}
              maxLength="2000"
            />
            <div className="tutor-input-meta">
              <span>Mentora will use the selected subject and topic</span>
              <span>{input.length}/2000</span>
            </div>
          </Field>
          <div className="tutor-actions">
            <button
              className={saved ? "save-button saved" : "save-button"}
              type="button"
              onClick={saveQuestion}
              disabled={!input.trim() || saving}
            >
              <span aria-hidden="true">
                {saving ? "…" : saved ? "✓" : "♡"}
              </span>
              {saving ? "Saving…" : saved ? "Saved to account" : "Save question"}
            </button>
            <button
              className="submit-button"
              type="submit"
              disabled={!input.trim() || submitState === "submitting"}
            >
              {submitState === "submitting"
                ? <Spinner />
                : <span aria-hidden="true">{selectedMode.icon}</span>}
              {submitState === "submitting"
                ? "Thinking and illustrating…"
                : `Get ${selectedMode.label}`}
            </button>
          </div>
          {error && <p className="tutor-error" role="alert">{error}</p>}
          {saved && (
            <p className="save-confirmation" role="status">
              Question saved to your account.
            </p>
          )}
          <label className="upload">
            <span aria-hidden="true">↥</span>
            {selectedFile ? selectedFile.name : "Upload question image / PDF"}
            <input
              type="file"
              accept="image/*,application/pdf,.pdf"
              onChange={handleFileChange}
            />
            {selectedFile && (
              <button
                className="file-clear"
                type="button"
                onClick={clearFile}
                aria-label="Remove selected file"
              >
                ×
              </button>
            )}
          </label>
          <p className="upload-hint">
            {selectedFile
              ? "Mentora will read this file with your question and follow-ups."
              : "Mentora reads images and PDFs up to 8 MB."}
          </p>
          {fileError && <p className="tutor-error" role="alert">{fileError}</p>}
          <div className="segmented">
            {Object.keys(tutorModes).map((item) => (
              <button
                type="button"
                key={item}
                className={mode === item ? "active" : ""}
                aria-pressed={mode === item}
                onClick={() => setMode(item)}
              >
                <span aria-hidden="true">{tutorModeDetails[item].icon}</span>
                {tutorModeDetails[item].label}
              </button>
            ))}
          </div>
          <div className="mode-description">
            <b>{selectedMode.label}</b>
            <span>{selectedMode.description}</span>
          </div>
        </form>

        <div className="card ai-response">
          <span className="bot-badge">✦ Mentora AI</span>
          <h2>
            {submitted
              ? `Mentora is helping with ${selectedMode.label.toLowerCase()}`
              : "Ready when you are"}
          </h2>
          {chatMessages.length ? (
            <div className="chat-thread">
              {chatMessages.map((message, index) => (
                <div
                  className={`chat-message ${message.role}`}
                  key={`${message.role}-${index}`}
                >
                  <span>{message.role === "user" ? "You" : "Mentora AI"}</span>
                  <MathText className="chat-message-content">
                    {message.content}
                  </MathText>
                  {message.role === "assistant" && (
                    <TutorIllustration illustration={message.illustration} />
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p>Submit a question on the left and then answer or ask a follow-up here.</p>
          )}
          {submitted && (
            <form className="follow-up-box" onSubmit={submitFollowUp}>
              <label htmlFor="follow-up">Your answer or follow-up</label>
              <textarea
                id="follow-up"
                value={followUp}
                onChange={(event) => {
                  setFollowUp(event.target.value);
                  setFollowUpState("idle");
                  setError("");
                }}
                placeholder="Try the next step, or ask Mentora to explain again…"
                maxLength="1200"
              />
              <div className="feedback-footer">
                <span>{followUp.length}/1200</span>
                <button
                  className="feedback-submit"
                  type="submit"
                  disabled={!followUp.trim() || followUpState === "submitting"}
                >
                  {followUpState === "submitting"
                    ? <><Spinner /> Checking…</>
                    : "Submit answer →"}
                </button>
              </div>
              {followUpState === "submitted" && (
                <p className="feedback-confirmation" role="status">
                  Mentora replied to your answer.
                </p>
              )}
            </form>
          )}
        </div>
      </div>
    </>
  );
}
