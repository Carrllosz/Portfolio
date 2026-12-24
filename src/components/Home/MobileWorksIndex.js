import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { categories } from "../Projects/Projects";
import { preloadProject, routeMotion, worksMemory } from "../routeMotion";
import { indexProjects, media, modulo } from "./worksIndexData";
import "./MobileWorksIndex.css";

// Retain this set across SPA navigation; choose a different set on a full reload.
let pageThumbnails;
function getPageThumbnails() {
  if (pageThumbnails) return pageThumbnails;
  pageThumbnails = Object.fromEntries(Object.entries(media).map(([id, sources]) => {
    const key = `portfolio-mobile-thumbnail:${id}`;
    let previous = -1;
    try { const saved = sessionStorage.getItem(key); if (saved !== null) previous = Number(saved); } catch { /* Storage is optional. */ }
    const hasPrevious = Number.isInteger(previous) && previous >= 0 && previous < sources.length;
    const index = hasPrevious && sources.length > 1
      ? modulo(previous + 1 + Math.floor(Math.random() * (sources.length - 1)), sources.length)
      : Math.floor(Math.random() * sources.length);
    try { sessionStorage.setItem(key, String(index)); } catch { /* Keep the in-memory set. */ }
    return [id, sources[index]];
  }));
  return pageThumbnails;
}

function MobileThumbnail({ source, fallback, enabled, duplicate }) {
  const container = useRef(null);
  const video = useRef(null);
  const [visible, setVisible] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const content = duplicate && source?.video ? fallback : source;
  useEffect(() => {
    if (!content?.video) return;
    const observer = new IntersectionObserver(([entry]) => {
      setVisible(entry.isIntersecting);
      if (entry.isIntersecting) setLoaded(true);
    });
    observer.observe(container.current);
    return () => observer.disconnect();
  }, [content]);
  useEffect(() => {
    const element = video.current;
    if (!element) return;
    const sync = () => {
      if (enabled && visible && loaded && !document.hidden) element.play().catch(() => {});
      else element.pause();
    };
    sync(); document.addEventListener("visibilitychange", sync);
    return () => { document.removeEventListener("visibilitychange", sync); element.pause(); };
  }, [enabled, visible, loaded, content]);
  return <span ref={container} className="works-mobile-thumbnail" aria-hidden="true" data-thumbnail-source={content?.video || content?.image}>
    {content?.video ? <video ref={video} src={loaded ? content.video : undefined} muted loop playsInline preload="metadata" draggable={false} /> : content?.image ? <img src={content.image} alt="" loading="lazy" decoding="async" draggable={false} /> : null}
  </span>;
}

