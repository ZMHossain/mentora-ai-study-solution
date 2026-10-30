import { savedQuestions } from "../data/appData";
import { PageHeader } from "./shared";
export default function Saved({ navigate }) { return <><PageHeader badge="SAVED QUESTIONS" title="Saved" subtitle="Return to difficult questions whenever you want."/><div className="card-list">{savedQuestions.map((question) => <div className="card saved-card" key={question.title}><div><span className="badge">{question.topic}</span><h2>{question.title}</h2><p>{question.date}</p></div><button className="secondary" onClick={() => navigate("Past Paper Solver")}>Open</button></div>)}</div></>; }
