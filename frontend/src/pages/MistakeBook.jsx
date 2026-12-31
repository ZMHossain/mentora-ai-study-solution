import { useState } from "react";
import MathText from "../Components/MathText";
import RemoveButton from "../Components/RemoveButton";
import StudentPanel, { EmptyState } from "../Components/StudentPanel";
import { formatDate } from "../utils/formatDate";
import useStudentData from "../utils/useStudentData";
import MistakeForm from "./MistakeForm";
import { PageHeader } from "./shared";

export default function MistakeBook({ navigate, subject, signedIn, onLogin }) {
  const state = useStudentData("/student/mistakes", signedIn);
  const [adding, setAdding] = useState(false);

  function added(mistake) {
    state.setData((items) => [mistake, ...items]);
    setAdding(false);
  }

  return (
    <>
      <PageHeader
        badge="RETRY SMARTER"
        title="Mistake Book"
        subtitle="Write down what went wrong, then come back and retry it."
      />
      <StudentPanel signedIn={signedIn} onLogin={onLogin} what="mistakes" state={state}>
        {(mistakes) => (
          <>
            {adding && (
              <MistakeForm
                initialSubject={subject}
                onAdded={added}
                onCancel={() => setAdding(false)}
              />
            )}
            {!adding && mistakes.length > 0 && (
              <div className="student-toolbar">
                <button className="primary compact" type="button" onClick={() => setAdding(true)}>
                  Add a mistake
                </button>
              </div>
            )}
            {!adding && !mistakes.length && (
              <EmptyState
                title="No mistakes recorded yet"
                text="When you get a question wrong, add it here with the correct answer so you can retry it later."
                action="Add a mistake"
                onAction={() => setAdding(true)}
              />
            )}
            <div className="card-list">
              {mistakes.map((mistake) => (
                <article className="card student-card" key={mistake._id}>
                  <div className="student-card-meta">
                    <span className="student-topic">{mistake.topic}</span>
                    <span>{mistake.subject}</span>
                    <span>Added {formatDate(mistake.createdAt)}</span>
                  </div>
                  <MathText className="student-question">{mistake.questionText}</MathText>
                  {(mistake.studentAnswer || mistake.correctMarkScheme) && (
                    <dl className="student-answers">
                      {mistake.studentAnswer && (
                        <div>
                          <dt>Your answer</dt>
                          <dd><MathText>{mistake.studentAnswer}</MathText></dd>
                        </div>
                      )}
                      {mistake.correctMarkScheme && (
                        <div>
                          <dt>Correct answer</dt>
                          <dd><MathText>{mistake.correctMarkScheme}</MathText></dd>
                        </div>
                      )}
                    </dl>
                  )}
                  <div className="actions">
                    <button type="button" onClick={() => navigate("Ask Tutor")}>
                      Go to AI Tutor
                    </button>
                    <RemoveButton
                      path={`/student/mistakes/${mistake._id}`}
                      label={`${mistake.topic} mistake`}
                      onRemoved={() =>
                        state.setData((items) => items.filter(({ _id }) => _id !== mistake._id))
                      }
                    />
                  </div>
                </article>
              ))}
            </div>
          </>
        )}
      </StudentPanel>
    </>
  );
}
