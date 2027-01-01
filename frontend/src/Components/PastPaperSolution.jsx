import CambridgeQuestion from "./CambridgeQuestion";
import MathText from "./MathText";
import TutorIllustration from "./TutorIllustration";

export default function PastPaperSolution({ solution, onAskAboutStep }) {
  return (
    <>
      <CambridgeQuestion
        questionNumber={solution.questionLabel}
        questionText={solution.questionText}
        parts={solution.questionParts}
        className="past-paper-solved-question"
      />
      <div className="past-paper-final-answer">
        <div className="past-paper-answer-heading">
          <h3>Final Answer</h3>
          {solution.finalAnswerMark && (
            <span className="past-paper-mark-badge">
              {solution.finalAnswerMark}
            </span>
          )}
        </div>
        <MathText>{solution.finalAnswer}</MathText>
      </div>

      <TutorIllustration
        illustration={solution.illustration}
        className="past-paper-solution-illustration"
      />

      <section className="past-paper-steps">
        <h3>Step-by-Step Explanation</h3>
        <ol>
          {solution.steps.map((step, index) => (
            <li key={`${index}-${step.explanation}`}>
              <div className="past-paper-step-copy">
                {step.equation && (
                  <MathText className="past-paper-equation">
                    {step.equation}
                  </MathText>
                )}
                <MathText>{step.explanation}</MathText>
                <button
                  className="past-paper-step-question"
                  type="button"
                  onClick={() => onAskAboutStep(index)}
                >
                  Ask about this step
                </button>
              </div>
              {step.mark && (
                <span className="past-paper-mark-badge">{step.mark}</span>
              )}
            </li>
          ))}
        </ol>
      </section>

      {solution.examinerPitfall && (
        <aside className="past-paper-pitfall">
          <h3>Examiner Pitfall</h3>
          <MathText>{solution.examinerPitfall}</MathText>
        </aside>
      )}
    </>
  );
}
