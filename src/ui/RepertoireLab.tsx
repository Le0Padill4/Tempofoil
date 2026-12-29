import { BranchCoverage } from "./learning/BranchCoverage";
import { Chess, DEFAULT_POSITION, type Color } from "chess.js";
import { useMemo, useState, type ReactNode } from "react";
import { GitBranch, ListChecks, Pencil } from "lucide-react";
import type { Base } from "./Setup";
import { Board } from "./Board";
import { positionKey } from "../domain/eco";
import { copy, exerciseKey, type Exercise } from "../domain/courses";
import { evidencePolicy } from "../domain/evidence";
import type { Game } from "../domain/game";
import { personalDrills, type Report } from "../domain/learning";
import { notation } from "../domain/notation";
import { addReply, preparation, prefixTree, recommend, type Gap } from "../domain/repertoire-lab";
import { through } from "../infrastructure/eco";
import { tr } from "./Practice";
import "./repertoire-lab.css";

type Props = Base & {
  children: ReactNode;
  rows: Report[];
  game?: Game;
  ply?: number;
  start: (items: Exercise[], mode: "mixed") => void;
};
type Lab = Omit<Props, "children" | "rows">;
type Data = ReturnType<typeof preparation>;
const ratio = (n: number, d: number) => (d ? `${n}/${d}` : "—");

function selectedPosition(game: Game, at: number): Gap | undefined {
  let ply = at;
  if (!Number.isInteger(ply) || ply < 0 || ply > game.moves.length || game.fen !== DEFAULT_POSITION) return;
  if (ply % 2 !== (game.color === "w" ? 0 : 1) || ply === game.moves.length) ply--;
  if (ply < 0 || ply % 2 !== (game.color === "w" ? 0 : 1)) return;
  const board = new Chess(game.fen);
  for (const san of game.moves.slice(0, ply)) board.move(san, { strict: true });
  const fen = board.fen();
  const draw = Number(game.result === "1/2-1/2");
  const won = Number(!draw && (game.result === "1-0") === (game.color === "w"));
  return {
    game,
    fen,
    key: positionKey(fen),
    ply,
    move: game.moves[ply - 1] ?? "",
    side: game.color,
    last: game.date,
    count: 1,
    wins: won,
    draws: draw,
    losses: 1 - won - draw,
  };
}

