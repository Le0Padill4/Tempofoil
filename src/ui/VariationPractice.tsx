import { bishopChallenge, hintAction, hintFor, solutionLevel } from "../domain/teaching";
import { useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  Lightbulb,
  Shuffle,
  ArrowLeftRight,
  ChevronLeft,
  ChevronRight,
  Check,
} from "lucide-react";
import { practiceFor } from "../infrastructure/variationPractice";
import { OpeningCorrection } from "./OpeningCorrection";
import { personalDrills, type Study, type Report } from "../domain/learning";
import type { Profile } from "../application/profile";
import { opponentModel, opponents, seeded, styles, type Style } from "../application/opponent";
import { Chess } from "chess.js";
import { missedOpenings, nextMistake } from "../application/openingReview";
import { exact } from "../infrastructure/eco";
import { alternative, bookEstimate } from "../application/lessonPath";
import { numbered, notation, shuffleUrl, studyUrl } from "../application/whiteCourse";
import { lineName } from "../application/whiteCurriculum";
import { walk, type Branch } from "../application/variationTree";
import { coach } from "../domain/coach";
import { copy, type Color, type Exercise, type Lang } from "../domain/courses";
import { Board } from "./Board";
import { RatedBoard } from "./PositionMeter";
import { useAutoReply } from "./useAutoReply";
import "./white-course.css";
import "./variation-practice.css";

