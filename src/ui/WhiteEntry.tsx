import { ChevronRight } from "lucide-react";
import { fullLesson } from "../application/opening-library";
import { studyUrl } from "../application/whiteCourse";
import type { CourseFamily } from "../application/whiteCurriculum";
import type { Color, Lang } from "../domain/courses";
import type { AtlasLine } from "../domain/eco";
import { bookFor, courseSearch } from "../infrastructure/whiteBook";
import { Diagram, Piece } from "./Board";
import { LondonLink } from "./LondonLink";
import "./white-course.css";

export function CourseEntry({
  lang,
  query,
  selected,
  side,
}: {
  lang: Lang;
  query?: string;
  selected?: AtlasLine;
  side?: Color | "both" | "all";
}) {
  const es = lang === "es";
  const sides: Color[] = side === "b" || side === "w" ? [side] : ["w", "b"];
  const entries = sides.flatMap((color) => {
    const group = selected
      ? bookFor(color).family(selected)
      : query?.trim()
        ? courseSearch(query, lang, "", color)[0]
        : undefined;
    if (query?.trim() && !group) return [];
    return [{ color, group }];
  });
  if (!entries.length) return null;
  return (
    <div className="ws-entry">
      {entries.map(({ color }) => {
        const black = color === "b";
        return (
          <a
            key={color}
            className="ws-spotlight ws-index"
            href={black ? "#openings/black" : "#openings/white"}
          >
            <i className="ws-side" data-color={color} aria-hidden="true">
              <Piece color={color} type="n" />
            </i>
            <span>
              <strong>
                {black
                  ? es
                    ? "Aprende con negras"
                    : "Learn as Black"
                  : es
                    ? "Aprende con blancas"
                    : "Learn as White"}
              </strong>
              <small>
                {black
                  ? es
                    ? "Las blancas juegan solas"
                    : "White moves automatically"
                  : es
                    ? "Idea, línea principal y variantes"
                    : "Idea, main line and variations"}
              </small>
            </span>
            <ChevronRight aria-hidden="true" />
          </a>
        );
      })}
      {entries.map(({ color, group }) => {
        if (!group && color === "w") return <LondonLink key={color} lang={lang} />;
        const course = group ?? bookFor(color).families.find((g) => g.key === "Caro-Kann Defense");
        return course && <Example key={color} group={course} lang={lang} color={color} />;
      })}
    </div>
  );
}

function Example({ group, lang, color }: { group: CourseFamily; lang: Lang; color: Color }) {
  const es = lang === "es";
  return (
    <div>
      <a href={fullLesson(group.main.id, color)} className="ws-spotlight">
        <Diagram fen={group.main.fen} color={color} />
        <span>
          <strong>
            {group[lang]}
            {color === "b" ? (es ? " con negras" : " as Black") : es ? " con blancas" : " as White"}
          </strong>
          <small>{es ? "Empezar por la línea principal" : "Start with the main line"}</small>
        </span>
        <ChevronRight aria-hidden="true" />
      </a>
      <a className="ws-long" href={studyUrl(group.main.id, color)}>
        {es ? "Lección breve" : "Short lesson"} · {group[lang]} ·{" "}
        {color === "w" ? (es ? "Blancas" : "White") : es ? "Negras" : "Black"}
      </a>
    </div>
  );
}