export default function MobileWorksIndex() {
  const [filter, setFilter] = useState(() => worksMemory.filter);
  const [thumbnails] = useState(getPageThumbnails);
  const [filterOpen, setFilterOpen] = useState(false);
  const [busy, setBusy] = useState(routeMotion.active);
  const visible = useMemo(() => indexProjects.filter(project => !filter || project.categories.includes(filter)), [filter]);
  const copies = !filter && visible.length > 1 ? 3 : 1;
  const viewport = useRef(null);
  const rows = useRef([]);
  const controller = useRef({ choose: () => {}, stop: () => {} });
  const motion = useRef({ phase: 0, velocity: 0, target: null, dragging: false, step: 60 });
  const suppressClick = useRef(0);
  const filterToggle = useRef(null);
  const filterPanel = useRef(null);
  useLayoutEffect(() => {
    const node = viewport.current;
    const count = visible.length;
    const state = motion.current;
    const saved = worksMemory.filter === filter ? worksMemory.phase : null;
    worksMemory.filter = filter; worksMemory.scrollY = 0;
    if (!count) { worksMemory.phase = null; return; }
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    state.phase = Math.round(saved ?? 0); state.velocity = 0; state.target = null; state.dragging = false;
    let frame = 0, previous = 0, width = 0, height = 0, pointer = null;
    const stop = () => { cancelAnimationFrame(frame); frame = 0; previous = 0; state.velocity = 0; state.target = null; state.dragging = false; };
    const draw = () => {
      rows.current.forEach((row, index) => {
        if (!row) return;
        const unit = count === 1 ? 0 : modulo(index % count - state.phase + count / 2, count) - count / 2 + (Math.floor(index / count) - Math.floor(copies / 2)) * count;
        row.style.transform = `translate3d(0, ${height / 2 + unit * state.step}px, 0) translateY(-50%)`;
        row.dataset.centered = String(Math.abs(unit) < .5);
      });
      worksMemory.phase = state.phase;
    };
    const finish = () => {
      state.phase = Math.round(state.phase); state.target = null; state.velocity = 0; frame = 0; previous = 0;
      draw();
    };
    const update = now => {
      const elapsed = previous ? Math.min(40, now - previous) : 16;
      previous = now;
      if (routeMotion.active || document.hidden) { stop(); draw(); return; }
      if (state.target === null && Math.abs(state.velocity) > .12 && !reduced.matches) {
        state.phase += state.velocity * elapsed / 1000;
        state.velocity *= Math.exp(-elapsed / 210);
      } else {
        if (state.target === null) state.target = Math.round(state.phase);
        const distance = state.target - state.phase;
        state.phase += reduced.matches ? distance : distance * (1 - Math.exp(-elapsed / 95));
        if (Math.abs(state.target - state.phase) < .002) { state.phase = state.target; finish(); return; }
      }
      draw(); frame = requestAnimationFrame(update);
    };
    const start = () => { if (!frame) frame = requestAnimationFrame(update); };
    const choose = index => {
      stop();
      state.target = state.phase + modulo(index - state.phase + count / 2, count) - count / 2;
      if (reduced.matches) { state.phase = state.target; finish(); } else start();
    };
    controller.current = { choose, stop };
    const resize = () => {
      width = node.clientWidth; height = node.clientHeight;
      state.step = copies === 3 ? Math.max(54, height / count) : Math.max(54, Math.min(88, height / 6.8));
      const thumbnail = Math.max(38, Math.min(76, width * .145, state.step * .82));
      node.style.setProperty("--thumbnail-width", `${thumbnail}px`);
      node.style.setProperty("--selector-font", `${Math.min(58, (width - thumbnail - 38) / 8.1, state.step * .65)}px`);
      draw();
    };
    resize();
    const observer = new ResizeObserver(resize); observer.observe(node);
    const down = event => {
      if (count < 2) return;
      if (!event.isPrimary || event.button > 0 || routeMotion.active) return;
      stop(); state.dragging = true;
      pointer = { id: event.pointerId, start: event.clientY, startX: event.clientX, last: event.clientY, time: performance.now(), moved: false };
    };
    const move = event => {
      if (!pointer || event.pointerId !== pointer.id) return;
      const now = performance.now(), delta = event.clientY - pointer.last;
      if (!pointer.moved && Math.abs(event.clientX - pointer.startX) > Math.abs(event.clientY - pointer.start)) return;
      if (!pointer.moved && Math.abs(event.clientY - pointer.start) > 6) { pointer.moved = true; node.setPointerCapture(event.pointerId); }
      if (pointer.moved) {
        event.preventDefault();
        state.phase -= delta / state.step;
        const velocity = -delta / state.step * 1000 / Math.max(8, now - pointer.time);
        state.velocity = Math.max(-14, Math.min(14, state.velocity * .45 + velocity * .55));
        draw();
      }
      pointer.last = event.clientY; pointer.time = now;
    };
    const up = event => {
      if (!pointer || pointer.id !== event.pointerId) return;
      const moved = pointer.moved;
      if (performance.now() - pointer.time > 100) state.velocity = 0;
      if (node.hasPointerCapture(event.pointerId)) node.releasePointerCapture(event.pointerId);
      pointer = null; state.dragging = false;
      if (moved) { suppressClick.current = performance.now() + 350; start(); }
    };
    const cancel = event => { if (pointer?.id === event.pointerId) { pointer = null; state.dragging = false; state.velocity = 0; start(); } };
    const wheel = event => {
      if (event.ctrlKey || routeMotion.active) return;
      event.preventDefault(); stop();
      const delta = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? height : 1);
      state.phase += delta / state.step * .35;
      state.velocity = Math.max(-10, Math.min(10, delta / state.step * 4));
      start();
    };
    const keys = event => {
      const row = event.target.closest("[data-project-index]");
      if (!row || !["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
      event.preventDefault();
      const index = Number(row.dataset.projectIndex);
      const next = event.key === "Home" ? 0 : event.key === "End" ? count - 1 : modulo(index + (event.key === "ArrowUp" ? -1 : 1), count);
      rows.current[Math.floor(copies / 2) * count + next]?.querySelector("a, button")?.focus({ preventScroll: true });
      choose(next);
    };
    node.addEventListener("pointerdown", down); node.addEventListener("pointermove", move, { passive: false });
    node.addEventListener("pointerup", up); node.addEventListener("pointercancel", cancel);
    node.addEventListener("wheel", wheel, { passive: false }); node.addEventListener("keydown", keys);
    return () => {
      worksMemory.phase = state.phase; stop(); observer.disconnect();
      node.removeEventListener("pointerdown", down); node.removeEventListener("pointermove", move);
      node.removeEventListener("pointerup", up); node.removeEventListener("pointercancel", cancel);
      node.removeEventListener("wheel", wheel); node.removeEventListener("keydown", keys);
    };
  }, [filter, visible, copies]);

  useEffect(() => {
    const begin = () => { controller.current.stop(); setBusy(true); };
    const end = () => setBusy(false);
    window.addEventListener("portfolio-transition-start", begin); window.addEventListener("portfolio-page-ready", end);
    return () => { window.removeEventListener("portfolio-transition-start", begin); window.removeEventListener("portfolio-page-ready", end); };
  }, []);

  useEffect(() => {
    if (!filterOpen) return;
    const panel = filterPanel.current;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panel.querySelector('[aria-pressed="true"]')?.focus();
    const key = event => {
      if (event.key === "Escape") { setFilterOpen(false); filterToggle.current?.focus(); }
      if (event.key !== "Tab") return;
      const buttons = Array.from(panel.querySelectorAll("button"));
      const first = buttons[0], last = buttons[buttons.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", key);
    return () => { document.body.style.overflow = previous; document.removeEventListener("keydown", key); };
  }, [filterOpen]);

  return <div className="works-mobile">
    <div ref={viewport} className="works-mobile-selector" aria-label="Explore projects" onClickCapture={event => { if (busy || performance.now() < suppressClick.current) { event.preventDefault(); event.stopPropagation(); } }}>
      <ol className="works-mobile-list">{(copies === 1 ? visible : [...visible, ...visible, ...visible]).map((project, index) => {
        const duplicate = copies === 3 && Math.floor(index / visible.length) !== 1;
        const thumbnail = thumbnails[project.id];
        const fallback = media[project.id]?.find(source => source.image);
        const projectIndex = index % visible.length;
        const Tag = project.comingSoon ? "button" : Link;
        const destination = project.comingSoon ? { type: "button", "aria-disabled": true } : { to: `/projects/${project.id}`, onPointerEnter: () => preloadProject(project.id) };
        return <li key={`${project.id}-${Math.floor(index / visible.length)}`} ref={node => { rows.current[index] = node; }} data-project-index={projectIndex} aria-hidden={duplicate ? true : undefined} className={`works-mobile-item${project.comingSoon ? " is-unreleased" : ""}`}>
          <Tag {...destination} className="works-mobile-name" draggable={false} tabIndex={duplicate ? -1 : 0} aria-label={`${project.title}${project.comingSoon ? " — Coming soon" : ""}`} onFocus={event => { if (!project.comingSoon) preloadProject(project.id); if (event.currentTarget.matches(":focus-visible")) controller.current.choose(projectIndex); }}>
            <MobileThumbnail source={thumbnail} fallback={fallback} enabled={!busy && !filterOpen} duplicate={duplicate} />
            <span className="works-mobile-label">{project.title}{project.comingSoon && <small>Coming soon</small>}</span><sup>{String(indexProjects.indexOf(project) + 1).padStart(2, "0")}</sup>
          </Tag>
        </li>;
      })}</ol>
      {!visible.length && <p className="works-mobile-empty" role="status">No projects in this category yet.</p>}
    </div>

    <button ref={filterToggle} type="button" className="works-mobile-filter-toggle" aria-expanded={filterOpen} aria-controls="works-filter-panel" onClick={() => setFilterOpen(true)}>Filter <span>{filter || "All"}</span> <span aria-hidden="true">↑</span></button>
    {filterOpen && <button type="button" className="works-filter-backdrop" aria-label="Close filters" tabIndex={-1} onClick={() => { setFilterOpen(false); filterToggle.current?.focus(); }} />}
    <div ref={filterPanel} id="works-filter-panel" role="dialog" aria-modal={filterOpen ? true : undefined} aria-labelledby="works-filter-heading" aria-hidden={!filterOpen} inert={!filterOpen ? true : undefined} className={`works-filter-panel${filterOpen ? " is-open" : ""}`}><div className="works-filter-heading"><h2 id="works-filter-heading">Filter projects</h2><button type="button" aria-label="Close filters" onClick={() => { setFilterOpen(false); filterToggle.current?.focus(); }}>×</button></div><div className="works-filter-options">{[null, ...categories].map(category => <button type="button" key={category || "all"} aria-pressed={filter === category} className={filter === category ? "is-selected" : ""} onClick={() => { setFilter(category); setFilterOpen(false); filterToggle.current?.focus(); }}>{category || "All"}</button>)}</div></div>
  </div>;
}
