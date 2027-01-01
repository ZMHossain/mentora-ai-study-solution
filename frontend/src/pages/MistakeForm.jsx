import { useState } from "react";
import { apiRequest } from "../api";
import Spinner from "../Components/Spinner";
import { getTopicsForSubject, subjects } from "../data/appData";
import { Field } from "./shared";

export default function MistakeForm({ initialSubject, onAdded, onCancel }) {
  const [subject, setSubject] = useState(initialSubject);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function submit(event) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    setSaving(true);
    setError("");
    try {
      onAdded(
        await apiRequest("/student/mistakes", {
          method: "POST",
          body: JSON.stringify(values),
        }),
      );
    } catch (requestError) {
      setError(requestError.message);
      setSaving(false);
    }
  }

  return (
    <form className="card mistake-form" onSubmit={submit}>
      <h2>Add a mistake</h2>
      <div className="past-paper-pdf-fields">
        <Field label="SUBJECT" htmlFor="mistake-subject">
          <select
            id="mistake-subject"
            name="subject"
            value={subject}
            onChange={(event) => setSubject(event.target.value)}
          >
            {subjects.map((item) => <option key={item}>{item}</option>)}
          </select>
        </Field>
        <Field label="TOPIC" htmlFor="mistake-topic">
          <select id="mistake-topic" name="topic" key={subject}>
            {getTopicsForSubject(subject).map((item) => (
              <option key={item.id}>{item.name}</option>
            ))}
          </select>
        </Field>
      </div>
      <Field label="QUESTION" htmlFor="mistake-question">
        <textarea id="mistake-question" name="questionText" maxLength="2000" required />
      </Field>
      <Field label="YOUR ANSWER (OPTIONAL)" htmlFor="mistake-answer">
        <textarea id="mistake-answer" name="studentAnswer" maxLength="2000" />
      </Field>
      <Field label="CORRECT ANSWER OR MARK SCHEME (OPTIONAL)" htmlFor="mistake-correct">
        <textarea id="mistake-correct" name="correctMarkScheme" maxLength="2000" />
      </Field>
      {error && <p className="student-error" role="alert">{error}</p>}
      <div className="mistake-form-actions">
        <button className="primary compact" type="submit" disabled={saving}>
          {saving && <Spinner />}
          {saving ? "Saving…" : "Save mistake"}
        </button>
        <button className="secondary" type="button" onClick={onCancel} disabled={saving}>
          Cancel
        </button>
      </div>
    </form>
  );
}
