import { useState } from "react";
import { studyTasks, weekDays } from "../data/appData";
import { PageHeader, SectionTitle } from "./shared";

export default function StudyPlan() {
  const [tasks, setTasks] = useState(studyTasks);
  return <><PageHeader badge="SMART PLANNER" title="Study Plan" subtitle="A weekly plan that keeps you moving toward your target grade."/><div className="two-col"><div className="card"><SectionTitle title="Today's tasks" subtitle="Monday · 45 minutes"/>{tasks.map((task) => <label className="check-row" key={task.id}><input type="checkbox" checked={task.completed} onChange={() => setTasks((items) => items.map((item) => item.id === task.id ? {...item, completed: !item.completed} : item))}/><span>{task.text}</span></label>)}<button className="primary">Generate AI study plan →</button></div><div className="card"><SectionTitle title="This week"/><div className="week-grid">{weekDays.map((day, index) => <div className={index === 0 ? "day active" : "day"} key={day}><b>{day}</b><span>{index + 2} tasks</span></div>)}</div></div></div></>;
}