function Response({ gap, p, start, change, ply }: Lab & { gap: Gap }) {
  const t = tr(p.lang);
  const { game, side, fen } = gap;
  const fmt = (san: string) => notation(san, p.lang);
  const [choice, choose] = useState("");
  const [notice, show] = useState("");
  const [saved, savedLine] = useState<Exercise>();
  const options = useMemo(() => recommend(gap, through(fen), p.elo, p.lines), [gap, fen, p.elo, p.lines]);
  const selected = choice || options[0]?.san || game.moves[gap.ply];
  const position = new Chess(fen);
  const move = position.move(selected, { strict: true });
  const candidate = options.find((item) => item.san === selected);
  const title = candidate
    ? p.lang === "es"
      ? candidate.line.nameEs
      : candidate.line.name
    : game.moves.slice(0, gap.ply).concat(selected).join(" ");
  const previous = gap.ply > 0 ? new Chess(game.fen) : undefined;
  for (const san of game.moves.slice(0, gap.ply)) previous?.move(san, { strict: true });
  const last = previous?.history({ verbose: true }).at(-1)?.lan;
  function select(san: string) {
    choose(san);
    show("");
    savedLine(undefined);
  }
  function save() {
    try {
      const next = addReply(p.lines, game, gap.ply, selected, title);
      if (next === p.lines) {
        show(t("This response is already saved.", "Esta respuesta ya está guardada."));
        return;
      }
      const added = next.at(-1);
      if (!added) return;
      change({ lines: next });
      choose(selected);
      savedLine(personalDrills(added).at(-1));
      show(t("Saved as a separate branch.", "Guardada como variante independiente."));
    } catch {
      show(
        t(
          "Could not add this branch. Check the position and repertoire limits.",
          "No se pudo añadir la variante. Revisa la posición y los límites de tu repertorio.",
        ),
      );
    }
  }
  return (
    <article className="rl-response">
      <div>
        <h2>
          {side === "w" ? t("White", "Blancas") : t("Black", "Negras")} ·{" "}
          {gap.move ? fmt(gap.move) : t("Start", "Inicio")}
        </h2>
        <Board
          fen={fen}
          lang={p.lang}
          color={side}
          last={last}
          arrows={[move.lan.slice(0, 4)]}
          onMove={select}
        />
      </div>
      <div className="stack">
        <p>
          {t("Games", "Partidas")} {gap.count} · {t("Wins", "Victorias")} {gap.wins} · {t("Draws", "Tablas")}{" "}
          {gap.draws} · {t("Losses", "Derrotas")} {gap.losses}
          {gap.last > 0 && ` · ${new Date(gap.last).toLocaleDateString(p.lang, { timeZone: "UTC" })}`}
        </p>
        {ply !== undefined && ply !== gap.ply && (
          <p>{t("Showing your preceding decision.", "Se muestra tu decisión anterior.")}</p>
        )}
        <p>
          {t("You played", "Jugaste")} <b>{fmt(game.moves[gap.ply])}</b>.{" "}
          {t(
            "Try a move on the board or choose a continuation.",
            "Prueba una jugada en el tablero o elige una continuación.",
          )}
        </p>
        {options.map(({ san, line, cost, overlap, sameOrder }) => (
          <div key={line.id} className="rl-pick">
            <button aria-pressed={selected === san} onClick={() => select(san)}>
              <b>{fmt(san)}</b> · {p.lang === "es" ? line.nameEs : line.name}
            </button>
            <small>
              {sameOrder ? t("Same order", "Mismo orden") : t("Transposition", "Transposición")} ·{" "}
              {t("Level", "Nivel")} {line.difficulty}/3 · {cost} {t("decisions", "decisiones")} · {overlap}{" "}
              {t("familiar positions", "posiciones conocidas")}
            </small>
            <a href={`#openings/eco/${line.id}`}>
              {t("View variation", "Ver variante")} · {line.eco}
            </a>
          </div>
        ))}
        {options.length > 0 && (
          <small>
            {t(
              "Ranked using your level, previous results, frequency, familiar positions and line length. Catalog suggestions are not engine verdicts.",
              "Orden según tu nivel, resultados, frecuencia, posiciones conocidas y extensión. El catálogo no certifica la mejor jugada.",
            )}
          </small>
        )}
        {!options.length && (
          <small>
            {t(
              "No verified catalog continuation here. Choose your own legal response.",
              "Sin continuación de catálogo verificada. Elige tu propia respuesta legal.",
            )}
          </small>
        )}
        <div className="row">
          <button onClick={() => select(game.moves[gap.ply])}>{t("Use my move", "Usar mi jugada")}</button>
          <button className="primary" onClick={save}>
            {t("Add response", "Añadir respuesta")} · {fmt(selected)}
          </button>
        </div>
        <span role="status">{notice}</span>
        {(saved || candidate) && (
          <button
            onClick={() =>
              start(
                saved
                  ? [saved]
                  : [
                      {
                        kind: "personal",
                        fen,
                        last,
                        solutions: [selected],
                        title: copy(title, title),
                        detail: copy("Catalog reply", "Respuesta del catálogo"),
                        hint: copy("Recall the selected response.", "Recuerda la respuesta elegida."),
                      },
                    ],
                "mixed",
              )
            }
          >
            {t("Practice this reply", "Practicar esta respuesta")}
          </button>
        )}
        <a href={`#analysis/${game.id}/${gap.ply}`}>{t("Review source game", "Revisar partida de origen")}</a>
      </div>
    </article>
  );
}

function Expandable({ label, children }: { label: ReactNode; children: () => ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <details className="rl-branch" onToggle={(e) => setOpen(e.currentTarget.open)}>
      <summary>{label}</summary>
      {open && children()}
    </details>
  );
}

