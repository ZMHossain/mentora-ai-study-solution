import { useState } from "react";
import { noteTopics, subjects, topicNames } from "../data/appData";
import { Field, PageHeader } from "./shared";
export default function Notes({ subject, setSubject }) {
  const [topic, setTopic] = useState(topicNames[0]);
  const note = noteTopics[topic] || noteTopics["Forces & motion"];
  return <><PageHeader badge="REVISION NOTES" title="AI Revision Notes" subtitle="Generate clean notes, formulas, definitions and examples."/><div className="two-col"><div className="card"><Field label="SUBJECT"><select value={subject} onChange={(e) => setSubject(e.target.value)}>{subjects.map((item) => <option key={item}>{item}</option>)}</select></Field><Field label="TOPIC"><select value={topic} onChange={(e) => setTopic(e.target.value)}>{topicNames.slice(0, 3).map((item) => <option key={item}>{item}</option>)}</select></Field><div className="button-grid"><button className="primary">Generate short notes</button><button className="secondary">Formula sheet</button><button className="secondary">Flashcards</button><button className="secondary">Export PDF</button></div></div><div className="card note-preview"><span className="badge">PREVIEW</span><h2>{note.heading}</h2><p>{note.body}</p><div className="formula-box">{note.formula}</div><p>{note.warning}</p></div></div></>;
}
