import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { beginRouteMotion, endRouteMotion, preloadAbout, preloadProject, worksMemory } from "./routeMotion";
import "./PageTransition.css";

const isWorks = location => location.pathname === "/" || location.pathname === "/works";
const isProject = location => location.pathname.startsWith("/projects/");
const isAbout = location => location.pathname === "/profile";

export default function PageTransition({ children }) {
  const location = useLocation();
  const [displayed, setDisplayed] = useState(location);
  const [incoming, setIncoming] = useState(null);
  const [direction, setDirection] = useState(null);
  const [phase, setPhase] = useState("idle");
  const displayedLocation = useRef(location);
  const layers = useRef(new Map());
  const savedScroll = useRef(0);
  const animation = useRef(null);
  const pending = useRef(location);

  useLayoutEffect(() => {
    pending.current = location;
    const from = displayedLocation.current;
    if (location.key === from.key) {
      animation.current?.cancel();
      setIncoming(null); setDirection(null); setPhase("idle");
      endRouteMotion();
      return;
    }
    savedScroll.current = window.scrollY;
    beginRouteMotion(savedScroll.current);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      displayedLocation.current = location;
      setDisplayed(location); setIncoming(null); setDirection(null); setPhase("idle");
      window.scrollTo(0, isWorks(location) ? worksMemory.scrollY : 0);
      endRouteMotion();
      return;
    }
    const aboutTransition = (isAbout(from) || isAbout(location)) && [from, location].every(page => isWorks(page) || isProject(page) || isAbout(page));
    if ((isWorks(from) && isProject(location)) || (isProject(from) && isWorks(location)) || (isProject(from) && isProject(location)) || aboutTransition) {
      setIncoming(location);
      setDirection(isWorks(location) ? "close" : isWorks(from) ? "open" : "project");
      setPhase("mask");
    } else {
      setIncoming(null); setDirection(null); setPhase("cover");
    }
  }, [location]);

  useLayoutEffect(() => {
    if (!incoming || !direction || phase !== "mask") return;
    const destination = incoming;
    const opening = direction !== "close";
    const overlayLocation = opening ? incoming : displayed;
    const overlay = layers.current.get(overlayLocation.key);
    if (!overlay) return;
    const previousOverflow = document.body.style.overflow;
    const previousScrollBehavior = document.documentElement.style.scrollBehavior;
    document.body.style.overflow = "hidden";
    document.documentElement.style.scrollBehavior = "auto";
    // The outgoing detail remains at its exact scroll position inside the clipped layer.
    overlay.scrollTop = direction === "close" ? savedScroll.current : 0;
    if (direction === "project") {
      const outgoing = layers.current.get(displayed.key);
      if (outgoing) outgoing.scrollTop = savedScroll.current;
    }
    window.scrollTo(0, 0);
    const small = "inset(49% 49% 49% 49%)";
    const full = "inset(0% 0% 0% 0%)";
    overlay.style.clipPath = opening ? small : full;
    let cancelled = false;
    let timer;
    let frame;
    const complete = () => {
      if (cancelled || pending.current.key !== destination.key) return;
      displayedLocation.current = destination;
      setDisplayed(destination); setIncoming(null); setDirection(null); setPhase("idle");
      // The keyed destination layer is promoted in place, preserving media and layout.
      requestAnimationFrame(() => {
        window.scrollTo(0, isWorks(destination) ? worksMemory.scrollY : 0);
        endRouteMotion();
      });
    };
    const play = () => {
      if (cancelled) return;
      frame = requestAnimationFrame(() => {
        if (cancelled) return;
        animation.current = overlay.animate([
          { clipPath: opening ? small : full },
          { clipPath: opening ? full : small },
        ], { duration: 900, easing: "cubic-bezier(.65,0,.35,1)", fill: "forwards" });
        animation.current.finished.then(complete).catch(() => {});
      });
    };
    if (opening) {
      const preload = isAbout(destination) ? preloadAbout() : preloadProject(destination.pathname.split("/").pop());
      Promise.race([preload, new Promise(resolve => { timer = setTimeout(resolve, 90); })]).then(play);
    } else play();
    return () => {
      cancelled = true;
      clearTimeout(timer); cancelAnimationFrame(frame);
      animation.current?.cancel(); animation.current = null;
      overlay.style.clipPath = "";
      document.body.style.overflow = previousOverflow;
      document.documentElement.style.scrollBehavior = previousScrollBehavior;
    };
  }, [incoming, direction, phase, displayed]);

  function finishCurtain(event) {
    if (event.target !== event.currentTarget || event.propertyName !== "transform") return;
    if (phase === "cover") {
      displayedLocation.current = pending.current;
      setDisplayed(pending.current);
      window.scrollTo(0, 0); setPhase("covered");
    } else if (phase === "reveal") {
      setPhase("idle"); endRouteMotion();
    }
  }
  useEffect(() => {
    if (phase !== "covered") return;
    let next;
    const first = requestAnimationFrame(() => { next = requestAnimationFrame(() => setPhase("reveal")); });
    return () => { cancelAnimationFrame(first); cancelAnimationFrame(next); };
  }, [phase]);

  let pages = [{ location: displayed, kind: "base" }];
  if (incoming) pages = direction !== "close"
    ? [{ location: displayed, kind: direction === "project" ? "detail-out" : "works-out" }, { location: incoming, kind: "mask" }]
    : [{ location: incoming, kind: "works-in" }, { location: displayed, kind: "mask" }];

  return <>
    {pages.map(page => <div key={page.location.key} ref={node => { if (node) layers.current.set(page.location.key, node); else layers.current.delete(page.location.key); }}
      className={`page-content${page.kind === "mask" ? " page-mask-layer" : ""}${page.kind === "detail-out" ? " page-detail-out" : ""}${page.kind === "works-out" ? " page-works-out" : ""}${page.kind === "works-in" ? " page-works-in" : ""}${phase === "reveal" ? " page-content-enter" : ""}`}
      inert={phase !== "idle" ? true : undefined} aria-hidden={incoming && page.kind !== "mask" ? true : undefined}>
      {React.cloneElement(children, { location: page.location })}
    </div>)}
    <div className={`page-curtain page-curtain-${phase}`} onTransitionEnd={finishCurtain} aria-hidden="true" />
  </>;
}