function Tree({ p, start }: Lab) {
  const t = tr(p.lang);
  const [side, set] = useState<Color>(p.lines[0]?.color ?? "w");
  const tree = useMemo(() => prefixTree(p.lines, side), [p.lines, side]);
  const latest = useMemo(() => new Map(p.study.history.map((a) => [a.key, a.at])), [p.study.history]);
  function branches(node: ReturnType<typeof prefixTree>, depth: number): ReactNode {
    return (
      <>
        {node.lines.map((line) => {
          const items = personalDrills(line);
          const practiced = items.map((q) => {
            const key = exerciseKey(q);
            const memory = p.study.memory[key];
            if (!memory?.exercise.solutions.includes(q.solutions[0])) return undefined;
            return {
              at: latest.get(key) ?? 0,
              mastered: memory.card.scheduledDays >= evidencePolicy.retentionDays,
            };
          });
          const last = Math.max(0, ...practiced.map((v) => v?.at ?? 0));
          return (
            <div key={line.id} className="rl-leaf">
              <b>{line.name}</b>
              <small>
                {t("Mastered", "Dominadas")} ·{" "}
                {ratio(practiced.filter((v) => v?.mastered).length, items.length)} ·{" "}
                {last ? new Date(last).toLocaleDateString(p.lang) : t("Not practiced", "Sin practicar")}
              </small>
              {line.marks.map(
                (m) =>
                  m.note && (
                    <p key={m.ply}>
                      {m.ply ? notation(line.moves[m.ply - 1], p.lang) : t("Start", "Inicio")} · {m.note}
                    </p>
                  ),
              )}
              <button disabled={!items.length} onClick={() => start(items, "mixed")}>
                {t("Train branch", "Practicar rama")}
              </button>
            </div>
          );
        })}
        {[...node.children].map(([move, child]) => (
          <Expandable
            key={move}
            label={
              <>
                {Math.floor(depth / 2) + 1}
                {depth % 2 ? "…" : "."}
                {notation(move, p.lang)}
                {child.transposed && <small> · {t("Transposition", "Transposición")}</small>}
                {child.children.size > 1 && (
                  <small>
                    {" "}
                    · {child.children.size} {t("branches", "ramas")}
                  </small>
                )}
              </>
            }
          >
            {() => branches(child, depth + 1)}
          </Expandable>
        ))}
      </>
    );
  }
  return (
    <section className="rl-tree stack">
      <h1>{t("Repertoire tree", "Árbol del repertorio")}</h1>
      <div className="row">
        {(["w", "b"] as const).map((c) => (
          <button key={c} aria-pressed={side === c} onClick={() => set(c)}>
            {c === "w" ? t("White", "Blancas") : t("Black", "Negras")}
          </button>
        ))}
      </div>
      <p>
        {t(
          "Expand moves to see your notes and train a branch. Edit moves and import or export PGN in Editor.",
          "Despliega las jugadas para ver tus notas y practicar una rama. Edita jugadas e importa o exporta PGN desde el editor.",
        )}
      </p>
      {tree.children.size ? (
        branches(tree, 0)
      ) : (
        <p>{t("No branches saved for this side.", "No hay variantes guardadas para este color.")}</p>
      )}
    </section>
  );
}

