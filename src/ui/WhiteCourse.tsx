import { OpeningCorrection } from "./OpeningCorrection";
import { ShuffleLink } from "./ShuffleLink";
import { useAutoReply } from "./useAutoReply";
import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, BookOpen, Brain, ChevronLeft, ChevronRight, Undo2 } from "lucide-react";
import { bookEstimate, alternative } from "../application/lessonPath";
import { exploreUrl, londonChapter, londonDetour, numbered, studyUrl } from "../application/whiteCourse";
import { explainWhite, introduction } from "../application/whiteLesson";
import { blackReason } from "../domain/blackReason";
import { historical } from "../application/whiteCurriculum";
import { bookFor } from "../infrastructure/whiteBook";
import { lesson } from "../domain/education";
import type { Color, Exercise, Lang } from "../domain/courses";
import { lessonLine, exact } from "../infrastructure/eco";
import { Board } from "./Board";
import type { Study } from "../domain/learning";
import CourseBranches from "./WhiteBranches";
import { RatedBoard } from "./PositionMeter";
import "./white-course.css";

type Props = {
  id: string;
  color: Color;
  lang: Lang;
  elo: number;
  study: Study;
  onMiss: (q: Exercise) => void;
  start: (items: Exercise[], mode: "guided" | "recall") => void;
};

