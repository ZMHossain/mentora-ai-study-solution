import MathText from "./MathText";
import {
  getCambridgeQuestionNumber,
  parseCambridgeQuestion,
} from "./parseCambridgeQuestion";

function QuestionPart({ part, nested = false }) {
  return (
    <div
      className={`cambridge-question-part${nested ? " cambridge-question-subpart" : ""}`}
    >
      <div className="cambridge-question-part-row">
        {part.label && (
          <strong className="cambridge-question-part-label">
            ({part.label})
          </strong>
        )}
        {part.text && (
          <MathText className="cambridge-question-part-text">
            {part.text}
          </MathText>
        )}
        {part.marks !== undefined && (
          <span className="cambridge-question-mark">[{part.marks}]</span>
        )}
      </div>
      {part.subparts?.length > 0 && (
        <div className="cambridge-question-subparts">
          {part.subparts.map((subpart, subpartIndex) => (
            <QuestionPart
              key={`${part.label || "part"}-${subpart.label || "subpart"}-${subpartIndex}`}
              part={subpart}
              nested
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default function CambridgeQuestion({
  questionNumber,
  questionText,
  parts,
  className = "",
}) {
  const parsed = parseCambridgeQuestion(
    questionText,
    parts,
    questionNumber,
  );
  const number = getCambridgeQuestionNumber(questionNumber);

  return (
    <section
      className={`cambridge-question ${className}`.trim()}
      aria-label={number ? `Question ${number}` : "Exam question"}
    >
      <div className="cambridge-question-main">
        {number && (
          <h2 className="cambridge-question-number">{number}</h2>
        )}
        {parsed.stem && (
          <MathText className="cambridge-question-stem">
            {parsed.stem}
          </MathText>
        )}
      </div>
      {parsed.parts.length > 0 && (
        <div className="cambridge-question-parts">
          {parsed.parts.map((part, index) => (
            <QuestionPart
              key={`${part.label || "part"}-${index}`}
              part={part}
              index={index}
            />
          ))}
        </div>
      )}
    </section>
  );
}
