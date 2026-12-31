import StudentPanel, { EmptyState } from "../Components/StudentPanel";
import { getTopicsForSubject } from "../data/appData";
import { formatDate } from "../utils/formatDate";
import useStudentData from "../utils/useStudentData";
import { PageHeader, SectionTitle, Stat } from "./shared";

function describe({ asked, saved, mistakes }) {
  return [
    asked && `${asked} asked`,
    saved && `${saved} saved`,
    mistakes && `${mistakes} ${mistakes === 1 ? "mistake" : "mistakes"}`,
  ]
    .filter(Boolean)
    .join(" · ");
}

export default function Progress({ subject, navigate, signedIn, onLogin }) {
  const state = useStudentData(
    `/student/progress?subject=${encodeURIComponent(subject)}`,
    signedIn,
  );
  return (
    <>
      <PageHeader
        badge="ANALYTICS"
        title="Progress"
        subtitle={`Your own ${subject} activity in Mentora.`}
      />
      <StudentPanel signedIn={signedIn} onLogin={onLogin} what="progress" state={state}>
        {({ asked, saved, mistakes, topics }) => {
          if (!topics.length) {
            return (
              <EmptyState
                title={`No ${subject} activity yet`}
                text="Ask the AI Tutor a question or add a mistake, and your totals will build up here."
                action="Open AI Tutor"
                onAction={() => navigate("Ask Tutor")}
              />
            );
          }
          const started = new Set(topics.map(({ topic }) => topic));
          const notStarted = getTopicsForSubject(subject).filter(
            ({ name }) => !started.has(name),
          );
          return (
            <>
              <div className="stats-grid progress-stats">
                <Stat value={asked} label="Tutor questions asked" />
                <Stat value={topics.length} label="Topics worked on" />
                <Stat value={mistakes} label="Mistakes recorded" />
                <Stat value={saved} label="Questions saved" />
              </div>
              <div className="card">
                <SectionTitle title="Topics you have worked on" />
                <ul className="progress-topics">
                  {topics.map((topic) => (
                    <li key={topic.topic}>
                      <b>{topic.topic}</b>
                      <span>
                        {describe(topic)} · last on {formatDate(topic.lastActivity)}
                      </span>
                    </li>
                  ))}
                </ul>
                {notStarted.length > 0 && (
                  <p className="progress-note">
                    Not started yet: {notStarted.map(({ name }) => name).join("; ")}
                  </p>
                )}
              </div>
            </>
          );
        }}
      </StudentPanel>
    </>
  );
}
