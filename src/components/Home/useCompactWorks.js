import { useEffect, useState } from "react";

const queries = ["(max-width: 900px)", "(pointer: coarse)", "(hover: none)"];
const read = () => queries.some(query => window.matchMedia(query).matches);
export default function useCompactWorks() {
  const [compact, setCompact] = useState(read);
  useEffect(() => {
    const media = queries.map(query => window.matchMedia(query));
    const update = () => setCompact(media.some(query => query.matches));
    media.forEach(query => query.addEventListener("change", update));
    return () => media.forEach(query => query.removeEventListener("change", update));
  }, []);
  return compact;
}
