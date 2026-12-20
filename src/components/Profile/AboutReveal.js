import React, { useEffect, useRef, useState } from "react";

export default function AboutReveal({ children, mask = false, className = "" }) {
  const node = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (preference.matches || !("IntersectionObserver" in window)) { setVisible(true); return; }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setVisible(true); observer.disconnect(); }
    }, { threshold: 0, rootMargin: "0px 0px -24px 0px" });
    observer.observe(node.current);
    const reduce = () => { if (preference.matches) { setVisible(true); observer.disconnect(); } };
    preference.addEventListener("change", reduce);
    return () => { observer.disconnect(); preference.removeEventListener("change", reduce); };
  }, []);
  return <div ref={node} className={`about-reveal${mask ? " has-mask" : ""}${visible ? " is-visible" : ""} ${className}`}><div className="about-reveal-content">{children}</div></div>;
}
