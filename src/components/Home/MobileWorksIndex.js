import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { categories } from "../Projects/Projects";
import { preloadProject, routeMotion, worksMemory } from "../routeMotion";
import { indexProjects, media, modulo } from "./worksIndexData";
import PreviewMedia from "./WorksPreviewMedia";
import "./MobileWorksIndex.css";

function useSerialPreview(selection) {
  const [current, setCurrent] = useState(null);
  const [shown, setShown] = useState(false);
  const retained = useRef(null);
  useEffect(() => {
    const commit = () => { retained.current = selection; setCurrent(selection); setShown(Boolean(selection)); };
    if (!retained.current) { commit(); return; }
    setShown(false);
    const timer = setTimeout(commit, window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 240);
    return () => clearTimeout(timer);
  }, [selection]);
  return { current, shown };
}

export default function MobileWorksIndex() {
  const [filter, setFilter] = useState(() => worksMemory.filter);
  const [selectedId, setSelectedId] = useState(null);
  const [selection, setSelection] = useState(null);
  const [filterOpen, setFilterOpen] = useState(false);
  const [busy, setBusy] = useState(routeMotion.active);
  const visible = useMemo(() => indexProjects.filter(project => !filter || project.categories.includes(filter)), [filter]);
  const selected = visible.find(project => project.id === selectedId);
  const selectedRef = useRef(null);
  const commitRef = useRef(null);
  const viewport = useRef(null);
  const rows = useRef([]);
  const controller = useRef({ choose: () => {}, stop: () => {} });
  const motion = useRef({ phase: 0, velocity: 0, target: null, dragging: false, step: 60 });
  const suppressClick = useRef(0);
  const stageSwipe = useRef(null);
  const stageSuppress = useRef(0);
  const filterToggle = useRef(null);
  const filterPanel = useRef(null);
  const { current, shown } = useSerialPreview(selection);

  commitRef.current = index => {
    const project = visible[modulo(index, visible.length)];
    if (!project || selectedRef.current === project.id) return;
    selectedRef.current = project.id; setSelectedId(project.id);
    if (project.comingSoon) { setSelection(null); return; }
    const sources = media[project.id];
    const next = modulo(worksMemory.mediaIndices[project.id] || 0, sources.length);
    worksMemory.mediaIndices[project.id] = (next + 1) % sources.length;
    setSelection({ project, index: next, source: sources[next] });
    preloadProject(project.id);
  };

  useLayoutEffect(() => {
    const node = viewport.current;
    const count = visible.length;
    const state = motion.current;
    const saved = worksMemory.filter === filter ? worksMemory.phase : null;
    worksMemory.filter = filter; worksMemory.scrollY = 0;
    selectedRef.current = null; setSelectedId(null); setSelection(null);
    if (!count) { worksMemory.phase = null; return; }
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    state.phase = Math.round(saved ?? 0); state.velocity = 0; state.target = null; state.dragging = false;
    let frame = 0, previous = 0, width = 0, height = 0, pointer = null;
    const stop = () => { cancelAnimationFrame(frame); frame = 0; previous = 0; state.velocity = 0; state.target = null; state.dragging = false; };
    const draw = () => {
      rows.current.forEach((row, index) => {
        if (!row) return;
        const unit = count === 1 ? 0 : modulo(index % count - state.phase + count / 2, count) - count / 2 + (Math.floor(index / count) - 1) * count;
        const progress = unit / Math.max(1, height / state.step / 2);
        const x = 18 - Math.min(26, progress * progress * 10);
        const rotation = Math.max(-7, Math.min(7, unit * 2.1));
        const scale = 1 + .025 * Math.max(0, 1 - Math.abs(unit));
        row.style.transform = `translate3d(${x}px, ${height / 2 + unit * state.step}px, 0) translateY(-50%) rotate(${rotation}deg) scale(${scale})`;
        row.dataset.centered = String(Math.abs(unit) < .5);
      });
      worksMemory.phase = state.phase;
    };
    const finish = () => {
      state.phase = Math.round(state.phase); state.target = null; state.velocity = 0; frame = 0; previous = 0;
      draw(); commitRef.current(Math.round(state.phase));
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
      state.step = Math.max(44, height / 4.1);
      node.style.setProperty("--selector-font", `${Math.min(62, (width - 44) / 8.5, state.step * .72)}px`);
      draw();
    };
    resize(); commitRef.current(Math.round(state.phase));
    const observer = new ResizeObserver(resize); observer.observe(node);
    const down = event => {
      if (count < 2) return;
      if (!event.isPrimary || event.button > 0 || routeMotion.active) return;
      stop(); state.dragging = true;
      pointer = { id: event.pointerId, start: event.clientY, last: event.clientY, time: performance.now(), moved: false };
    };
    const move = event => {
      if (!pointer || event.pointerId !== pointer.id) return;
      const now = performance.now(), delta = event.clientY - pointer.last;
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
      rows.current[count + next]?.querySelector("button")?.focus({ preventScroll: true });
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
  }, [filter, visible]);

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

  const cycleMedia = direction => {
    if (!selected || selected.comingSoon || busy) return;
    const sources = media[selected.id];
    const index = modulo((selection?.project.id === selected.id ? selection.index : 0) + direction, sources.length);
    worksMemory.mediaIndices[selected.id] = (index + 1) % sources.length;
    setSelection({ project: selected, index, source: sources[index] });
  };
  const mediaReady = Boolean(current && shown && selectedId === current.project.id && !busy);

  return <div className="works-mobile">
    <div ref={viewport} className="works-mobile-selector" aria-label="Select a project" onClickCapture={event => { if (performance.now() < suppressClick.current) { event.preventDefault(); event.stopPropagation(); } }}>
      <ol className="works-mobile-list">{(visible.length === 1 ? visible : [...visible, ...visible, ...visible]).map((project, index) => {
        const duplicate = visible.length > 1 && Math.floor(index / visible.length) !== 1;
        const projectIndex = index % visible.length;
        return <li key={`${project.id}-${Math.floor(index / visible.length)}`} ref={node => { rows.current[index] = node; }} data-project-index={projectIndex} aria-hidden={duplicate ? true : undefined} className={`works-mobile-item${project.comingSoon ? " is-unreleased" : ""}`}>
          <button type="button" className="works-mobile-name" tabIndex={duplicate ? -1 : 0} aria-pressed={selectedId === project.id} aria-label={`${project.title}${project.comingSoon ? " — Coming soon" : ""}`} onClick={() => controller.current.choose(projectIndex)} onFocus={event => { if (event.currentTarget.matches(":focus-visible")) controller.current.choose(projectIndex); }}><span>{project.title}</span><sup>{String(indexProjects.indexOf(project) + 1).padStart(2, "0")}</sup></button>
        </li>;
      })}</ol>
      {!visible.length && <p className="works-mobile-empty" role="status">No projects in this category yet.</p>}
    </div>

    <section className="works-mobile-preview" aria-label={selected ? `${selected.title} preview` : "Project preview"}
      onPointerDown={event => { stageSwipe.current = { id: event.pointerId, x: event.clientX, y: event.clientY, moved: false }; }}
      onPointerMove={event => { const swipe = stageSwipe.current; if (swipe?.id === event.pointerId && Math.abs(event.clientX - swipe.x) > 8 && Math.abs(event.clientX - swipe.x) > Math.abs(event.clientY - swipe.y)) { swipe.moved = true; event.currentTarget.setPointerCapture(event.pointerId); } }}
      onPointerUp={event => { const swipe = stageSwipe.current; if (swipe?.id !== event.pointerId) return; const dx = event.clientX - swipe.x; if (swipe.moved) { stageSuppress.current = performance.now() + 400; if (Math.abs(dx) > 35) cycleMedia(dx < 0 ? 1 : -1); } if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId); stageSwipe.current = null; }}
      onPointerCancel={() => { stageSwipe.current = null; }} onClickCapture={event => { if (!mediaReady || performance.now() < stageSuppress.current) { event.preventDefault(); event.stopPropagation(); } }}>
      {current && <div className={`works-mobile-media${shown ? " is-visible" : ""}`} aria-hidden={!shown}>
        <Link to={`/projects/${current.project.id}`} className="works-mobile-media-link" draggable={false} tabIndex={mediaReady ? 0 : -1} aria-label={`View project: ${current.project.title}`}><PreviewMedia key={`${current.project.id}-${current.index}`} source={current.source} playing={mediaReady && !filterOpen} title={`${current.project.title} — preview ${current.index + 1}`} /></Link>
      </div>}
      {!current && selected?.comingSoon && <p className="works-mobile-coming" role="status">Coming soon.</p>}
      {selected && !selected.comingSoon && <div className="works-mobile-preview-controls"><button type="button" aria-label="Previous preview" onClick={() => cycleMedia(-1)}>←</button><Link to={`/projects/${selected.id}`} aria-disabled={!mediaReady} tabIndex={mediaReady ? 0 : -1}>View project <span aria-hidden="true">↗</span></Link><button type="button" aria-label="Next preview" onClick={() => cycleMedia(1)}>→</button></div>}
    </section>

    <p className="works-mobile-status" aria-live="polite">{selected?.title}{selected?.comingSoon ? ". Coming soon." : selection ? `. Preview ${selection.index + 1} of ${media[selectedId]?.length}.` : ""}</p>
    <button ref={filterToggle} type="button" className="works-mobile-filter-toggle" aria-expanded={filterOpen} aria-controls="works-filter-panel" onClick={() => setFilterOpen(true)}>Filter <span>{filter || "All"}</span> <span aria-hidden="true">↑</span></button>
    {filterOpen && <button type="button" className="works-filter-backdrop" aria-label="Close filters" tabIndex={-1} onClick={() => { setFilterOpen(false); filterToggle.current?.focus(); }} />}
    <div ref={filterPanel} id="works-filter-panel" role="dialog" aria-modal={filterOpen ? true : undefined} aria-labelledby="works-filter-heading" aria-hidden={!filterOpen} inert={!filterOpen ? true : undefined} className={`works-filter-panel${filterOpen ? " is-open" : ""}`}><div className="works-filter-heading"><h2 id="works-filter-heading">Filter projects</h2><button type="button" aria-label="Close filters" onClick={() => { setFilterOpen(false); filterToggle.current?.focus(); }}>×</button></div><div className="works-filter-options">{[null, ...categories].map(category => <button type="button" key={category || "all"} aria-pressed={filter === category} className={filter === category ? "is-selected" : ""} onClick={() => { setFilter(category); setFilterOpen(false); filterToggle.current?.focus(); }}>{category || "All"}</button>)}</div></div>
  </div>;
}
