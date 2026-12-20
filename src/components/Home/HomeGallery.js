import React, { useEffect, useRef, useState } from "react";
import { categories, works } from "../Projects/Projects";
import { Link } from "react-router-dom";
import { projects } from "../../data/projectData";
import WaveText from "../WaveText";
import "./HomeGallery.css";

const galleryWorks = [
  ...works.map(project => ({ ...project, cardKey: project.id })),
  { ...works.find(project => project.id === "moobi"), cardKey: "moobi-billboard", video: null, image: require("../../assets/moobi-billboard.png"), alternate: true },
  { ...works.find(project => project.id === "bradesco"), cardKey: "bradesco-poster", video: null, image: require("../../assets/posterbradesco.png"), alternate: true },
  { ...works.find(project => project.id === "caramelandia"), cardKey: "caramelandia-dashboard", video: require("../../assets/dashboard-caramelandia.mp4"), alternate: true },
];

function PreviewCard({ project, active, onActivate, onDeactivate }) {
  const video = useRef(null);
  useEffect(() => {
    const media = video.current;
    if (!media) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) media.play().catch(() => {});
      else media.pause();
    }, { threshold: 0 });
    observer.observe(media);
    return () => { observer.disconnect(); media.pause(); };
  }, []);
  const disabled = projects[project.id].comingSoon;
  const Tag = disabled ? "div" : Link;

  return <Tag {...(disabled ? { tabIndex: 0, role: "group", "aria-disabled": true } : { to: `/projects/${project.id}` })} data-preview={project.cardKey} className={`home-preview-card${active ? " is-expanded" : ""}`} aria-label={`${project.title}${project.alternate ? " — alternate preview" : ""}${disabled ? ": Coming soon." : ""}`} onMouseEnter={onActivate} onMouseLeave={onDeactivate} onFocus={onActivate} onBlur={onDeactivate}>
    <span className="home-card-cover">{project.video ? <video ref={video} src={project.video} autoPlay muted loop playsInline preload="auto" aria-label={project.title} /> : <img src={project.image} alt={project.title} draggable={false} />}</span>
    <span className="home-card-caption"><strong>{project.title}</strong><span>{disabled ? "Coming soon." : project.description}</span></span>
  </Tag>;
}

