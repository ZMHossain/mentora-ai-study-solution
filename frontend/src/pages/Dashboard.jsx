import { StudentNotice } from "../Components/StudentPanel";
import { getSidebarPageLabel } from "../Components/sidebarNavigation";
import { dashboardCards, getTopicsForSubject, quickActions } from "../data/appData";
import { describeActivity } from "../utils/describeActivity";
import useStudentData from "../utils/useStudentData";
import { FeatureCard, SectionTitle, TopicRow } from "./shared";

export default function Dashboard({ greeting, subject, navigate, isBangla, signedIn, onLogin }) {
  const state = useStudentData(
    `/student/progress?subject=${encodeURIComponent(subject)}`,
    signedIn,
  );
  const syllabus = getTopicsForSubject(subject);
  const worked = state.data?.topics ?? [];
  const started = new Set(worked.map(({ topic }) => topic));
  const notStarted = syllabus.filter(({ name }) => !started.has(name));
  // The latest topics come first, then the next ones in the syllabus.
  const rows = [
    ...worked.map((topic) => ({ name: topic.topic, status: describeActivity(topic) })),
    ...notStarted.map(({ name }) => ({ name, status: state.data ? "Not started yet" : "" })),
  ].slice(0, 3);

  return (
    <>
      <div className="hero dashboard-hero">
        <div><span className="eyebrow">AI GUIDED LEARNING</span><h1>{greeting}</h1><p>Build your confidence one question at a time.</p></div>
        {state.data && (
          <div className="hero-stat">
            <b>{syllabus.length - notStarted.length}/{syllabus.length}</b>
            <span>{isBangla ? "টপিক শুরু হয়েছে" : "Topics started"}</span>
          </div>
        )}
      </div>
      <div className="dashboard-grid">
        {dashboardCards.map((card) => (
          <FeatureCard
            key={card.target}
            {...card}
            title={getSidebarPageLabel(card.target)}
            text={card.text.replace("{subject}", subject)}
            onClick={() => navigate(card.target)}
          />
        ))}
      </div>
      <div className="dashboard-grid lower">
        <div className="card">
          <SectionTitle title={getSidebarPageLabel("Topics")} subtitle={subject} />
          <StudentNotice signedIn={signedIn} onLogin={onLogin} what="progress" state={state} />
          {rows.map((row) => (
            <TopicRow key={row.name} {...row} onClick={() => navigate("Topics")} />
          ))}
        </div>
        <div className="card quick-card">
          <SectionTitle title="Quick actions" />
          {quickActions.map((action) => (
            <button
              key={action.target}
              type="button"
              onClick={() => navigate(action.target)}
            >
              {action.label}
            </button>
          ))}
        </div>
      </div>
    </>
  );
}
