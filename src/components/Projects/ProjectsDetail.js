import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { projects } from "../../data/projectData";
import WaveText from "../WaveText";
import PortfolioClock from "../PortfolioClock";
import { works } from "./Projects";
import { preloadProject, routeMotion } from "../routeMotion";
import "../DarkPages.css";
import "./ProjectsDetail.css";

function Reveal({ children, className = "" }) {
  const element = useRef(null);
  useEffect(() => {
    const node = element.current;
    if (!node || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        node.classList.add("is-revealed");
        observer.disconnect();
      }
    }, { threshold: 0, rootMargin: "0px 0px -5% 0px" });
    node.classList.add("will-reveal");
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return <div ref={element} className={`case-reveal ${className}`}>{children}</div>;
}

function Media({ block, title, hero }) {
  const video = useRef(null);
  const manuallyMuted = useRef(false);
  const manuallyPaused = useRef(false);
  const [muted, setMuted] = useState(true);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    const media = video.current;
    if (!media || block?.type !== "video") return;
    let visible = false;
    let audioVisible = false;
    let disposed = false;
    const syncAudio = async () => {
      const audible = Boolean(block.interactive) && audioVisible && !document.hidden && !manuallyMuted.current && !routeMotion.active;
      media.muted = !audible;
      setMuted(!audible);
      if (!visible || document.hidden) { media.pause(); return; }
      if (!manuallyPaused.current) {
        try { await media.play(); } catch {
          if (!disposed && visible && !manuallyPaused.current && !document.hidden) { media.muted = true; setMuted(true); media.play().catch(() => {}); }
        }
      }
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && entry.intersectionRatio > 0;
      audioVisible = visible && entry.intersectionRatio >= .5;
      syncAudio();
    }, { threshold: [0, .5, 1] });
    observer.observe(media);
    document.addEventListener("visibilitychange", syncAudio);
    document.addEventListener("pointerdown", syncAudio);
    document.addEventListener("keydown", syncAudio);
    window.addEventListener("portfolio-transition-start", syncAudio);
    window.addEventListener("portfolio-page-ready", syncAudio);
    return () => {
      disposed = true;
      observer.disconnect();
      media.muted = true;
      document.removeEventListener("visibilitychange", syncAudio);
      document.removeEventListener("pointerdown", syncAudio);
      document.removeEventListener("keydown", syncAudio);
      window.removeEventListener("portfolio-transition-start", syncAudio);
      window.removeEventListener("portfolio-page-ready", syncAudio);
    };
  }, [block?.interactive, block?.src, block?.type]);
  if (!block?.src) return null;
  const toggleVideo = async () => {
    if (!video.current) return;
    if (video.current.paused) {
      manuallyPaused.current = false;
      try { await video.current.play(); } catch { setPlaying(false); }
    } else { manuallyPaused.current = true; video.current.pause(); }
  };
  return <div className={`case-media${hero ? " case-hero" : ""}`}>
    {block.type === "video" ? <video ref={video} src={block.src} autoPlay muted={muted} loop playsInline controls={false} disablePictureInPicture disableRemotePlayback tabIndex={-1} onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onVolumeChange={() => setMuted(video.current?.muted ?? true)} onTimeUpdate={() => { const media = video.current; setProgress(media?.duration ? media.currentTime / media.duration : 0); }} onContextMenu={event => event.preventDefault()} aria-label={title} /> : <img src={block.src} alt={title} loading={hero ? "eager" : "lazy"} />}
    {block.type === "video" && block.interactive && <div className="case-video-controls">
      <button type="button" onClick={() => { if (video.current) { video.current.muted = !video.current.muted; manuallyMuted.current = video.current.muted; setMuted(video.current.muted); } }} aria-label={muted ? "Unmute video" : "Mute video"} aria-pressed={!muted}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4Z" />{muted ? <path d="m16 9 6 6m0-6-6 6" /> : <><path d="M15 8a6 6 0 0 1 0 8" /><path d="M18 5a10 10 0 0 1 0 14" /></>}</svg>
      </button>
      <button type="button" onClick={toggleVideo} aria-label={playing ? "Pause video" : "Play video"} aria-pressed={playing}>
        <svg className="case-video-progress" viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="19" opacity=".25" /><circle cx="22" cy="22" r="19" pathLength="100" strokeDasharray="100" strokeDashoffset={100 - progress * 100} /></svg>
        <svg viewBox="0 0 24 24" aria-hidden="true">{playing ? <path d="M8 5v14M16 5v14" /> : <path d="m7 4 14 8-14 8Z" />}</svg>
      </button>
    </div>}
  </div>;
}
function Narrative({ title, text, items }) {
  if (!text && !items?.length) return null;
  return <section className="case-narrative"><h2>{title}</h2><div>{text && <RichParagraphs text={text} />}{items?.length > 0 && <ul>{items.map(item => <li key={item}><span className="home-slash">/ </span>{item}</li>)}</ul>}</div></section>;
}

