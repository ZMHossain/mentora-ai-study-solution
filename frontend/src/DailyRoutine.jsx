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
      <h1>Daily Routine Planner</h1>
      <input
        type="text"
        placeholder="Add a task..."
        value={newTask}
        onChange={(event) => setNewTask(event.target.value)}
        onKeyDown={(event) => event.key === "Enter" && addTask()}
      />
      <button onClick={addTask}>Add Task</button>
      {error && <p role="alert">{error}</p>}
      <ul>
        {tasks.map((task) => (
          <li key={task._id} className={task.completed ? "completed" : ""}>
            <span role="button" tabIndex="0" onClick={() => toggleComplete(task)}>
              {task.completed ? "✓" : " "}
            </span>
            {task.title}
          </li>
        ))}
      </ul>
    </div>
  );
}
