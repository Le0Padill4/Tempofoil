import { Pause, Play, ChevronLeft, ChevronRight, RotateCcw, CornerUpLeft, BookOpen } from "lucide-react";
import { useMemo } from "react";
import { tr } from "./Practice";
import { origin } from "./StudyNotes";
import { lessonCoach } from "../domain/lesson-coach";
import { formatLesson, explainMove } from "../domain/understanding";
import { numbered } from "../application/whiteCourse";
import { type Frame, type PlayedRoute, type Decision, blocks } from "../domain/lesson-activities";
import type { Color, Lang } from "../domain/courses";
import type { Profile } from "../application/profile";
import type { AtlasLine } from "../domain/eco";
import { activeFor } from "../domain/game";
import { fromError } from "../domain/learning";
import { supportedError } from "../domain/evidence";
import type { Exercise } from "../domain/courses";

export type Playback = {
  branch?: { route: PlayedRoute; line: AtlasLine };
  engine?: boolean;
  frames: Frame[];
  index: number;
  paused: boolean;
};
export function PlanPlayer({
  plan,
  set,
  route,
  line,
  p,
}: {
  plan: Playback;
  set: (next?: Playback) => void;
  route: PlayedRoute;
  line: AtlasLine;
  p: Profile;
}) {
  const { frames, index, paused } = plan;
  const { lang } = p;
  const nl = p.notationLang ?? lang;
  const t = tr(lang);
  const { move, index: i, targets } = frames[index];
  const coach = useMemo(() => {
    if (!plan.engine) return lessonCoach(route, i, line.name, lang);
    const detail = explainMove({
      fen: move.before,
      san: move.san,
      continuation: frames.slice(index + 1).map((f) => f.move.san),
      opening: line.name,
    })[lang];
    return { brief: detail.brief, why: detail.strategy };
  }, [plan.engine, route, i, line, lang, move, frames, index]);
  const last = index === frames.length - 1;
  return (
    <div className="ds-plan">
      <div className="ds-status">
        <strong>{t("See the plan", "Ver el plan")}</strong>
        <span>{numbered(move.san, i, nl)}</span>
        <span>
          {index + 1} / {frames.length}
        </span>
      </div>
      <progress value={index + 1} max={frames.length} />
      <div className="ds-actions">
        <button
          aria-label={t("Previous step", "Paso anterior")}
          disabled={!index}
          onClick={() => set({ ...plan, index: index - 1, paused: true })}
        >
          <ChevronLeft />
        </button>
        <button
          className="primary"
          onClick={() => set({ ...plan, index: last ? 0 : index, paused: last ? false : !paused })}
        >
          {last ? <RotateCcw /> : paused ? <Play /> : <Pause />}
          {last ? t("Replay", "Repetir") : paused ? t("Resume", "Reanudar") : t("Pause", "Pausa")}
        </button>
        <button
          aria-label={t("Next step", "Paso siguiente")}
          disabled={last}
          onClick={() => set({ ...plan, index: index + 1, paused: true })}
        >
          <ChevronRight />
        </button>
      </div>
      <div className="ds-why" aria-live="polite">
        <p>{formatLesson(coach.brief, lang, nl)}</p>
        {targets.some((square) => !coach.brief.includes(square)) && (
          <p>
            {t("Under attack from ", "Ataque desde ")}
            {move.to} → {targets.join(", ")}.
          </p>
        )}
        <small>
          {origin(plan.engine ? "engine" : route.steps[i][2], lang)} · {t("Demonstration", "Demostración")}
        </small>
      </div>
      <button className="ds-back" onClick={() => set()}>
        <CornerUpLeft size={16} />
        {t("Return to my position", "Volver a mi posición")}
      </button>
      {last && coach.why && coach.why !== coach.brief && (
        <details>
          <summary>{t("Why?", "¿Por qué?")}</summary>
          <p>{formatLesson(coach.why, lang, nl)}</p>
        </details>
      )}
    </div>
  );
}

export function LessonBlocks({
  items,
  ply,
  lang,
  jump,
}: {
  items: Decision[];
  ply: number;
  lang: Lang;
  jump: (at: number) => void;
}) {
  const t = tr(lang);
  const selected = items.findIndex((q) => q.ply === ply);
  return (
    <div className="ds-list">
      {blocks(items).map((group, i) => (
        <button
          key={group[0].ply}
          aria-current={Math.floor(selected / 10) === i ? "step" : undefined}
          onClick={() => jump(group[0].ply)}
        >
          {t("Block", "Bloque")} {i + 1} · {group.length}
        </button>
      ))}
    </div>
  );
}

export function PersonalExamples({
  p,
  line,
  side,
  start,
}: {
  p: Profile;
  line: AtlasLine;
  side: Color;
  start: (items: Exercise[], mode: "recall") => void;
}) {
  const t = tr(p.lang);
  const games = useMemo(
    () =>
      p.games.filter(
        (g) => g.color === side && activeFor(g, p.sync) && line.moves.every((m, i) => g.moves[i] === m),
      ),
    [line.moves, side, p.games, p.sync],
  );
  return (
    <details open>
      <summary>
        <BookOpen size={16} /> {t("Model games", "Partidas modelo")} · {games.length}
      </summary>
      <p>
        {t(
          "The board shows an educational example. You choose at critical moments. It is not a complete master game.",
          "El tablero muestra un ejemplo educativo. Tú decides en los momentos críticos. No es una partida completa de maestros.",
        )}
      </p>
      {games.map((g) => {
        const moments =
          p.analyses[g.id]?.moves
            .filter((m) => m.color === side && supportedError({ game: g }, m))
            .flatMap((m) => fromError(g, m) ?? []) ?? [];
        return (
          <div key={g.id}>
            <a href={"#analysis/" + g.id}>
              {g.white} · {g.black} · {g.result}
            </a>
            {moments.length > 0 && (
              <button onClick={() => start(moments, "recall")}>
                {t("Solve critical moments", "Resolver momentos críticos")} · {moments.length}
              </button>
            )}
          </div>
        );
      })}
      {!games.length && <a href="#games">{t("Import a completed game", "Importar una partida terminada")}</a>}
    </details>
  );
}