function RichParagraphs({ text }) {
  return text.split(/\n\s*\n/).map((paragraph, index) => <p key={index}>{paragraph.split(/(\*\*.*?\*\*|\[[^\]]+\]\(https?:\/\/[^\s)]+\))/g).map((part, partIndex) => {
    if (part.startsWith("**") && part.endsWith("**")) return <strong key={partIndex}>{part.slice(2, -2)}</strong>;
    const link = part.match(/^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)$/);
    if (link) return <a key={partIndex} className="case-source-link wave-trigger" href={link[2]} target="_blank" rel="noopener noreferrer"><WaveText>{link[1]}</WaveText></a>;
    return part;
  })}</p>);
}

function ProjectSummary({ text }) {
  return <div className="case-summary"><RichParagraphs text={text} /></div>;
}

function ProjectGallery({ blocks, title, offset = 0 }) {
  const rows = [];
  for (let index = 0; index < blocks.length;) {
    const start = index;
    const count = blocks[index].layout === "pair" && blocks[index + 1]?.layout !== "full" ? 2 : blocks[index].layout === "full" || blocks[index + 1]?.layout === "full" || (index + offset) % 3 === 0 ? 1 : 2;
    const row = blocks.slice(index, index + count);
    rows.push(<Reveal className={`case-gallery-row${row.length === 2 ? " is-pair" : " is-full"}${rows.length % 2 ? " is-offset" : ""}${row.length === 1 && row[0].fullBleed ? " is-full-bleed" : ""}`} key={start}>{row.map((block, offset) => <div className="case-gallery-piece" key={start + offset}><Media block={block} title={block.alt || `${title} — project detail ${start + offset + 1}`} />{block.caption && <p className="case-caption">{block.caption}</p>}</div>)}</Reveal>);
    index += row.length;
  }
  return <section className="case-gallery" aria-label={`${title} — project gallery`}>{rows}</section>;
}

const availableProjects = works.filter(work => projects[work.id] && !projects[work.id].comingSoon);
const projectNumber = id => String(works.findIndex(work => work.id === id) + 1).padStart(2, "0");

function FittedTitle({ title, as: Tag = "h1", className = "" }) {
  const container = useRef(null);
  const measure = useRef(null);
  const letters = useRef(null);
  useLayoutEffect(() => {
    const node = container.current;
    let width = -1, height = -1, disposed = false;
    const fit = (force = false) => {
      if (disposed || !node || !measure.current || !letters.current) return;
      if (!force && width === node.clientWidth && height === window.innerHeight) return;
      width = node.clientWidth; height = window.innerHeight;
      const natural = measure.current.getBoundingClientRect().width;
      if (natural) letters.current.style.fontSize = `${Math.min(width / natural * 100, height * .33)}px`;
    };
    fit(true);
    const resize = () => fit();
    const observer = new ResizeObserver(resize); observer.observe(node);
    window.addEventListener("resize", resize);
    document.fonts?.ready.then(() => fit(true));
    return () => { disposed = true; observer.disconnect(); window.removeEventListener("resize", resize); };
  }, [title]);
  return <Tag ref={container} className={`case-fitted-title ${className}`} aria-label={title.toUpperCase()}>
    <span className="case-title-measure" ref={measure} aria-hidden="true">{Array.from(title.toUpperCase()).map((letter, index) => <span key={index}>{letter === " " ? "\u00a0" : letter}</span>)}</span>
    <span className="case-title-letters" ref={letters} aria-hidden="true">{Array.from(title.toUpperCase()).map((letter, index) => <span key={index}>{letter === " " ? "\u00a0" : letter}</span>)}</span>
  </Tag>;
}