export default function HomeGallery() {
  const [filter, setFilter] = useState(null);
  const [active, setActive] = useState(null);
  const rail = useRef(null);
  const stopMotion = useRef(() => {});
  useEffect(() => {
    const node = rail.current;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame;
    let previous;
    let speed = 0;
    let direction = 1;
    let remainder = 0;
    let pauseUntil = performance.now() + 1200;
    const pause = () => { pauseUntil = performance.now() + 2200; };
    const moving = event => { if (event.buttons || event.pointerType === "touch") pause(); };
    const update = now => {
      const elapsed = previous === undefined ? 0 : Math.min(32, now - previous);
      previous = now;
      const paused = active || document.hidden || reduced.matches || now < pauseUntil || node.classList.contains("is-dragging") || node.querySelector(":focus-visible");
      speed += ((paused ? 0 : 32) - speed) * Math.min(1, elapsed / 180);
      if (speed > .05 && node.scrollWidth > node.clientWidth) {
        if (filter) {
          if (node.scrollLeft >= node.scrollWidth - node.clientWidth - 1) direction = -1;
          else if (node.scrollLeft <= 1) direction = 1;
        }
        remainder += direction * speed * elapsed / 1000;
        const step = Math.trunc(remainder);
        if (step) { node.scrollLeft += step; remainder -= step; }
      }
      frame = requestAnimationFrame(update);
    };
    node.addEventListener("wheel", pause, { passive: true });
    node.addEventListener("pointerdown", pause, { passive: true });
    node.addEventListener("pointermove", moving, { passive: true });
    node.addEventListener("pointerup", pause, { passive: true });
    frame = requestAnimationFrame(update);
    return () => {
      cancelAnimationFrame(frame);
      node.removeEventListener("wheel", pause);
      node.removeEventListener("pointerdown", pause);
      node.removeEventListener("pointermove", moving);
      node.removeEventListener("pointerup", pause);
    };
  }, [active, filter]);
  useEffect(() => {
    const node = rail.current;
    if (filter) {
      node.scrollLeft = 0;
      return;
    }
    let cycleWidth = 0;
    const measure = () => {
      const cards = node.querySelectorAll(".home-preview-card");
      const count = cards.length / 3;
      if (!count || !cards[count]) return;
      cycleWidth = cards[count].offsetLeft - cards[0].offsetLeft;
      node.scrollLeft = cycleWidth;
    };
    const wrap = () => {
      if (!cycleWidth) return;
      if (node.scrollLeft < cycleWidth * .5) node.scrollLeft += cycleWidth;
      else if (node.scrollLeft > cycleWidth * 1.5) node.scrollLeft -= cycleWidth;
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    node.addEventListener("scroll", wrap, { passive: true });
    return () => { observer.disconnect(); node.removeEventListener("scroll", wrap); };
  }, [filter]);
  useEffect(() => {
    const node = rail.current;
    let frame = 0, velocity = 0, pointer = null, lastX = 0, lastTime = 0, moved = 0, suppressClick = false;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const stop = () => { cancelAnimationFrame(frame); frame = 0; velocity = 0; };
    stopMotion.current = stop;
    const coast = () => {
      const before = node.scrollLeft;
      node.scrollLeft += velocity;
      velocity *= .94;
      if (Math.abs(velocity) > .25 && Math.abs(node.scrollLeft - before) > .1) frame = requestAnimationFrame(coast);
      else stop();
    };
    const down = event => {
      if (event.pointerType !== "mouse" || event.button !== 0) return;
      stop(); pointer = event.pointerId; lastX = event.clientX; lastTime = performance.now(); moved = 0; suppressClick = false;
    };
    const movePointer = event => {
      if (pointer !== event.pointerId) return;
      const delta = lastX - event.clientX;
      const now = performance.now();
      moved += Math.abs(delta);
      if (moved > 5) {
        node.setPointerCapture(pointer);
        node.classList.add("is-dragging");
        event.preventDefault(); node.scrollLeft += delta;
        velocity = delta / Math.max(8, now - lastTime) * 16;
        suppressClick = true;
      }
      lastX = event.clientX; lastTime = now;
    };
    const up = event => {
      if (event.pointerId !== pointer) return;
      pointer = null; node.classList.remove("is-dragging");
      if (node.hasPointerCapture(event.pointerId)) node.releasePointerCapture(event.pointerId);
      if (performance.now() - lastTime > 100 || reduced) velocity = 0;
      if (Math.abs(velocity) > .25) frame = requestAnimationFrame(coast);
    };
    const click = event => { if (suppressClick) { event.preventDefault(); event.stopPropagation(); suppressClick = false; } };
    const wheel = event => {
      if (event.ctrlKey || node.scrollWidth <= node.clientWidth) return;
      event.preventDefault();
      const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
      if (reduced) { node.scrollLeft += delta; return; }
      velocity = Math.max(-60, Math.min(60, velocity + delta * (event.deltaMode === 1 ? 2 : .15)));
      if (!frame) frame = requestAnimationFrame(coast);
    };
    const preventDrag = event => event.preventDefault();
    node.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", movePointer);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    node.addEventListener("click", click, true);
    node.addEventListener("wheel", wheel, { passive: false });
    node.addEventListener("dragstart", preventDrag);
    return () => {
      stop();
      node.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", movePointer);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      node.removeEventListener("click", click, true);
      node.removeEventListener("wheel", wheel);
      node.removeEventListener("dragstart", preventDrag);
    };
  }, []);
  const visible = galleryWorks.filter(project => !filter || project.categories.includes(filter));
  const loopingCards = filter
    ? visible.map(project => ({ ...project, instanceKey: project.cardKey }))
    : Array.from({ length: 3 }, (_, copy) => visible.map(project => ({ ...project, instanceKey: `${copy}-${project.cardKey}` }))).flat();
  const relatedCategories = active?.categories || [];
  function selectFilter(category) {
    stopMotion.current();
    setFilter(category);
    setActive(null);
    rail.current?.scrollTo({ left: 0, behavior: "instant" });
  }
  return <section className="home-projects" aria-label="Selected projects">
    <nav className={`home-project-filters${active ? " has-project-hover" : ""}`} aria-label="Filter projects">{[null, ...categories].map(category => <button key={category || "all"} className={`wave-trigger${filter === category ? " is-selected" : ""}${relatedCategories.includes(category) ? " is-related" : ""}`} aria-pressed={filter === category} onClick={() => selectFilter(category)}><WaveText>{category || "All"}</WaveText></button>)}</nav>
    <div ref={rail} className="home-project-rail" tabIndex={0} aria-label="Project cards. Scroll horizontally to explore.">
      {visible.length ? loopingCards.map(project => <PreviewCard key={project.instanceKey} project={project} active={active?.instanceKey === project.instanceKey} onActivate={() => setActive(project)} onDeactivate={() => setActive(null)} />) : <p className="home-projects-empty" role="status">No projects in this category yet.</p>}
    </div>

  </section>;
}
