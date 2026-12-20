import React from "react";
import WorksIndex from "./WorksIndex";
import useCompactWorks from "./useCompactWorks";
import "./Home.css";

export default function Home() {
  const compact = useCompactWorks();
  return <main className={`works-index-page${compact ? " is-compact" : ""}`} aria-label="Selected projects">
    <WorksIndex />
  </main>;
}
