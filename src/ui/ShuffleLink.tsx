import { Shuffle, ChevronRight } from "lucide-react";
import { shuffleUrl } from "../application/whiteCourse";
import type { Color, Lang } from "../domain/courses";
import "./shuffle-link.css";

export function ShuffleLink({ id, color, lang }: { id: string; color: Color; lang: Lang }) {
  return (
    <a href={shuffleUrl(id, color)} className="shuffle-link">
      <Shuffle aria-hidden="true" />
      <span>{lang === "es" ? "Variantes al azar" : "Random variations"}</span>
      <ChevronRight aria-hidden="true" />
    </a>
  );
}
