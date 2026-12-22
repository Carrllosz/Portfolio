import React from "react";
import EdgeLink from "../EdgeLink";
import GreetingPortrait from "./GreetingPortrait";
import EmailContact from "./EmailContact";
import AboutReveal from "./AboutReveal";
import bahia from "../../assets/home-bahia.png";
import alagoas from "../../assets/home-alagoas.png";
import brazil from "../../assets/about-brazil.png";
import WaveText from "../WaveText";
import "../DarkPages.css";
import "./Profile.css";

const experience = [
  ["ux/ui designer", "edge - centro de inovação", "mar 2026", "present"],
  ["process designer", "nees", "nov 2025", "dez 2026"],
  ["product designer", "automining", "oct 2024", "feb 2026"],
  ["research", "orion", "may 2025", "dec 2025"],
  ["pmo intern", "mineração vale verde", "apr 2023", "oct 2024"],
];

function Entry({ title, organization, qualification, start, end }) {
  return <div className="about-history-entry"><h3>{title}</h3>{organization && <p className="about-institution">{organization}</p>}{qualification && <p className="about-qualification">{qualification}</p>}{start && <p className="about-history-date">{start}{end && <> <span className="home-slash">—</span> {end}</>}</p>}</div>;
}

function ContactLinks({ compact = false }) {
  return <div className={`about-contact-links${compact ? " is-compact" : ""}`}><EmailContact /><a className="wave-trigger" href="https://www.linkedin.com/in/carrllosz" target="_blank" rel="noopener noreferrer"><WaveText>LinkedIn</WaveText><svg className="about-external-icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M7 17 17 7M7 7h10v10" /></svg></a></div>;
}

export default function Profile() {
  return <main id="profile" className="about-page about-editorial dark-page">
    <section className="about-hero" aria-label="About João">
      <div className="about-hero-copy">
        <AboutReveal mask><h1 className="about-hero-title"><span>JOÃO</span><span>DOS ANJOS</span></h1></AboutReveal>
        <AboutReveal><p className="about-positioning">Design at the intersection of creativity and technology.</p></AboutReveal>
        <AboutReveal><div className="about-biography">
          <p>I’m a Brazilian designer, born in <span className="about-place" tabIndex={0}>Bahia<img src={bahia} alt="Map of Bahia" /></span>, but raised in <span className="about-place" tabIndex={0}>Alagoas<img src={alagoas} alt="Map of Alagoas" /></span>. My journey has taken me through different places and creative environments, shaping a multidisciplinary perspective that continues to influence my work everyday.</p>
          <p>With a background in Computer Science and a strong connection to design, I explore the digital ways to create through strategy, experience and innovation.</p>
          <p>I’m driven by ideas, transforming them into visuals that feel alive, expressive and accessible. From startups to large corporations, I've had the opportunity to bring ideas to life across different projects and teams.</p>
          <p>Today, i lead some projects as a UX/UI Designer at <EdgeLink />, one of <span className="about-brazil" tabIndex={0}><span className="about-brazil-name">Brazil</span><img src={brazil} alt="" aria-hidden="true" /></span>’s largest innovation centers.</p>
        </div></AboutReveal>
        <AboutReveal><ContactLinks compact /></AboutReveal>
      </div>
      <AboutReveal className="about-hero-photo"><figure><GreetingPortrait /><figcaption>Born in Bahia. Raised in Alagoas.</figcaption></figure></AboutReveal>
    </section>

    <section className="about-manifesto" aria-label="Strategy, experience and innovation">{["STRATEGY", "EXPERIENCE", "INNOVATION"].map(word => <AboutReveal mask key={word}><h2><span className="home-slash" aria-hidden="true">/</span><span>{word}</span></h2></AboutReveal>)}</section>

    <section className="about-history" aria-label="Professional and academic journey">
      <AboutReveal><section className="about-history-column about-work-experience"><h2>Work Experience</h2>{experience.map(([title, organization, start, end]) => <Entry key={organization} {...{title, organization, start, end}} />)}</section></AboutReveal>
      <AboutReveal><section className="about-history-column"><h2>Education</h2><Entry title="computer science" organization="ufal" qualification="undergraduate degree" /><Entry title="ux e design de produtos digitais" organization="puc minas" qualification="postgraduate degree" /></section></AboutReveal>
      <AboutReveal><section className="about-history-column"><h2>Recognition</h2><Entry title="festival curicaca" organization="ABDI" start="11 october 2025" /></section></AboutReveal>
    </section>

    <section className="about-talk" aria-label="Get in touch"><AboutReveal mask><h2>LET’S TALK.</h2></AboutReveal><AboutReveal><ContactLinks /></AboutReveal></section>
  </main>;
}