// A demonstration never records a grade, replaces a saved drill or gives XP.
// The line is the single source for every displayed position and reply.
export default function CourseLesson({ id, lang, elo, study, start, color, onMiss }: Props) {
  const t = (en: string, es: string) => (lang === "es" ? es : en);
  const black = color === "b";
  const book = bookFor(color);
  const requested = lessonLine(id);
  // A one-ply catalog entry is an opening prompt, not a Black decision.
  const course = requested && book.family(requested);
  const line =
    black && requested?.moves.length === 1
      ? course?.main
      : requested?.sourceId && !black
        ? undefined
        : requested;
  const chapter = !black ? londonChapter(id) : undefined;
  const explain = black ? blackReason : explainWhite;
  const isMain = course?.main.id === line?.id;
  const [ply, seek] = useState<number>(() => {
    const saved = history.state?.demonstration;
    return saved?.id === id &&
      (saved.color ?? "w") === color &&
      Number.isInteger(saved.ply) &&
      line?.fens[saved.ply]
      ? saved.ply
      : 0;
  });
  const [other, setOther] = useState("");
  const [automatic, toggle] = useState<boolean>(
    () => black && history.state?.demonstration?.automatic !== false,
  );
  const [replaying, pause] = useState<boolean>(() => !!history.state?.demonstration?.review);
  const heading = useRef<HTMLHeadingElement>(null);
  const strip = useRef<HTMLFieldSetElement>(null);
  const intro = useMemo(
    () => line && course && introduction(course, line, lang, elo, color),
    [course, line, lang, elo, color],
  );
  const current = ply - 1;
  const visual = useMemo(
    () => (line && ply ? explain(line, current, lang, elo, true) : undefined),
    [line, ply, current, lang, elo, explain],
  );
  const turn = ply % 2 === (black ? 1 : 0) && !!line?.moves[ply];
  const prompt = useMemo(
    () => (line && turn ? explain(line, ply, lang, elo) : undefined),
    [line, turn, ply, lang, elo, explain],
  );
  function jump(target: number, review = false, auto = automatic) {
    setOther("");
    pause(review);
    history.replaceState(
      { ...history.state, demonstration: { id, color, ply: target, review, automatic: auto } },
      "",
    );
    seek(target);
  }
  const pending = black && automatic && !replaying && !turn && !!line?.moves[ply];
  useAutoReply(ply, pending, ply === 0 ? 550 : 2400, () => jump(ply + 1));
  useLayoutEffect(() => {
    heading.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, []);
  useLayoutEffect(() => {
    const moves = strip.current;
    const mark = moves?.querySelector<HTMLElement>('[aria-current="step"]');
    if (moves)
      moves.scrollLeft = ply && mark ? mark.offsetLeft - (moves.clientWidth - mark.clientWidth) / 2 : 0;
  }, [ply]);
  if (!line || !course || !intro) return <a href="#openings">{t("All openings", "Todas las aperturas")}</a>;
  const { moves, fens, uci, warnings } = line;
  const last = ply === moves.length;
  const demo = turn && !warnings[ply];
  const { plan, delta } = intro;
  const fen = fens[ply];
  const name = chapter?.title[lang] ?? (isMain ? course[lang] : lang === "es" ? line.nameEs : line.name);
  const launch = (mode: "guided" | "recall") => start(lesson(line, color, mode, elo), mode);
  const manual = (answer: string) => {
    if (answer === moves[ply]) jump(ply + 1);
    else {
      if (!other) {
        const question = lesson(line, color, "recall", elo).find((q) => q.ply === ply);
        if (question) onMiss(question);
      }
      setOther(answer);
    }
  };
  return (
    <div className="white-study" data-side={color}>
      <div className="ws-heading">
        <a
          href={black ? "#openings/black" : "#openings/white"}
          aria-label={
            black ? t("All Black courses", "Cursos con negras") : t("All White courses", "Cursos con blancas")
          }
        >
          <ArrowLeft aria-hidden="true" />
        </a>
        <div>
          <small>
            {black ? t("Black", "Negras") : t("White", "Blancas")} · {line.eco} ·{" "}
            {isMain
              ? t("Main line", "Línea principal")
              : chapter
                ? t("London variation", "Variante del Londres")
                : t("Variation", "Variante")}
          </small>
          <h1 ref={heading} tabIndex={-1}>
            {name}
          </h1>
        </div>
      </div>
      <div className="ws-board">
        <RatedBoard color={color} fen={fen} lang={lang} estimate={bookEstimate(fen, line)}>
          <Board
            lang={lang}
            fen={fen}
            color={color}
            last={uci[current]}
            arrows={demo ? [uci[ply]] : visual?.arrows}
            marks={demo ? undefined : visual?.marks}
            onMove={demo ? manual : undefined}
          />
        </RatedBoard>
        <fieldset className="ws-moves" ref={strip} aria-label={t("Moves of the line", "Jugadas de la línea")}>
          <button
            onClick={() => jump(0)}
            aria-label={t("Initial position", "Posición inicial")}
            aria-current={!ply ? "step" : undefined}
          >
            <Undo2 aria-hidden="true" />
          </button>
          {moves.map((san, i) => (
            <button
              key={numbered(san, i, lang)}
              aria-current={ply === i + 1 ? "step" : undefined}
              data-side={i % 2 ? "b" : "w"}
              onClick={() => jump(i + 1, true)}
            >
              {numbered(san, i, lang)}
            </button>
          ))}
        </fieldset>
      </div>
      <section className="ws-guide">
        {(!ply || (black && ply === 1)) && (
          <div className="ws-plan">
            <h2>{t("Main idea", "Idea principal")}</h2>
            {line.sourceId && (
              <strong>{t("Tempofoil example after 1.c3", "Ejemplo de Tempofoil tras 1.c3")}</strong>
            )}
            {delta && <strong>{delta}</strong>}
            <p>{plan}</p>
            {historical(line, color) && (
              <small className="ws-risk">
                {t(
                  "Study the historical error here. You will practise its correction.",
                  "Aquí verás el error histórico. En la práctica jugarás la corrección.",
                )}
              </small>
            )}
          </div>
        )}
        <div aria-live="polite" aria-atomic="true" className="ws-moment">
          {!!ply && (
            <div className={current % 2 === (black ? 0 : 1) ? "ws-reply" : ""}>
              <strong>
                {current % 2 ? t("Black · ", "Negras · ") : t("White · ", "Blancas · ")}
                {numbered(moves[current], current, lang)}
              </strong>{" "}
              <p>{visual?.why}</p>
            </div>
          )}
          {turn && (
            <div>
              <strong>
                {demo ? t("Try ", "Juega ") : t("Historical move · ", "Jugada histórica · ")}
                {numbered(moves[ply], ply, lang)}
              </strong>
              {other ? (
                <OpeningCorrection
                  reveal={demo}
                  played={other}
                  expected={moves[ply]}
                  lang={lang}
                  fen={fen}
                  context={
                    (chapter && londonDetour(ply, other, moves[ply], lang)) ||
                    alternative({ ply }, line, other, lang, exact)
                  }
                />
              ) : (
                <p>{prompt?.why}</p>
              )}
            </div>
          )}
          {!!ply && !turn && !last && (
            <small>
              {black
                ? pending
                  ? t("White will reply automatically.", "Las blancas responderán solas.")
                  : t(
                      "Continue to see White’s reply.",
                      "Pulsa Continuar para ver la respuesta de las blancas.",
                    )
                : t("Continue to see Black’s reply.", "Pulsa Continuar para ver la respuesta de las negras.")}
            </small>
          )}
        </div>
        <div className="ws-controls">
          <button
            aria-label={t("Back one move", "Retroceder una jugada")}
            disabled={!ply}
            onClick={() => jump(ply - 1, true)}
          >
            <ChevronLeft aria-hidden="true" />
          </button>
          {last ? (
            <button className="primary" onClick={() => launch("recall")}>
              <Brain aria-hidden="true" />
              {t("Practise the line", "Practicar la línea")}
            </button>
          ) : (
            <button className="primary" onClick={() => jump(ply + 1)}>
              {turn ? t("Show ", "Mostrar ") + numbered(moves[ply], ply, lang) : t("Continue", "Continuar")}
              <ChevronRight aria-hidden="true" />
            </button>
          )}
        </div>
        <a className="ws-course-link" href={"#study/" + line.id + "/" + color + (ply ? "/at-" + ply : "")}>
          <BookOpen aria-hidden="true" />
          {last
            ? t("Continue to the middlegame", "Seguir al medio juego")
            : t("Full lesson to the middlegame", "Lección completa hasta el medio juego")}
        </a>
        <div className="ws-start">
          <button onClick={() => launch("guided")}>
            <BookOpen aria-hidden="true" />
            {t("Guided lesson", "Lección guiada")}
          </button>
          {!last && (
            <button onClick={() => launch("recall")}>
              <Brain aria-hidden="true" />
              {t("From memory", "De memoria")}
            </button>
          )}
          <ShuffleLink id={line.id} color={color} lang={lang} />
        </div>
        <small>
          {black
            ? t(
                "You play Black. Review any move to pause the reply.",
                "Tú juegas con negras. Toca una jugada anterior para detener la respuesta.",
              )
            : t(
                "You always play White. Start practice from move one when you’re ready.",
                "Tú siempre juegas con blancas. Cuando estés listo, practica desde la primera jugada.",
              )}
        </small>
        {black && (
          <label className="ws-auto">
            <input
              type="checkbox"
              checked={automatic}
              onChange={(e) => {
                toggle(e.target.checked);
                jump(ply, false, e.target.checked);
              }}
            />
            {t("Automatic White moves", "Respuesta automática de las blancas")}
          </label>
        )}
        {!isMain && (
          <a href={studyUrl(course.main.id, color)}>
            {t("Back to the main line", "Volver a la línea principal")} <ArrowRight aria-hidden="true" />
          </a>
        )}
        <a href={exploreUrl(line, color)}>
          {t("Explore this position", "Explorar esta línea")} <ArrowRight aria-hidden="true" />
        </a>
        <details className="ws-syllabus">
          <summary>
            {t("Course outline", "Contenido del curso")} · {course[lang]}
          </summary>
          <CourseBranches color={color} line={line} lang={lang} study={study} />
        </details>
      </section>
    </div>
  );
}
