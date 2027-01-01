import { useState } from "react";
import { apiRequest } from "../api";
import RemoveButton from "../Components/RemoveButton";
import Spinner from "../Components/Spinner";
import StudentPanel from "../Components/StudentPanel";
import { formatDate } from "../utils/formatDate";
import useStudentData from "../utils/useStudentData";
import { getWeek, toDay } from "../utils/week";
import { PageHeader, SectionTitle } from "./shared";
import "./StudyPlan.css";

const weekTitles = { "-1": "Last week", 0: "This week", 1: "Next week" };

function TaskRow({ task, onChanged, onRemoved }) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function toggle() {
    setSaving(true);
    setError("");
    try {
      onChanged(
        await apiRequest(`/student/study-tasks/${task._id}`, {
          method: "PUT",
          body: JSON.stringify({ isCompleted: !task.isCompleted }),
        }),
      );
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <li>
      <label className="check-row">
        <input type="checkbox" checked={task.isCompleted} disabled={saving} onChange={toggle} />
        {saving && <Spinner />}
        <span>{task.taskName}</span>
      </label>
      <div className="actions">
        <RemoveButton
          path={`/student/study-tasks/${task._id}`}
          label={task.taskName}
          onRemoved={onRemoved}
        />
      </div>
      {error && <p className="student-error" role="alert">{error}</p>}
    </li>
  );
}

function TaskForm({ day, onAdded }) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const taskName = new FormData(form).get("taskName").trim();
    if (!taskName) return;
    setSaving(true);
    setError("");
    try {
      onAdded(
        await apiRequest("/student/study-tasks", {
          method: "POST",
          body: JSON.stringify({ day, taskName }),
        }),
      );
      form.reset();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="study-form" onSubmit={submit}>
      <input
        name="taskName"
        aria-label="New task"
        placeholder="e.g. Solve 3 electricity questions"
        maxLength="200"
        required
      />
      <button className="primary" type="submit" disabled={saving}>
        {saving && <Spinner />}
        {saving ? "Adding…" : "Add task"}
      </button>
      {error && <p className="student-error" role="alert">{error}</p>}
    </form>
  );
}

export default function StudyPlan({ signedIn, onLogin }) {
  const [offset, setOffset] = useState(0);
  const [selected, setSelected] = useState(() => toDay(new Date()));
  const today = toDay(new Date());
  const week = getWeek(new Date(), offset);
  const days = week.map(toDay);
  const state = useStudentData(
    `/student/study-tasks?from=${days[0]}&to=${days[6]}`,
    signedIn,
  );

  function showWeek(nextOffset) {
    setOffset(nextOffset);
    setSelected(nextOffset === 0 ? today : toDay(getWeek(new Date(), nextOffset)[0]));
  }

  return (
    <>
      <PageHeader
        badge="YOUR PLANNER"
        title="Study Plan"
        subtitle="Plan each day of your week, then tick off what you finish."
      />
      <StudentPanel signedIn={signedIn} onLogin={onLogin} what="study plan" state={state}>
        {(tasks) => {
          const dayTasks = tasks.filter(({ day }) => day === selected);
          const done = dayTasks.filter(({ isCompleted }) => isCompleted).length;
          return (
            <>
              <div className="card study-week">
                <div className="study-week-nav">
                  <h2>{weekTitles[offset] ?? `Week of ${formatDate(week[0])}`}</h2>
                  <div>
                    <button className="secondary" type="button" onClick={() => showWeek(offset - 1)}>
                      Previous
                    </button>
                    <button className="secondary" type="button" onClick={() => showWeek(offset + 1)}>
                      Next
                    </button>
                  </div>
                </div>
                <div className="week-grid">
                  {week.map((date, index) => {
                    const count = tasks.filter(({ day }) => day === days[index]).length;
                    return (
                      <button
                        className={`day${days[index] === selected ? " active" : ""}`}
                        type="button"
                        key={days[index]}
                        aria-pressed={days[index] === selected}
                        onClick={() => setSelected(days[index])}
                      >
                        <b>{date.toLocaleDateString("en-GB", { weekday: "short", day: "numeric" })}</b>
                        <span>{count} {count === 1 ? "task" : "tasks"}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="card">
                <SectionTitle
                  title={selected === today ? "Today's tasks" : `Tasks for ${formatDate(`${selected}T00:00`)}`}
                  subtitle={dayTasks.length ? `${done} of ${dayTasks.length} done` : ""}
                />
                <TaskForm
                  key={selected}
                  day={selected}
                  onAdded={(task) => state.setData((items) => [...items, task])}
                />
                {!dayTasks.length && <p className="study-empty">Nothing planned for this day yet.</p>}
                <ul className="study-tasks">
                  {dayTasks.map((task) => (
                    <TaskRow
                      key={task._id}
                      task={task}
                      onChanged={(changed) =>
                        state.setData((items) =>
                          items.map((item) => (item._id === changed._id ? changed : item)),
                        )
                      }
                      onRemoved={() =>
                        state.setData((items) => items.filter(({ _id }) => _id !== task._id))
                      }
                    />
                  ))}
                </ul>
              </div>
            </>
          );
        }}
      </StudentPanel>
    </>
  );
}
