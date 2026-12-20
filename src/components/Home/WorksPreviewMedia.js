import React, { useEffect, useRef } from "react";

export default function WorksPreviewMedia({ source, playing, title }) {
  const video = useRef(null);
  useEffect(() => {
    const element = video.current;
    if (!element) return;
    const sync = () => {
      if (playing && !document.hidden) element.play().catch(() => {});
      else element.pause();
    };
    sync(); document.addEventListener("visibilitychange", sync);
    return () => { document.removeEventListener("visibilitychange", sync); element.pause(); };
  }, [playing, source]);
  return source.video ? <video ref={video} src={source.video} muted loop playsInline preload="metadata" aria-label={title} /> : <img src={source.image} alt={title} decoding="async" />;
}
