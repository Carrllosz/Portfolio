import { projects } from "../data/projectData";

export const routeMotion = { active: false };
export const worksMemory = { filter: null, phase: null, mediaIndices: {}, scrollY: 0 };
const resources = new Map();

export function preloadAbout() {
  if (resources.has("about")) return resources.get("about");
  const image = new Image();
  const ready = new Promise(resolve => {
    image.onload = image.onerror = resolve;
    image.src = require("../assets/about-portrait.png");
    if (image.complete) resolve();
  });
  ready.assets = [image];
  resources.set("about", ready);
  return ready;
}

export function preloadProject(id) {
  if (resources.has(id)) return resources.get(id);
  const project = projects[id];
  if (!project || project.comingSoon) return Promise.resolve();
  const blocks = [project.hero, ...(project.contentBlocks || []).filter(block => block.type !== "video").slice(0, 1)].filter(Boolean);
  const retained = [];
  const ready = Promise.all(blocks.map(block => new Promise(resolve => {
    if (block.type === "video") {
      const video = document.createElement("video");
      retained.push(video);
      video.preload = "metadata"; video.muted = true;
      video.onloadedmetadata = video.onerror = resolve;
      video.src = block.src;
    } else {
      const image = new Image(); retained.push(image);
      image.onload = image.onerror = resolve;
      image.src = block.src;
      if (image.complete) resolve();
    }
  })));
  // Keep resource handles alive and share the warm cache between hover and navigation.
  ready.assets = retained;
  resources.set(id, ready);
  return ready;
}

export function beginRouteMotion(scrollY) {
  routeMotion.active = true;
  window.dispatchEvent(new CustomEvent("portfolio-transition-start", { detail: { scrollY } }));
}

export function endRouteMotion() {
  routeMotion.active = false;
  window.dispatchEvent(new Event("portfolio-page-ready"));
}
