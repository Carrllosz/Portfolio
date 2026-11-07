import React from "react";
import WaveText from "./WaveText";
import "./EdgeLink.css";

export default function EdgeLink({ children }) {
  return <a className="edge-link wave-trigger" href="https://www.edge.ufal.br/" target="_blank" rel="noopener noreferrer">{children || <WaveText>edge - centro de inovação</WaveText>}</a>;
}
