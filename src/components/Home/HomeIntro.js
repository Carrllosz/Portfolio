import React, { useEffect, useRef, useState } from "react";
import { markIntroSeen } from "./introSession";

const floatingCards = [
  { image: require("../../assets/moobi.png"), x: "8%", y: "-4%", w: "20vw", h: "25vh", dx: "35px", dy: "25px" },
  { image: require("../../assets/home.png"), x: "73%", y: "8%", w: "22vw", h: "24vh", dx: "-40px", dy: "30px" },
  { image: require("../../assets/login-caramelandia.png"), x: "-4%", y: "37%", w: "27vw", h: "27vh", dx: "30px", dy: "-30px" },
  { image: require("../../assets/naia-cover.png"), x: "84%", y: "48%", w: "20vw", h: "34vh", dx: "-30px", dy: "-35px" },
  { image: require("../../assets/moobi-billboard.png"), x: "20%", y: "77%", w: "18vw", h: "26vh", dx: "-30px", dy: "-25px" },
  { image: require("../../assets/posterbradesco.png"), x: "58%", y: "75%", w: "13vw", h: "24vh", dx: "35px", dy: "-35px" },
  { image: require("../../assets/bannerbradesco.png"), x: "42%", y: "5%", w: "15vw", h: "20vh", dx: "-20px", dy: "25px" },
];

export default function HomeIntro({ target, onComplete }) {
  const [givenLetters, setGivenLetters] = useState(0);
  const [cursorAtStart, setCursorAtStart] = useState(false);
  const [letters, setLetters] = useState(0);
  const [slash, setSlash] = useState(false);
  const mark = useRef(null);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      markIntroSeen(); onComplete(); return;
    }
    const timers = [];
    for (let index = 1; index <= 4; index++) {
      timers.push(setTimeout(() => setGivenLetters(index), 250 + (index - 1) * 140));
    }
    const text = "DOS ANJOS";
    for (let index = 1; index <= text.length; index++) {
      timers.push(setTimeout(() => setLetters(index), 950 + (index - 1) * 125));
    }
    timers.push(setTimeout(() => setCursorAtStart(true), 2400));
    timers.push(setTimeout(() => setSlash(true), 2900));
    let animation;
    let cancelled = false;
    timers.push(setTimeout(() => {
      const element = mark.current;
      const destination = target.current;
      if (!element || !destination) return;
      const from = element.getBoundingClientRect();
      const to = destination.getBoundingClientRect();
      animation = element.animate([
        { transform: "translate(0, 0) scale(1)" },
        { transform: `translate(${to.left - from.left}px, ${to.top - from.top}px) scale(${to.width / from.width})` },
      ], { duration: 1100, easing: "cubic-bezier(.65, 0, .35, 1)", fill: "forwards" });
      animation.finished.then(() => { if (!cancelled) { markIntroSeen(); onComplete(); } }).catch(() => {});
    }, 3300));
    return () => { cancelled = true; timers.forEach(clearTimeout); animation?.cancel(); };
  }, [target, onComplete]);
  return <div className="home-opening" role="status" aria-label="João dos Anjos">
    <div className="intro-floating-cards" aria-hidden="true">{floatingCards.map((card, index) => <div key={card.image} className="intro-floating-card" style={{ left: card.x, top: card.y, "--card-width": card.w, "--card-height": card.h, "--drift-x": card.dx, "--drift-y": card.dy, "--float-delay": `${index * 65}ms` }}><img src={card.image} alt="" /></div>)}</div>
    <div ref={mark} className="home-opening-mark" aria-hidden="true"><span className="intro-given-name">{"JOÃO".slice(0, givenLetters)}{givenLetters > 0 && letters === 0 && <span className="intro-given-caret">|</span>}</span><strong>{"DOS ANJOS".slice(0, letters)}{letters > 0 && !slash && <span className={`intro-typing-caret${cursorAtStart ? " is-at-start" : ""}`}>|</span>}<i className={slash ? "intro-slash is-typed" : "intro-slash"}>/</i></strong></div>
  </div>;
}
