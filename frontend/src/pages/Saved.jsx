import MathText from "../Components/MathText";
import RemoveButton from "../Components/RemoveButton";
import StudentPanel, { EmptyState } from "../Components/StudentPanel";
import { formatDate } from "../utils/formatDate";
import useStudentData from "../utils/useStudentData";
import { PageHeader } from "./shared";

export default function Saved({ navigate, signedIn, onLogin }) {
  const state = useStudentData("/student/saved-questions", signedIn);
  return (
    <>
      <PageHeader
        badge="SAVED QUESTIONS"
        title="Saved"
        subtitle="Return to difficult questions whenever you want."
      />
      <StudentPanel signedIn={signedIn} onLogin={onLogin} what="saved questions" state={state}>
        {(questions) =>
          questions.length ? (
            <div className="card-list">
              {questions.map((question) => (
                <article className="card student-card" key={question._id}>
                  <div className="student-card-meta">
                    <span className="student-topic">{question.topic}</span>
                    <span>{question.subject}</span>
                    <span>Saved {formatDate(question.createdAt)}</span>
                  </div>
                  <MathText className="student-question">{question.question}</MathText>
                  <div className="actions">
                    <button type="button" onClick={() => navigate("Ask Tutor")}>
                      Go to AI Tutor
                    </button>
                    <RemoveButton
                      path={`/student/saved-questions/${question._id}`}
                      label={`saved ${question.topic} question`}
                      onRemoved={() =>
                        state.setData((items) => items.filter(({ _id }) => _id !== question._id))
                      }
                    />
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <EmptyState
              title="No saved questions yet"
              text="Type a question in the AI Tutor and choose Save question. It will be listed here."
              action="Open AI Tutor"
              onAction={() => navigate("Ask Tutor")}
            />
          )
        }
      </StudentPanel>
    </>
  );
}
