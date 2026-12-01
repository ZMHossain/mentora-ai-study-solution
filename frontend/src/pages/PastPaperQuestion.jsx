import CambridgeQuestion from "../Components/CambridgeQuestion";

export default function PastPaperQuestion({ question }) {
  return (
    <article
      className="card past-paper-question"
      aria-label={`Past-paper question ${question.questionNumber}`}
    >
      <div className="past-paper-question-heading">
        <div>
          <span className="eyebrow">PAST PAPER QUESTION</span>
          {question.isDemo && (
            <span className="past-paper-demo-badge">
              Original demo · not an official exam question
            </span>
          )}
        </div>
        {Number.isFinite(question.marks) && (
          <span className="past-paper-marks">
            {question.marks} {question.marks === 1 ? "mark" : "marks"}
          </span>
        )}
      </div>
      <CambridgeQuestion
        questionNumber={question.questionNumber}
        questionText={question.questionText}
        parts={question.parts}
        className="past-paper-question-content"
      />
    </article>
  );
}
