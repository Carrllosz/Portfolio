import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { categories } from "../Projects/Projects";
import { projects } from "../../data/projectData";
import { preloadProject, routeMotion, worksMemory } from "../routeMotion";
import { indexProjects, media, modulo } from "./worksIndexData";
import PreviewMedia from "./WorksPreviewMedia";
import MobileWorksIndex from "./MobileWorksIndex";
import useCompactWorks from "./useCompactWorks";
import "./WorksIndex.css";

function DesktopWorksIndex() {
  const [filter, setFilter] = useState(() => worksMemory.filter);
  const [active, setActive] = useState(null);
  const [selection, setSelection] = useState(null);
  const [preview, setPreview] = useState(null);
  const [shown, setShown] = useState(false);
  const [mobile, setMobile] = useState(() => window.matchMedia("(max-width: 700px)").matches);
  const viewport = useRef(null);
  const items = useRef([]);
  const activeId = useRef(null);
  const mediaIndices = useRef(worksMemory.mediaIndices);
  const currentPreview = useRef(null);
  const interaction = useRef({ hovered: false, focused: false, transitioning: routeMotion.active });
  const motion = useRef({ offset: 0, speed: 0, impulse: 0, focusTarget: null, manualUntil: 0 });
  const visible = indexProjects.filter(project => !filter || project.categories.includes(filter));

  const deactivate = () => { activeId.current = null; setActive(null); setSelection(null); };
  const activate = project => {
    if (activeId.current === project.id) return;
    if (project.comingSoon) { deactivate(); return; }
    preloadProject(project.id);
    const sources = media[project.id];
    const index = mediaIndices.current[project.id] || 0;
    mediaIndices.current[project.id] = (index + 1) % sources.length;
    activeId.current = project.id;
    setActive(project.id);
    setSelection({ id: project.id, title: project.title, source: sources[index], index });
  };

  useEffect(() => {
    const begin = event => {
      interaction.current.transitioning = true;
      activeId.current = null; setActive(null); setSelection(null);
      if (window.matchMedia("(max-width: 700px)").matches) worksMemory.scrollY = event.detail.scrollY;
    };
    const end = () => {
      interaction.current = { hovered: false, focused: false, transitioning: false };
    };
    window.addEventListener("portfolio-transition-start", begin);
    window.addEventListener("portfolio-page-ready", end);
    return () => { window.removeEventListener("portfolio-transition-start", begin); window.removeEventListener("portfolio-page-ready", end); };
  }, []);

  // Finish the outgoing fade before mounting the next media: never crossfade two previews.
  useEffect(() => {
    let timer;
    const commit = () => {
      currentPreview.current = selection;
      setPreview(selection);
      setShown(Boolean(selection));
    };
    if (!currentPreview.current) commit();
    else {
      setShown(false);
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      timer = setTimeout(commit, reduced ? 0 : 280);
    }
    return () => clearTimeout(timer);
  }, [selection]);

  useEffect(() => {
    const query = window.matchMedia("(max-width: 700px)");
    const change = () => {
      setMobile(query.matches);
      interaction.current = { hovered: false, focused: false, transitioning: routeMotion.active };
      activeId.current = null; setActive(null); setSelection(null);
    };
    query.addEventListener("change", change);
    return () => query.removeEventListener("change", change);
  }, []);

  useEffect(() => {
    const restorePhase = worksMemory.filter === filter ? worksMemory.phase : null;
    worksMemory.filter = filter;
    if (restorePhase === null) worksMemory.phase = null;
    if (mobile || !visible.length) return;
    const node = viewport.current;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const state = motion.current;
    let frame = 0, previous = 0, step = 100, cycle = 500, height = 0, width = 0, initialized = false;
    const draw = () => {
      const radius = Math.max(width * .85, height * 1.5);
      items.current.forEach((item, index) => {
        if (!item) return;
        const distance = modulo((index % visible.length) * step - state.offset + cycle / 2, cycle) - cycle / 2 + (Math.floor(index / visible.length) - 1) * cycle;
        const angle = Math.asin(Math.max(-.95, Math.min(.95, distance / radius)));
        const x = width * .055 + Math.cos(angle) * radius - radius;
        item.style.transform = `translate3d(${x}px, ${height * .5 + distance}px, 0) translateY(-50%) rotate(${angle * 180 / Math.PI}deg)`;
      });
    };
    const update = now => {
      const elapsed = previous ? Math.min(40, now - previous) : 16;
      previous = now;
      if (!document.hidden) {
        state.impulse *= Math.exp(-elapsed / 650);
        if (state.focusTarget !== null) {
          const difference = state.focusTarget - state.offset;
          state.offset += reduced.matches ? difference : difference * (1 - Math.exp(-elapsed / 130));
          if (Math.abs(difference) < .1) { state.offset = state.focusTarget; state.focusTarget = null; }
          state.speed = 0;
        } else {
          const paused = interaction.current.transitioning || ((interaction.current.hovered || interaction.current.focused) && now > state.manualUntil);
          const target = paused || reduced.matches ? 0 : 26 + state.impulse;
          state.speed += (target - state.speed) * (1 - Math.exp(-elapsed / 170));
          state.offset += state.speed * elapsed / 1000;
        }
        draw();
      }
      if (!reduced.matches || state.focusTarget !== null) frame = requestAnimationFrame(update);
      else { frame = 0; previous = 0; }
    };
    const start = () => { if (!frame) frame = requestAnimationFrame(update); };
    const resize = () => {
      height = node.clientHeight; width = node.clientWidth;
      const font = Math.max(46, Math.min(118, width * .068));
      const phase = initialized ? state.offset / step : restorePhase ?? (visible.length - 1) / 2;
      step = Math.max(font * 1.25, (height + font * 2.4) / visible.length * .65);
      cycle = step * visible.length;
      state.offset = phase * step;
      initialized = true;
      state.focusTarget = null;
      draw(); start();
    };
    state.speed = 0; state.impulse = 0;
    resize();
    draw();
    const wheel = event => {
      if (event.ctrlKey) return;
      event.preventDefault();
      const delta = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? height : 1);
      state.manualUntil = performance.now() + 200;
      if (reduced.matches) { state.offset += delta * .65; draw(); }
      else { state.impulse = Math.max(-1200, Math.min(1200, state.impulse + delta * 4)); }
      start();
    };
    const focus = event => {
      const item = event.target.closest("[data-index]");
      if (!item || !event.target.matches(":focus-visible")) return;
      const index = Number(item.dataset.index);
      state.focusTarget = state.offset + modulo(index * step - state.offset + cycle / 2, cycle) - cycle / 2;
      start();
    };
    const keys = event => {
      if (!["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End"].includes(event.key)) return;
      const item = event.target.closest("[data-index]");
      if (!item) return;
      event.preventDefault();
      const index = Number(item.dataset.index);
      const next = event.key === "Home" ? 0 : event.key === "End" ? visible.length - 1 : modulo(index + (event.key === "ArrowUp" || event.key === "PageUp" ? -1 : 1), visible.length);
      items.current[visible.length + next]?.querySelector("a, button")?.focus({ preventScroll: true });
    };
    const preference = () => { state.speed = 0; state.impulse = 0; start(); };
    window.addEventListener("wheel", wheel, { passive: false });
    node.addEventListener("focusin", focus);
    node.addEventListener("keydown", keys);
    reduced.addEventListener("change", preference);
    const observer = new ResizeObserver(resize); observer.observe(node);
    return () => { worksMemory.phase = state.offset / step; cancelAnimationFrame(frame); observer.disconnect(); window.removeEventListener("wheel", wheel); node.removeEventListener("focusin", focus); node.removeEventListener("keydown", keys); reduced.removeEventListener("change", preference); };
  }, [filter, mobile, visible.length]);

  const previewElement = preview && <div className={`index-previews${shown ? " is-visible" : ""}`} aria-hidden={!shown}>
    <div className="index-preview index-preview-1" key={`${preview.id}-${preview.index}`}><PreviewMedia source={preview.source} playing={shown && active === preview.id} title={`${preview.title} — project preview`} /></div>
  </div>;

  return <>
    <div ref={viewport} className="works-index-viewport">
      <ol className="works-index-list" aria-label="Projects">
        {(mobile ? visible : [...visible, ...visible, ...visible]).map((project, index) => {
          const duplicate = !mobile && Math.floor(index / visible.length) !== 1;
          const disabled = project.comingSoon || projects[project.id]?.comingSoon;
          const Tag = disabled ? "button" : Link;
          return <li key={`${project.id}-${Math.floor(index / visible.length)}`} data-index={index % visible.length} aria-hidden={duplicate ? true : undefined} ref={node => { items.current[index] = node; }} className={`works-index-item${active === project.id ? " is-active" : ""}${project.comingSoon ? " is-unreleased" : ""}`}>
            <Tag {...(disabled ? { type: "button", "aria-disabled": true } : { to: `/projects/${project.id}` })} tabIndex={duplicate ? -1 : undefined} className="works-index-name" aria-label={`${project.title}${disabled ? " — Coming soon" : ""}`}
              onPointerEnter={event => { if (event.pointerType === "mouse") { interaction.current.hovered = true; activate(project); } }}
              onPointerLeave={event => { if (event.pointerType === "mouse") { interaction.current.hovered = false; if (!interaction.current.focused) deactivate(); } }}
              onFocus={event => { if (event.currentTarget.matches(":focus-visible")) { interaction.current.focused = true; activate(project); } }}
              onBlur={() => { interaction.current.focused = false; if (!interaction.current.hovered) deactivate(); }}
              onClick={event => { if (mobile && active !== project.id) { event.preventDefault(); activate(project); } }}>
              <span>{project.title}</span><sup>{String(indexProjects.indexOf(project) + 1).padStart(2, "0")}</sup>
              {project.comingSoon && <small className="index-coming-soon">Coming soon</small>}
            </Tag>
            {mobile && preview?.id === project.id && <div className={`index-mobile-preview${shown ? " is-open" : ""}`}>{previewElement}</div>}
          </li>;
        })}
      </ol>
    </div>
    {!mobile && <div className="works-preview-stage">{previewElement}</div>}
    <nav className="index-filters" aria-label="Filter projects">{[null, ...categories].map(category => <button key={category || "all"} className={filter === category ? "is-selected" : ""} aria-pressed={filter === category} onClick={() => { interaction.current = { hovered: false, focused: false, transitioning: routeMotion.active }; deactivate(); setFilter(category); }}>{category || "All"}</button>)}</nav>
  </>;
}

export default function WorksIndex() {
  const compact = useCompactWorks();
  return compact ? <MobileWorksIndex /> : <DesktopWorksIndex />;
}
