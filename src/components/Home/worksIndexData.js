import { works } from "../Projects/Projects";
import { projects } from "../../data/projectData";

export const indexProjects = [...works.map(project => ({ ...project, comingSoon: Boolean(projects[project.id]?.comingSoon) })), { id: "naia-v2", title: "NAIA v2", categories: ["UX/UI"], comingSoon: true }, { id: "trilha-azul", title: "Trilha Azul", categories: [], comingSoon: true }, { id: "how-it-feels", title: "How It Feels", categories: [], comingSoon: true }];
export const media = Object.fromEntries(works.map(project => {
  const data = projects[project.id];
  const candidates = [project.video ? { video: project.video } : { image: project.image }, ...(data.hero ? [data.hero] : []), ...(data.contentBlocks || [])]
    .map(source => source.video || source.image ? source : source.type === "video" ? { video: source.src } : { image: source.src });
  const seen = new Set();
  return [project.id, candidates.filter(source => {
    const src = source.video || source.image;
    if (!src || seen.has(src)) return false;
    seen.add(src); return true;
  })];
}));
export const modulo = (value, cycle) => ((value % cycle) + cycle) % cycle;
