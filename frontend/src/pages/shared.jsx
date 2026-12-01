export function PageHeader({badge,title,subtitle}){return <div className="page-header"><span className="eyebrow">{badge}</span><h1>{title}</h1><p>{subtitle}</p></div>}
export function SectionTitle({title,subtitle}){return <div className="section-title"><h2>{title}</h2>{subtitle&&<p>{subtitle}</p>}</div>}
export function FeatureCard({title,text,action,onClick}){return <div className="card feature-card"><span className="spark">✦</span><h2>{title}</h2><p>{text}</p><button className="link-button" onClick={onClick}>{action}</button></div>}
export function Field({label,children,htmlFor}){return <div className="field"><label htmlFor={htmlFor}>{label}</label>{children}</div>}
export function ProgressBar({value}){return <div className="progress-track"><em style={{width:`${value}%`}} /></div>}
export function TopicRow({name,progress,status,onClick}){return <button className="topic-row" onClick={onClick}><span className="lesson-icon">◉</span><div><b>{name}</b><small>{status}</small><ProgressBar value={progress}/></div><strong>{progress}%</strong></button>}
export function Stat({value,label}){return <div className="card stat-card"><b>{value}</b><span>{label}</span></div>}
