import { useEffect, useState } from "react";
import { exact } from "../infrastructure/eco";
import type { Lang } from "../domain/courses";

// Only match the prefix already played. A later move must not leak a variation.
export function EducationalMatch({ moves, lang }: { moves: string[]; lang: Lang }) {
  const sequence = moves.join(" ");
  const [hit, update] = useState<{ sequence: string; id: string }>();
  useEffect(() => {
    let active = true;
    const prefix = sequence.split(" ");
    if (!sequence || prefix.length < 2 || prefix.length > 110 || exact(prefix).length) return;
    void import("../infrastructure/study-paths.json")
      .then(({ default: paths }) => {
        if (!active) return;
        for (let n = prefix.length - 1; n > 0; n--) {
          const start = prefix.slice(0, n);
          const origin = exact(start).find((l) => l.moves.length === n);
          if (!origin) continue;
          const after = (paths as Record<string, string>)[origin.id];
          if (after && (" " + after + " ").startsWith(" " + prefix.slice(n).join(" ") + " ")) {
            update({ sequence, id: origin.id });
            return;
          }
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [sequence]);
  if (hit?.sequence !== sequence) return null;
  return (
    <a
      className="tf-study-link"
      href={"#study/" + hit.id + "/" + (moves.length % 2 ? "w" : "b") + "/at-" + (moves.length - 1)}
    >
      {lang === "es"
        ? "Continuación educativa · Ver en el tablero"
        : "Teaching continuation · Study on the board"}
    </a>
  );
}
