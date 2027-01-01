import { StudentNotice } from "../Components/StudentPanel";
import { getTopicsForSubject } from "../data/appData";
import { describeActivity } from "../utils/describeActivity";
import { formatDate } from "../utils/formatDate";
import useStudentData from "../utils/useStudentData";
import { PageHeader } from "./shared";

export default function Topics({ navigate, subject, signedIn, onLogin }) {
  const state = useStudentData(
    `/student/progress?subject=${encodeURIComponent(subject)}`,
    signedIn,
  );
  const activity = new Map(state.data?.topics.map((topic) => [topic.topic, topic]));

  function describe(name) {
    if (!state.data) return "";
    const topic = activity.get(name);
    return topic
      ? `${describeActivity(topic)} · last on ${formatDate(topic.lastActivity)}`
      : "Not started yet";
  }

  return (
    <>
      <PageHeader
        badge="TOPIC LIBRARY"
        title="Topics"
        subtitle={`Every ${subject} topic, with your own work on each one.`}
      />
      <StudentNotice signedIn={signedIn} onLogin={onLogin} what="progress" state={state} />
      <div className="topic-grid">
        {getTopicsForSubject(subject).map((topic) => (
          <div className="card topic-card" key={topic.id}>
            <div className="topic-icon" aria-hidden="true">{topic.tag[0]}</div>
            <h2>{topic.name}</h2>
            <p>{describe(topic.name)}</p>
            <div className="topic-actions">
              <button
                className="secondary"
                onClick={() => navigate("Ask Tutor")}
              >
                {activity.has(topic.name) ? "Keep learning" : "Start learning"}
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
