import { topics } from "../data/appData";
import { PageHeader, ProgressBar } from "./shared";

export default function Topics({ navigate, subject }) {
  const subjectTopics = topics.filter((topic) => topic.subject === subject);
  return (
    <>
      <PageHeader
        badge="TOPIC LIBRARY"
        title="Topics"
        subtitle={`Choose a ${subject} topic and continue from your level.`}
      />
      <div className="topic-grid">
        {subjectTopics.map((topic) => (
          <div className="card topic-card" key={topic.id}>
            <div className="topic-icon">{topic.tag[0]}</div>
            <h2>{topic.name}</h2>
            <p>{topic.status}</p>
            <ProgressBar value={topic.progress} />
            <div className="topic-actions">
              <button
                className="secondary"
                onClick={() => navigate("Ask Tutor")}
              >
                Start learning
              </button>
              <button
                className="topic-notes-button"
                onClick={() => navigate("Notes")}
              >
                <span aria-hidden="true">✦</span>
                Necessary Notes
              </button>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
