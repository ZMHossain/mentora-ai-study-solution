import { dashboardCards, quickActions, topics } from "../data/appData";
import { getSidebarPageLabel } from "../Components/sidebarNavigation";
import { FeatureCard, SectionTitle, TopicRow } from "./shared";

export default function Dashboard({ greeting, subject, navigate, isBangla }) {
  const subjectTopics = topics.filter((topic) => topic.subject === subject);
  const currentTopics = subjectTopics.length ? subjectTopics : topics;
  return (
    <>
      <div className="hero dashboard-hero">
        <div><span className="eyebrow">AI GUIDED LEARNING</span><h1>{greeting}</h1><p>Build your confidence one question at a time.</p></div>
        <div className="hero-stat"><b>{Math.round(currentTopics.reduce((sum, topic) => sum + topic.progress, 0) / currentTopics.length)}%</b><span>{isBangla ? "সামগ্রিক অগ্রগতি" : "Overall progress"}</span></div>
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
          {currentTopics.slice(0, 3).map((topic) => (
            <TopicRow
              key={topic.id}
              {...topic}
              onClick={() => navigate("Topics")}
            />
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
