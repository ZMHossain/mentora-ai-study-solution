import { useEffect, useState } from "react";
import { apiRequest } from "./api";
import "./DailyRoutine.css";

export default function DailyRoutine() {
  const [tasks, setTasks] = useState([]);
  const [newTask, setNewTask] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    apiRequest("/routine")
      .then((items) => active && setTasks(items))
      .catch((requestError) => active && setError(requestError.message));
    return () => { active = false; };
  }, []);

  async function addTask() {
    const title = newTask.trim();
    if (!title) return;
    try {
      const task = await apiRequest("/routine", {
        method: "POST",
        body: JSON.stringify({ title }),
      });
      setTasks((items) => [...items, task]);
      setNewTask("");
      setError("");
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function toggleComplete(task) {
    try {
      const updated = await apiRequest(`/routine/${task._id}`, {
        method: "PUT",
        body: JSON.stringify({ completed: !task.completed }),
      });
      setTasks((items) => items.map((item) => item._id === updated._id ? updated : item));
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  return (
    <div className="daily-routine">
      <header className="daily-routine-header">
        <span className="eyebrow">YOUR DAY, IN FOCUS</span>
        <h1>Daily Routine Planner</h1>
        <p>Make a little progress on the things that matter today.</p>
      </header>
      <form
        className="daily-routine-form"
        onSubmit={(event) => {
          event.preventDefault();
          addTask();
        }}
      >
        <input
          type="text"
          placeholder="Add a task..."
          aria-label="New routine task"
          value={newTask}
          onChange={(event) => setNewTask(event.target.value)}
        />
        <button type="submit">Add task</button>
      </form>
      {error && <p role="alert">{error}</p>}
      <ul>
        {!tasks.length && !error && (
          <li className="daily-routine-empty">
            Your list is clear. Add a task to get started.
          </li>
        )}
        {tasks.map((task) => (
          <li key={task._id} className={task.completed ? "completed" : ""}>
            <button
              type="button"
              className="routine-check"
              onClick={() => toggleComplete(task)}
              aria-label={`${task.completed ? "Mark incomplete" : "Complete"}: ${task.title}`}
              aria-pressed={task.completed}
            >
              {task.completed ? "✓" : " "}
            </button>
            <span>{task.title}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
