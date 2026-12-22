import React, { useState } from "react";
import { Link } from "react-router-dom";
import "./Projects.css";
import PortfolioClock from "../PortfolioClock";
import { projects } from "../../data/projectData";
import WaveText from "../WaveText";

export const categories = ["Branding", "UX/UI", "Motion", "Campaign", "Game Design"];
export const works = [
  { id: "moobi", ratio: 1.4, title: "Moobi", description: "More human urban mobility.", video: require("../../assets/moobi.mp4"), categories: projects.moobi.services },
  { id: "bradesco", ratio: .96, title: "Bradesco", description: "Accessible digital banking for everyone.", video: projects.bradesco.contentBlocks.find(block => block.type === "video").src, categories: projects.bradesco.services },
  { id: "caramelandia", ratio: .9, title: "Caramelândia", description: projects.caramelandia.subtitle, image: require("../../assets/login-caramelandia.png"), categories: projects.caramelandia.services },
  { id: "naia", ratio: 1.3, position: "50% 60%", title: projects.naia.title, description: projects.naia.subtitle, image: projects.naia.cover, categories: projects.naia.services },
];
export function WorkCard({ project, active, setActive }) {
  const comingSoon = Boolean(projects[project.id].comingSoon);
  const Tag = comingSoon ? "div" : Link;
  const attributes = comingSoon
    ? { tabIndex: 0, role: "group", "aria-disabled": true, "aria-label": `${project.title}: Coming soon.` }
    : { to: `/projects/${project.id}` };
  return <Tag {...attributes} className={`works-card${active === project.id ? " is-active" : ""}${comingSoon ? " is-coming-soon" : ""}`} style={{ "--card-ratio": project.ratio, "--card-position": project.position || "center", order: works.indexOf(project) }} onMouseEnter={() => setActive(project.id)} onMouseLeave={() => setActive(null)} onFocus={() => setActive(project.id)} onBlur={() => setActive(null)}>
    <div className="works-card-media">{project.video ? <video src={project.video} autoPlay muted loop playsInline aria-label={project.title} /> : <img src={project.image} alt={project.title} loading="lazy" />}{comingSoon && <span className="works-coming-soon">Coming soon.</span>}</div>
    <div className="works-caption"><span>{project.title}</span><span>{comingSoon ? "Coming soon." : project.description}</span></div>
  </Tag>;
}
export default function Projects() {
  const [filter, setFilter] = useState(null);
  const [active, setActive] = useState(null);
  const visible = works.filter(project => !filter || project.categories.includes(filter));
  return <main className="works-page">
    <aside className="works-sidebar"><nav aria-label="Filter projects">{categories.map(category => <button key={category} className={`wave-trigger${filter === category ? " is-selected" : ""}`} aria-pressed={filter === category} onClick={() => { setFilter(value => value === category ? null : category); setActive(null); }}><span className="home-slash">/ </span><WaveText>{category}</WaveText> <span className="works-count">({works.filter(project => project.categories.includes(category)).length})</span></button>)}</nav></aside><PortfolioClock className="works-clock" />
    <div className={`works-grid${active ? " has-active" : ""}${visible.length === 0 ? " is-empty" : ""}`} onMouseLeave={() => setActive(null)}>{visible.length > 0 ? [0, 1].map(column => <div className="works-column" key={column}>{visible.filter((_, index) => index % 2 === column).map(project => <WorkCard key={project.id} project={project} active={active} setActive={setActive} />)}</div>) : <p className="works-empty" role="status">No projects in this category yet.</p>}</div>
  </main>;
}
