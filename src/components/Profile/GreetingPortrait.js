import React, { useEffect, useRef, useState } from "react";
import portrait from "../../assets/about-portrait.png";

const greetings = [
  ["Olá", "pt", "#EE0000"], ["Hello", "en", "#3600EE"], ["Hola", "es", "#D000EE"],
  ["Bonjour", "fr", "#EE4400"], ["Ciao", "it", "#00875A"], ["Hallo", "de", "#0055EE"],
  ["こんにちは", "ja", "#C90055"], ["안녕하세요", "ko", "#7B00EE"], ["你好", "zh", "#007E91"],
  ["Привет", "ru", "#D03B00"], ["مرحبًا", "ar", "#A600D9"], ["नमस्ते", "hi", "#006BBA"],
  ["Γεια σου", "el", "#B80058"], ["Merhaba", "tr", "#006E52"], ["Hej", "sv", "#4A00EE"],
];

export default function GreetingPortrait() {
  const [bubbles, setBubbles] = useState([]);
  const sequence = useRef(0);
  const previous = useRef(null);
  const timers = useRef(new Set());
  useEffect(() => { const pending = timers.current; return () => pending.forEach(clearTimeout); }, []);
  function greet(event, force = false, keyboard = false) {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = keyboard ? rect.width / 2 : event.clientX - rect.left;
    const y = keyboard ? rect.height / 2 : event.clientY - rect.top;
    const now = performance.now(), last = previous.current;
    if (!force && last && (now - last.time < 160 || Math.hypot(x - last.x, y - last.y) < Math.max(36, Math.min(70, rect.width * .18)))) return;
    previous.current = { x, y, time: now };
    const id = sequence.current++;
    const [text, lang, color] = greetings[id % greetings.length];
    setBubbles(current => [...current.slice(-5), { id, text, lang, color, x: x / rect.width * 100, y: y / rect.height * 100 }]);
    const timer = setTimeout(() => { setBubbles(current => current.filter(bubble => bubble.id !== id)); timers.current.delete(timer); }, 2200);
    timers.current.add(timer);
  }
  return <button type="button" className="about-portrait" aria-label="Hover or tap the photo to discover hello in different languages"
    onPointerEnter={event => { if (event.pointerType === "mouse") greet(event, true); }} onPointerMove={event => { if (event.pointerType === "mouse") greet(event); }}
    onPointerLeave={() => { previous.current = null; }} onPointerDown={event => { if (event.pointerType !== "mouse") greet(event, true); }} onClick={event => { if (event.detail === 0) greet(event, true, true); }}>
    <img src={portrait} alt="João dos Anjos outdoors in the afternoon sun" loading="eager" decoding="async" />
    <span className="portrait-greetings" aria-hidden="true">{bubbles.map(bubble => <span key={bubble.id} className="portrait-greeting-position" style={{ left: `${bubble.x}%`, top: `${bubble.y}%` }}><span lang={bubble.lang} dir="auto" className="portrait-greeting" style={{ "--greeting-color": bubble.color }}>{bubble.text}</span></span>)}</span>
  </button>;
}
