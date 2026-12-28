import { ChevronRight } from "lucide-react";
import { londonMain, studyUrl } from "../application/whiteCourse";
import { londonLines } from "../domain/london";
import type { Lang } from "../domain/courses";
import { byId } from "../infrastructure/eco";
import { Diagram } from "./Board";
import "./white-course.css";

export function LondonLink({ lang }: { lang: Lang }) {
  const line = byId.get(londonMain.id);
  if (!line) return null;
  const es = lang === "es";
  return (
    <a href={studyUrl(line.id)} className="ws-spotlight">
      <Diagram fen={line.fen} />
      <span>
        <strong>{es ? "Sistema Londres con blancas" : "London System as White"}</strong>
        <small>
          {es ? "Línea principal y " : "Main line and "}
          {londonLines.length - 1}
          {es ? " variantes" : " variations"}
        </small>
      </span>
      <ChevronRight aria-hidden="true" />
    </a>
  );
}