function Gaps({ data, ...props }: Lab & { data: Data }) {
  const { p, game, ply } = props,
    t = tr(p.lang);

  const [limit, more] = useState(12);
  const [picked, pick] = useState<Gap | undefined>(game ? undefined : data.gaps[0]);
  const route = useMemo(() => (game ? selectedPosition(game, ply ?? 0) : undefined), [game, ply]);
  const gap = picked ?? route ?? data.gaps[0];
  const failed = data.deviations.filter((x) => x.failed);
  return (
    <section className="rl-gaps stack">
      <h1>{t("Repertoire gaps", "Huecos del repertorio")}</h1>
      {game && !route && (
        <p>
          {t(
            "No playable decision for your side at this point.",
            "No hay una decisión para tu color en este punto.",
          )}
        </p>
      )}
      {gap && <Response {...props} ply={picked ? undefined : ply} key={gap.game.id + gap.ply} gap={gap} />}
      {data.gaps.length > 0 && (
        <>
          <h2>{t("First unprepared reply per game", "Primera respuesta sin preparar por partida")}</h2>
          {data.gaps.slice(0, limit).map((g) => (
            <button
              key={g.key}
              aria-pressed={gap?.key === g.key}
              onClick={() => {
                pick(g);

                document.querySelector(".rl-response")?.scrollIntoView({ block: "start" });
              }}
            >
              {g.side === "w" ? t("White", "Blancas") : t("Black", "Negras")} · {notation(g.move, p.lang)} ·{" "}
              {g.count}/{data.games} ·{" "}
              {g.game.moves
                .slice(0, g.ply)
                .map((m) => notation(m, p.lang))
                .join(" ")}
            </button>
          ))}
          {data.gaps.length > limit && (
            <button onClick={() => more(limit + 12)}>{t("More positions", "Más posiciones")}</button>
          )}
        </>
      )}
      {!data.games && (
        <a href="#games">
          {t("Import completed games to detect gaps.", "Importa partidas terminadas para detectar huecos.")}
        </a>
      )}
      <h2>{t("Your observed openings", "Tus aperturas observadas")}</h2>
      <div className="rl-metrics">
        {[
          [t("Prepared decisions", "Decisiones preparadas"), ratio(data.prepared, data.total)],
          [t("Played as prepared", "Según el repertorio"), ratio(data.adherent, data.prepared)],
          [t("Unique positions covered", "Posiciones únicas cubiertas"), ratio(data.known, data.unique)],
          [t("Failed in training", "Falladas en práctica"), ratio(failed.length, data.deviations.length)],
          [t("Longest line in plies", "Máximo de medias jugadas"), data.depth],
          [t("Distinct opening pairs by side", "Pares iniciales distintos por color"), data.diversity],
        ].map(([name, value]) => (
          <div key={name}>
            <b>{value}</b>
            <small>{name}</small>
          </div>
        ))}
      </div>
      <p>
        {data.games}{" "}
        {t(
          "games. Counts your first ten moves and later positions in your repertoire.",
          "partidas. Se cuentan tus diez primeras jugadas y las posiciones posteriores de tu repertorio.",
        )}{" "}
        {data.games < 10 &&
          t(
            "Small sample. Treat trends cautiously.",
            "Muestra pequeña. Interpreta las tendencias con cautela.",
          )}
      </p>
      <details>
        <summary>
          {t("Transpositions", "Transposiciones")} · {data.transpositions.length}
        </summary>
        {data.transpositions.map((r) => (
          <p key={`${r.game.id}/${r.ply}`}>
            <a href={`#analysis/${r.game.id}/${r.ply}`}>
              {r.game.moves
                .slice(0, r.ply)
                .map((m) => notation(m, p.lang))
                .join(" ")}
            </a>
          </p>
        ))}
      </details>
      <details>
        <summary>
          {t("Departures from prepared moves", "Desvíos del repertorio")} · {data.deviations.length}
        </summary>
        {data.deviations.map((d) => (
          <p key={`${d.game.id}/${d.ply}`}>
            <a href={`#analysis/${d.game.id}/${d.ply}`}>{notation(d.played, p.lang)}</a> ·{" "}
            {d.mistake ? t("Verified error", "Error verificado") : t("Alternative", "Alternativa")} ·{" "}
            {d.replies.map((m) => notation(m, p.lang)).join(", ")}{" "}
            {d.failed && t("· Also missed during practice", "· También fallada en práctica")}
          </p>
        ))}
      </details>
    </section>
  );
}

export function RepertoireLab({ children, rows, ...props }: Props) {
  const t = tr(props.p.lang);
  const routeKey = [props.game?.id, props.ply].join("/");
  const [state, update] = useState({ routeKey, view: props.game ? "gaps" : "editor" });
  const view = state.routeKey === routeKey ? state.view : props.game ? "gaps" : "editor";
  const set = (view: string) => update({ routeKey, view });
  const data = useMemo(
    () => (view === "gaps" ? preparation(rows, props.p.lines, props.p.study) : undefined),
    [view, rows, props.p.lines, props.p.study],
  );
  return (
    <div className="rl">
      <div className="rl-nav">
        <button aria-pressed={view === "editor"} onClick={() => set("editor")}>
          <Pencil />
          {t("Editor", "Editor")}
        </button>
        <button aria-pressed={view === "tree"} onClick={() => set("tree")}>
          <GitBranch />
          {t("Tree", "Árbol")}
        </button>
        <button aria-pressed={view === "gaps"} onClick={() => set("gaps")}>
          <ListChecks />
          {t("Gaps", "Huecos")}
        </button>
      </div>
      {view === "tree" && <Tree {...props} />}
      {data && <BranchCoverage p={props.p} rows={rows} start={props.start} />}
      {data && <Gaps key={routeKey} {...props} data={data} />}
      <div hidden={view !== "editor"}>{children}</div>
    </div>
  );
}
export default RepertoireLab;