function SideNavigation({ previous, next }) {
  return <nav className="case-side-navigation" aria-label="Project navigation">{[
    { project: previous, direction: "previous", label: "Previous project" },
    { project: next, direction: "next", label: "Next project" },
  ].map(({ project, direction, label }) => <Link key={direction} className={`case-side-link is-${direction}`} to={`/projects/${project.id}`} aria-label={`${label}: ${project.title}`} onPointerEnter={() => preloadProject(project.id)} onFocus={() => preloadProject(project.id)}>
    <span className="case-side-direction">{direction === "previous" ? "←" : "→"}</span><span className="case-side-name"><b>{projectNumber(project.id)}</b> {project.title.toUpperCase()}</span>
  </Link>)}</nav>;
}

function NextProject({ project }) {
  const data = projects[project.id];
  const image = data.contentBlocks?.find(block => block.type !== "video") || (data.hero?.type === "image" ? data.hero : null);
  return <section className="case-next-section" aria-label="Continue exploring">
    <Link className="case-next-project" to={`/projects/${project.id}`} onPointerEnter={() => preloadProject(project.id)} onFocus={() => preloadProject(project.id)}>
      <div className="case-next-meta"><span>NEXT PROJECT</span><span>{projectNumber(project.id)} <span className="home-slash">/</span> {project.categories.join(", ")}</span></div>
      {image && <div className="case-next-visual"><img src={image.src} alt={`${project.title} — preview`} loading="lazy" /></div>}
      <FittedTitle title={project.title} as="h2" />
    </Link>
  </section>;
}
export default function ProjectsDetail() {
  const { id } = useParams();
  const project = projects[id];
  if (project?.comingSoon) return <Navigate to="/" replace />;
  if (!project) return <main className="case-page dark-page"><h1>Project not found</h1></main>;
  const blocks = project.contentBlocks || [];
  const index = availableProjects.findIndex(work => work.id === id);
  const previous = availableProjects[(index - 1 + availableProjects.length) % availableProjects.length];
  const next = availableProjects[(index + 1) % availableProjects.length];
  const overviewImage = blocks[0]?.type !== "video" ? blocks[0] : null;
  const galleryBlocks = blocks.filter(block => block !== overviewImage);
  return <main className="case-page case-editorial dark-page" key={id}>
    <Link to="/" className="case-all-works wave-trigger"><span aria-hidden="true">←</span> <WaveText>ALL WORKS</WaveText></Link>
    <SideNavigation previous={previous} next={next} />
    <header className="case-editorial-opening">
      <div className="case-opening-info"><span className="case-project-number" aria-label={`Project ${projectNumber(id)}`}>{projectNumber(id)}</span><p className="case-concept">{project.contextTitle}</p>
        <dl className="case-opening-facts">{project.client && <div><dt>{project.client === "Personal project" ? "PROJECT" : "CLIENT"}</dt><dd>{project.client}</dd></div>}<div><dt>SERVICES</dt><dd>{project.services?.join(" / ") || project.service}</dd></div>{project.year && <div><dt>YEAR</dt><dd>{project.year}</dd></div>}</dl>
      </div>
      <div className="case-opening-visual"><Media block={project.hero} title={project.hero?.alt || `${project.title} — overview`} hero /></div>
      <FittedTitle title={project.title} />
    </header>
    <article className="case-content" aria-label={`${project.title} case study`}>
      <Reveal><section className={`case-overview${overviewImage ? " has-image" : ""}`} aria-label="Project overview">
        {overviewImage && <Media block={overviewImage} title={overviewImage.alt || `${project.title} — project overview`} />}
        <div className="case-overview-copy"><h2>Overview</h2><ProjectSummary text={project.description || project.subtitle} />{project.link && <a className="case-original-link" href={project.link} target="_blank" rel="noopener noreferrer">VIEW FULL CASE <span aria-hidden="true">↗</span></a>}{project.team?.length > 0 && <section className="case-team"><h3>TEAM</h3>{project.team.map(member => <p key={member.name}>{member.role} <span className="home-slash">/ </span>{member.name}</p>)}</section>}</div>
      </section></Reveal>
      {project.problem && <Reveal><Narrative title={project.contextHeading || "Context & challenge"} text={project.problem} /></Reveal>}
      <ProjectGallery blocks={galleryBlocks} title={project.title} offset={overviewImage ? 1 : 0} />
      <Reveal><NextProject project={next} /></Reveal>
    </article>
    <footer className="case-editorial-footer"><Link to="/">← ALL WORKS</Link><PortfolioClock className="case-editorial-clock" /></footer>
  </main>;
}