type Props = {
  profile: Profile;
  rows: Report[];
  onSpar: (fen: string, color: Color, source?: string) => void;
  onRepertoire: (items: Exercise[]) => void;
  color: Color;
  lang: Lang;
  id: string;
  study: Study;
  record: (exercise: Exercise, correct: boolean, assisted: boolean, sourceId: string) => void;
};
type Round = {
  selection?: {
    san: string;
    total: number;
    count: number;
    errors: number;
    match: boolean;
    source?: Branch["source"];
  };
  repeatAt?: number;
  checkpoint?: { count: number; previous?: number; assisted: boolean };
  moves: string[];
  hint: number;
  tried: string;
  clean: number;
  number: number;
};
function fresh(number = 1): Round {
  return { moves: [], hint: 0, tried: "", clean: 0, number };
}
function begin(number: number, order?: string[]): Round {
  return order ? { ...fresh(number), moves: order, repeatAt: order.length } : fresh(number);
}
function restore(key: string, root: Branch, order?: string[]) {
  const saved = history.state?.variation;
  if (saved?.key === key && Array.isArray(saved.moves) && walk(root, saved.moves)) return saved as Round;
  return begin(1, order);
}
function explain(before: Branch, move: Branch, lang: Lang) {
  return coach({ fen: before.fen, solutions: [move.san] }, lang);
}
export default function VariationPractice(props: Props) {
  const { id, color, lang } = props;
  const practice = useMemo(() => practiceFor(id, color), [id, color]);
  if (!practice) return <a href="#openings">{lang === "es" ? "Todas las aperturas" : "All openings"}</a>;
  return <Play {...props} practice={practice} />;
}
function Play({
  id,
  color,
  lang,
  record,
  practice,
  study,
  profile,
  rows,
  onSpar,
  onRepertoire,
}: Props & { practice: NonNullable<ReturnType<typeof practiceFor>> }) {
  const t = (en: string, es: string) => (lang === "es" ? es : en);
  const { group, root, key, reply } = practice;
  const names = useMemo(() => opponents(rows, color), [rows, color]);
  const opts = history.state?.model;
  const [style, selectStyle] = useState<Style>(() =>
    opts?.key === key && styles.includes(opts.style) ? opts.style : "random",
  );
  const [seed, setSeed] = useState<string>(() =>
    opts?.key === key && typeof opts.seed === "string" ? opts.seed : "",
  );
  const [selected, choose] = useState<string>(() =>
    opts?.key === key && typeof opts.name === "string" ? opts.name : "",
  );
  const name = names.includes(selected) ? selected : names[0];
  useLayoutEffect(() => {
    history.replaceState({ ...history.state, model: { key, style, seed, name } }, "");
  }, [key, style, seed, name]);
  const { lines, tempo, elo, ratingKnown } = profile;
  const useModel = style !== "random" || seed !== "";
  const model = useMemo(
    () =>
      useModel
        ? opponentModel(
            rows,
            { lines, tempo, elo, ratingKnown, study, opponent: style === "opponent" ? name : undefined },
            color,
          )
        : undefined,
    [rows, lines, tempo, elo, ratingKnown, color, useModel, study, style, name],
  );

  const labels = {
    random: t("Shuffle without repeats", "Azar sin repeticiones"),
    positional: t("Positional development", "Desarrollo posicional"),
    unfamiliar: t("Unfamiliar reply", "Respuesta poco conocida"),
    frequency: t("Observed frequencies", "Frecuencia observada"),
    opponent: t("Specific opponent", "Rival concreto"),
    adaptive: t("Adapt to my misses", "Según mis errores"),
    common: t("Common replies", "Respuestas habituales"),
    weak: t("My weak variations", "Mis variantes difíciles"),
    unprepared: t("Unprepared replies", "Respuestas sin preparar"),
    tactical: t("Traps and tactics", "Trampas y táctica"),
    family: t("Selected family", "Familia elegida"),
    repertoire: t("Full repertoire", "Todo mi repertorio"),
  };
  const mistake = useMemo(() => nextMistake(missedOpenings(study), root, color), [study, root, color]);
  const [round, setRound] = useState(() => restore(key, root, mistake));
  const [review, seek] = useState<number>();
  const { moves, clean, hint, tried } = round;
  const ply = moves.length;
  const path = useMemo(() => {
    const visited = walk(root, moves);
    if (!visited) throw Error("Unknown practice path");
    return visited;
  }, [root, moves]);
  const node = path[ply];
  const repeat = round.repeatAt !== undefined;
  const done = repeat ? ply > Number(round.repeatAt) : !node.next.size;
  const side = color === "w" ? 0 : 1;
  const other = color === "w" ? "b" : "w";
  const lessonId = practice.lessonId;
  const turn = !done && ply % 2 === side;
  const pending = !turn && !done;
  const shown = review ?? ply;
  const board = path[shown];
  const suggestion = node.next.values().next().value;
  const target = turn && hint && suggestion ? hintFor(node.fen, suggestion.san, hint, lang, elo) : undefined;
  const spanish = suggestion && tried === "Bb5" && bishopChallenge(node.fen, suggestion.san);
  const helped = !!hint;
  const extra = suggestion?.source === "engine";
  const total = repeat ? Number(done) : Math.floor((ply + 1 - side) / 2);
  const strip = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const recorded = useRef<Round | null>(null);
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
    heading.current?.focus({ preventScroll: true });
  }, []);
  useLayoutEffect(() => {
    const row = strip.current;
    const mark = row?.querySelector<HTMLElement>('[aria-current="step"]');
    if (row) row.scrollLeft = shown && mark ? mark.offsetLeft - (row.clientWidth - mark.clientWidth) / 2 : 0;
  }, [shown]);
  function save(next: Round) {
    history.replaceState({ ...history.state, variation: { ...next, key } }, "");
    setRound(next);
  }
  function advance(san: string, point = false, selection?: Round["selection"]) {
    save({
      ...round,
      checkpoint: undefined,
      selection,
      moves: [...moves, san],
      clean: clean + Number(point),
      hint: 0,
      tried: "",
    });
  }
  useAutoReply(ply, pending, ply === 0 ? 480 : 820, () => {
    if (!model || style === "repertoire") return advance(reply(node, moves));
    const value = model.choose(
      node,
      style,
      group.main.family,
      seed === "" ? Math.random : seeded(Number(seed) + Math.imul(101, round.number) + ply),
    );
    if (!value) return advance(reply(node, moves));
    if (value.offBook)
      return onSpar(
        value.fen,
        color,
        notation(value.san, lang) +
          " · " +
          value.count +
          "/" +
          value.total +
          " " +
          t("observed games. Continue with Stockfish.", "partidas observadas. Continúa con Stockfish."),
      );
    advance(value.san, false, value);
  });
  function grade(preferred: Branch, correct: boolean, assisted: boolean) {
    const solutions = [preferred.san, ...[...node.next.keys()].filter((s) => s !== preferred.san)];
    const exercise: Exercise = {
      kind: "opening",
      line: `shuffle-${group.main.id}`,
      order: correct ? undefined : moves,
      fen: node.fen,
      last: node.uci || undefined,
      ply,
      solutions,
      title: copy(group.en, group.es),
      detail: copy("Random variations", "Variantes al azar"),
      hint: copy(explain(node, preferred, "en").why, explain(node, preferred, "es").why),
    };
    record(exercise, correct, assisted, preferred.line.sourceId ?? preferred.line.id);
  }
  // A browser reload can restore history.state before an IndexedDB write
  // committed. Recover the missed decision only against its original history.
  const checkedRestore = useRef(false);
  useLayoutEffect(() => {
    if (checkedRestore.current) return;
    checkedRestore.current = true;
    const prior = round.checkpoint;
    if (!prior || !turn || !suggestion || !tried || node.next.has(tried)) return;
    if (prior.count === study.history.length && prior.previous === study.history.at(-1)?.at) {
      grade(suggestion, false, prior.assisted);
    }
  });
  function move(san: string) {
    if (!turn || !suggestion || recorded.current === round) return;
    const next = node.next.get(san);
    if (!tried) {
      recorded.current = round;
      grade(next ?? suggestion, !!next, helped);
    }
    if (next) advance(san, !tried && !helped);
    else
      save({
        ...round,
        tried: san,
        checkpoint: tried
          ? round.checkpoint
          : { count: study.history.length, previous: study.history.at(-1)?.at, assisted: helped },
      });
  }
  function nextRound() {
    window.scrollTo(0, 0);
    heading.current?.focus({ preventScroll: true });
    seek(undefined);
    // Intersperse one blind position between full rounds. A failed
    // review returns after another round, never in a loop of retries.
    save(begin(round.number + Number(!repeat), repeat ? undefined : mistake));
  }
  const completed = done && practice.reached(path);
  const previous = path[shown - 1];
  const label = color === "w" ? t("White", "Blancas") : t("Black", "Negras");
  const opponent = color === "w" ? t("Black", "Negras") : t("White", "Blancas");
  return (
    <div className="white-study variation-play" data-side={color}>
      <div className="ws-heading">
        <a href={studyUrl(lessonId, color)} aria-label={t("Back to lesson", "Volver a la lección")}>
          <ArrowLeft aria-hidden="true" />
        </a>
        <div>
          <small>
            {label} · {repeat ? t("Review", "Repaso") : `${t("Round", "Ronda")} ${round.number}`}
          </small>
          <h1 ref={heading} tabIndex={-1}>
            {group[lang]}
          </h1>
        </div>
        <a
          href={shuffleUrl(group.main.sourceId ?? id, other)}
          aria-label={
            color === "w" ? t("Play as Black", "Jugar con negras") : t("Play as White", "Jugar con blancas")
          }
          title={
            color === "w" ? t("Play as Black", "Jugar con negras") : t("Play as White", "Jugar con blancas")
          }
        >
          <ArrowLeftRight aria-hidden="true" />
        </a>
      </div>
      <div className="ws-board">
        <RatedBoard color={color} fen={board.fen} estimate={bookEstimate(board.fen, board.line)} lang={lang}>
          <Board
            lang={lang}
            color={color}
            fen={board.fen}
            last={board.uci || undefined}
            onMove={turn ? move : undefined}
            arrows={target?.arrow ? [target.arrow] : undefined}
            marks={target?.marks}
            feedback={
              tried && !spanish
                ? { kind: "retry", move: tried }
                : pending && ply
                  ? { kind: "correct", move: node.uci }
                  : undefined
            }
          />
        </RatedBoard>
        <div className="ws-moves variation-strip" ref={strip}>
          {!ply && <small>{t("Starting position", "Posición inicial")}</small>}
          {moves.map((san, i) =>
            done ? (
              <button
                key={numbered(san, i, lang)}
                aria-current={i + 1 === shown ? "step" : undefined}
                onClick={() => seek(i + 1)}
              >
                {numbered(san, i, lang)}
              </button>
            ) : (
              <span key={numbered(san, i, lang)} aria-current={i + 1 === shown ? "step" : undefined}>
                {numbered(san, i, lang)}
              </span>
            ),
          )}
        </div>
      </div>
      <section className="ws-guide">
        <div className="variation-stats">
          <strong>
            <Shuffle aria-hidden="true" />
            {repeat
              ? t("Retry a missed position", "Repasa tu error")
              : t("Random variations", "Variantes al azar")}
          </strong>
          {total > 0 && (
            <span>
              {clean}/{total} {t("unaided", "sin ayuda")}
            </span>
          )}
        </div>
        {round.selection && (
          <small className="opponent-proof">
            {notation(round.selection.san, lang)} ·{" "}
            {round.selection.total
              ? `${round.selection.count}/${round.selection.total} ${t("games here", "partidas aquí")}`
              : t("No personal sample", "Sin muestra propia")}
            {round.selection.errors > 0 &&
              ` · ${round.selection.errors} ${t("confirmed errors", "errores confirmados")}`}
            {(round.selection.count === 0 || round.selection.total < 5) &&
              ` · ${round.selection.source === "engine" ? "Stockfish" : t("catalog support", "apoyo del catálogo")}`}
            {!round.selection.match &&
              ` · ${t("No matching reply, alternative drawn", "Sin coincidencias, se sorteó una alternativa")}`}
          </small>
        )}
        <div className="ws-moment" role="status">
          {done ? (
            <>
              <div>
                <strong>
                  <Check aria-hidden="true" />
                  {repeat
                    ? t("Review complete", "Repaso completado")
                    : t("Round complete", "Ronda completada")}
                </strong>
                {completed && <p>{lineName(completed, lang)}</p>}
              </div>
              <div className="variation-review">
                <button
                  disabled={shown <= 1}
                  aria-label={t("Previous move", "Jugada anterior")}
                  onClick={() => seek(shown - 1)}
                >
                  <ChevronLeft />
                </button>
                <b>{numbered(board.san, shown - 1, lang)}</b>
                <button
                  disabled={shown >= ply}
                  aria-label={t("Next move", "Jugada siguiente")}
                  onClick={() => seek(shown + 1)}
                >
                  <ChevronRight />
                </button>
              </div>
              <p>
                {board.source === "engine"
                  ? "Stockfish · "
                  : board.source === "correction"
                    ? t("Correction · ", "Corrección · ")
                    : ""}
                {explain(previous, board, lang).why}
              </p>
              {(shown - 1) % 2 === side && previous.next.size > 1 && (
                <small>
                  {t("Other replies", "También podías jugar")} ·{" "}
                  {[...previous.next.keys()]
                    .filter((san) => san !== board.san)
                    .map((san) => notation(san, lang))
                    .join(", ")}
                </small>
              )}
            </>
          ) : pending ? (
            <strong>
              {ply ? t("Correct. ", "Bien. ") : ""}
              {opponent}
              {t(" to play…", " juegan…")}
            </strong>
          ) : (
            <div>
              <strong>
                {ply ? `${opponent} · ${numbered(node.san, ply - 1, lang)}` : t("Your move", "Tu turno")}
              </strong>
              {tried && suggestion ? (
                <OpeningCorrection
                  reveal={hint >= solutionLevel}
                  notationLang={profile.notationLang}
                  lang={lang}
                  fen={node.fen}
                  played={tried}
                  expected={suggestion.san}
                  extra={extra}
                  context={
                    spanish
                      ? t(
                          "A valid alternative, the Ruy Lopez. Try putting pressure on f7.",
                          "Alternativa válida, la apertura Española. Busca cómo presionar f7.",
                        )
                      : extra
                        ? undefined
                        : alternative({ order: moves, ply }, undefined, tried, lang, exact)
                  }
                />
              ) : (
                <p>
                  {ply
                    ? t("How do you respond?", "¿Cómo respondes?")
                    : t(
                        "Play the opening move. Your opponent will vary the replies.",
                        "Haz la primera jugada. El rival irá cambiando sus respuestas.",
                      )}
                </p>
              )}
              {extra && !tried && (
                <small>
                  {t("Stockfish exercise beyond the book.", "Ejercicio de Stockfish fuera del libro.")}
                </small>
              )}
              {target && suggestion && !(tried && target.arrow) && (
                <div className="variation-hint">
                  {!target.arrow ? (
                    target.text
                  ) : (
                    <>
                      <strong>{numbered(suggestion.san, ply, lang)}</strong> {target.text}
                    </>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
        <div className="ws-controls">
          {!done && (
            <button
              disabled={!turn || hint >= solutionLevel}
              onClick={() => save({ ...round, hint: hint + 1 })}
            >
              <Lightbulb aria-hidden="true" />
              {hint ? hintAction(hint, lang) : t("Hint", "Pista")}
            </button>
          )}
          <button className={done ? "primary" : ""} onClick={nextRound}>
            <Shuffle aria-hidden="true" />
            {repeat
              ? done
                ? t("Continue", "Continuar")
                : t("Later", "Más tarde")
              : t("New round", "Otra ronda")}
          </button>
        </div>
        {done && !new Chess(node.fen).isGameOver() && (
          <button onClick={() => onSpar(node.fen, color)}>
            {t("Continue against Stockfish", "Continuar contra Stockfish")}
          </button>
        )}
        {done && completed && (
          <a href={studyUrl(completed.id, color)}>
            {t("Study this line", "Estudiar esta línea")} <ChevronRight />
          </a>
        )}
        {!done && !tried && !repeat && (
          <small>
            {t(
              "Any move in this opening’s repertoire counts. Only the first attempt is scored.",
              "Puedes jugar cualquier respuesta del repertorio de esta apertura. Solo cuenta el primer intento.",
            )}
          </small>
        )}
        <details className="opponent-settings">
          <summary>
            {t("Training opponent", "Rival de práctica")} · {labels[style]}
          </summary>
          <label>
            {t("Reply strategy", "Estrategia de respuesta")}
            <select
              value={style}
              onChange={(e) => {
                selectStyle(e.target.value as Style);
                seek(undefined);
                save(fresh(round.number + 1));
              }}
            >
              {styles.map((key) => (
                <option key={key} value={key}>
                  {labels[key]}
                </option>
              ))}
            </select>
          </label>
          {style === "opponent" &&
            (names.length ? (
              <label>
                {t("Player", "Jugador")}
                <select
                  value={name}
                  onChange={(e) => {
                    choose(e.target.value);
                    seek(undefined);
                    save(fresh(round.number + 1));
                  }}
                >
                  {names.map((n) => (
                    <option key={n}>{n}</option>
                  ))}
                </select>
              </label>
            ) : (
              <a href="#games">{t("Import completed games first", "Importa partidas terminadas primero")}</a>
            ))}
          {style === "repertoire" ? (
            model?.branches ? (
              <button
                onClick={() => {
                  const line = model.branch(seed === "" ? Math.random : seeded(Number(seed)));
                  if (line) onRepertoire(personalDrills(line));
                }}
              >
                {t("Draw a saved branch", "Sortear una rama guardada")} · {model.branches}
              </button>
            ) : (
              <a href="#repertoire">{t("Save a line for this side", "Guarda una línea para este color")}</a>
            )
          ) : (
            <small>
              {style === "adaptive"
                ? t(
                    "Model based on recent misses, unprepared positions and actual mistakes.",
                    "Modelo que prioriza fallos recientes, posiciones sin preparar y errores observados.",
                  )
                : style === "frequency" || style === "opponent"
                  ? t(
                      "Draws from game counts where available. Otherwise uses catalog moves.",
                      "Sortea según partidas observadas. Sin muestra recurre al catálogo.",
                    )
                  : style === "unfamiliar"
                    ? t(
                        "Tries moves missing from your sample.",
                        "Busca jugadas que aún no aparecen en tu muestra.",
                      )
                    : style === "positional"
                      ? t(
                          "Prefers quiet development, central pawns and castling.",
                          "Prefiere desarrollar sin capturas, avanzar en el centro o enrocar.",
                        )
                      : style === "random"
                        ? t(
                            "Unseeded rounds rotate through all replies.",
                            "Sin semilla, alterna las respuestas sin repetir.",
                          )
                        : style === "weak"
                          ? t(
                              "Priority to replies followed by verified errors.",
                              "Prioriza respuestas seguidas de errores verificados.",
                            )
                          : style === "tactical"
                            ? t(
                                "Priority to checks, captures and tactical corrections.",
                                "Prioriza jaques, capturas y correcciones tácticas.",
                              )
                            : style === "family"
                              ? group[lang]
                              : style === "unprepared"
                                ? t(
                                    "Priority to positions missing from your repertoire.",
                                    "Prioriza posiciones sin respuesta guardada.",
                                  )
                                : t(
                                    "Weighted by observed replies, time control and ratings.",
                                    "Pondera tus partidas según frecuencia, ritmo y nivel.",
                                  )}
            </small>
          )}
          {model && (
            <small>
              {model.games}{" "}
              {t(
                "imported games for this side. Counts show observations. Other weights are estimates. A reply outside the tree opens Stockfish.",
                "partidas importadas de este color. Los recuentos son observaciones. El resto son estimaciones. Si el rival sale del árbol se abre Stockfish.",
              )}
            </small>
          )}
          <label>
            {t("Optional seed", "Semilla opcional")}
            <input
              inputMode="numeric"
              value={seed}
              maxLength={9}
              onChange={(e) => setSeed(e.target.value.replace(/\D/g, ""))}
            />
          </label>
          {seed && (
            <button
              onClick={() => {
                seek(undefined);
                save(fresh());
              }}
            >
              {t("Restart with seed", "Reiniciar con semilla")}
            </button>
          )}
        </details>
      </section>
    </div>
  );
}
