import StudentPanel from "../Components/StudentPanel";
import useStudentData from "../utils/useStudentData";
import { PageHeader } from "./shared";

const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;

export default function Achievements({ signedIn, onLogin }) {
  const state = useStudentData(
    `/student/achievements?timeZone=${encodeURIComponent(timeZone)}`,
    signedIn,
  );
  return (
    <>
      <PageHeader
        badge="MOTIVATION"
        title="Achievements"
        subtitle="Badges you earn from your own study in Mentora."
      />
      <StudentPanel signedIn={signedIn} onLogin={onLogin} what="achievements" state={state}>
        {(achievements) => (
          <div className="achievement-grid">
            {achievements.map(({ name, goal, count, target, unlocked }) => (
              <div className={`card badge-card${unlocked ? " unlocked" : ""}`} key={name}>
                <div className="badge-medal">
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    {unlocked ? (
                      <path d="m5 12.5 4.5 4.5L19 7.5" />
                    ) : (
                      <path d="M7 11V8a5 5 0 0 1 10 0v3M6 11h12v9H6z" />
                    )}
                  </svg>
                </div>
                <h2>{name}</h2>
                <p>{goal}</p>
                <p className="badge-count">{unlocked ? "Unlocked" : `${count} of ${target}`}</p>
              </div>
            ))}
          </div>
        )}
      </StudentPanel>
    </>
  );
}
