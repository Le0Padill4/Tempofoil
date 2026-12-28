import { Chess, type Color, DEFAULT_POSITION } from "chess.js";
import { ArrowRight, FlipVertical2, GitMerge } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { z } from "zod";
import type { Profile } from "../application/profile";
import type { Exercise, Lang } from "../domain/courses";
import { positionKey } from "../domain/eco";
import { lesson } from "../domain/education";
import type { Game } from "../domain/game";
import type { Report } from "../domain/learning";
import { notation } from "../domain/notation";
import {
  atPosition,
  bands,
  decisionFor,
  type Filters,
  findPosition,
  noFilter,
  pathsFor,
  preparationIndex,
  sum,
  type Totals,
} from "../domain/observedOpenings";
import { directDrill } from "../domain/personal-stats";
import { byId, continuations, exact, lookup, searchCatalog, through } from "../infrastructure/eco";
import { Board } from "./Board";
import { tr } from "./Practice";
import "./observed-openings.css";

type Props = {
  localOnly: boolean;
  p: Profile;
  rows: Report[];
  id?: string;
  start: (items: Exercise[], mode: "mixed") => void;
  open: (g: Game, ply?: number) => void;
};
const count = z.int().nonnegative();
const tally = z.object({ white: count, draws: count, black: count });
const remote = tally.extend({ moves: z.array(tally.extend({ san: z.string().max(12) })).max(32) });
function Results({ value, lang }: { value?: Totals; lang: Lang }) {
  const t = tr(lang);
  return value ? (
    <span
      className="results"
      title={t("White wins / draws / Black wins", "Victorias blancas / tablas / victorias negras")}
    >
      {value.white} / {value.draws} / {value.black} · n={sum(value)}
    </span>
  ) : (
    <span>—</span>
  );
}
function Public({
  fen,
  filters,
  p,
  play,
}: {
  fen: string;
  filters: Filters;
  p: Profile;
  play: (san: string) => void;
}) {
  const t = tr(p.lang);
  const task = useRef<AbortController | null>(null);
  const [data, show] = useState<z.infer<typeof remote>>();
  const [busy, wait] = useState(false);
  const [issue, say] = useState("");
  useEffect(() => () => task.current?.abort(), []);
  async function aggregate() {
    const c = new AbortController();
    task.current = c;
    wait(true);
    say("");
    const { speeds, ratings, since, until } = filters;
    const query = new URLSearchParams({ fen });
    if (speeds) query.set("speeds", speeds === "daily" ? "correspondence" : speeds);
    if (ratings) query.set("ratings", ratings);
    if (since) query.set("since", since);
    if (until) query.set("until", until);
    try {
      const response = await fetch(`/api/explorer?${query}`, {
        signal: c.signal,
        headers: { "X-Tempofoil": "1" },
        cache: "no-store",
        redirect: "error",
        referrerPolicy: "no-referrer",
      });
      if (!response.ok) {
        const code = (await response.json().catch(() => ({})))?.error;
        if (response.status === 429)
          say(t("Rate limit reached. Try again in a minute.", "Límite alcanzado. Reintenta en un minuto."));
        else if (code === "notConfigured" || response.status === 401)
          say(
            t(
              "Lichess authorization is required. Local results are still available.",
              "Hace falta autorización de Lichess. Se mantienen los resultados locales.",
            ),
          );
        else throw Error("unavailable");
        return;
      }
      const value = remote.parse(await response.json());
      const legal = new Chess(fen).moves();
      if (value.moves.some((m) => !legal.includes(m.san))) throw Error("invalid");
      show(value);
    } catch {
      if (!c.signal.aborted)
        say(
          t(
            "Public figures unavailable. The local explorer still works.",
            "Datos públicos no disponibles. Puedes seguir explorando sin conexión.",
          ),
        );
    } finally {
      wait(false);
    }
  }
  return (
    <details>
      <summary>{t("Lichess · public rated games", "Lichess · partidas públicas puntuadas")}</summary>
      <p>
        {t(
          "Only on request, the server sends this position and filters to Lichess. Rating groups and speeds use the provider's definitions.",
          "Solo cuando lo pides, el servidor envía la posición y los filtros a Lichess. El proveedor define los intervalos de Elo y ritmo.",
        )}
      </p>
      {data ? (
        <div className="stack">
          <Results value={data} lang={p.lang} />
          {data.moves.map((m) => (
            <button key={m.san} className="observed-edge" onClick={() => play(m.san)}>
              {notation(m.san, p.notationLang ?? "en")} <Results value={m} lang={p.lang} />
            </button>
          ))}
        </div>
      ) : (
        <button disabled={busy} onClick={aggregate}>
          {busy ? t("Loading…", "Consultando…") : t("Query Lichess", "Consultar Lichess")}
        </button>
      )}
      {issue && <p role="status">{issue}</p>}
    </details>
  );
}

export default function Explore({ localOnly, p, rows, id, start, open }: Props) {
  const t = tr(p.lang),
    san = (s: string) => notation(s, p.notationLang ?? "en");
  const [trail, set] = useState(() => ({
    base: DEFAULT_POSITION,
    moves: byId.get(id ?? "")?.moves ?? ([] as string[]),
  }));
  const [text, write] = useState("");
  const [message, say] = useState("");
  const [side, flip] = useState<Color>("w");
  const [filters, choose] = useState<Filters>(noFilter);
  const board = new Chess(trail.base);
  const offset = (board.moveNumber() - 1) * 2 + (board.turn() === "b" ? 1 : 0);
  let last = "";
  for (const move of trail.moves) last = board.move(move).lan;
  const fen = board.fen();
  const key = positionKey(fen);
  const matches = through(fen);
  const edges = continuations(fen);
  const opening = lookup(fen);
  const personal = useMemo(() => atPosition(rows, fen, filters), [rows, fen, filters]);
  const plans = useMemo(() => preparationIndex(p.lines), [p.lines]);
  const prepared = plans.get(key);
  const routes = useMemo(() => pathsFor(fen, matches, personal.orders), [fen, matches, personal.orders]);
  const options = [...new Set([...edges.map((e) => e.san), ...personal.counts.keys(), ...(prepared ?? [])])];
  const draw = (moves: string[], base = trail.base) => {
    set({ base, moves });
    say("");
  };
  const play = (s: string) => draw([...trail.moves, s]);
  const filter = (f: Partial<Filters>) => choose({ ...filters, ...f });
  const find = () => {
    const value = text.trim();
    if (!value) return draw([], DEFAULT_POSITION);
    const parsed = value.includes("/") && value.split("/").length >= 8 ? findPosition(value) : undefined;
    if (parsed) return draw([], parsed);
    const line = searchCatalog(value)[0];
    if (line && !value.includes("/")) return draw(line.moves, DEFAULT_POSITION);
    say(t("Enter a valid FEN or opening name.", "Escribe un FEN válido o el nombre de una apertura."));
  };
  const mistakes = personal.errors;
  const miss = mistakes[0];
  const retry = miss && directDrill(miss.game, miss.ply, p.analyses, { lookup, continuations });
  function drill(move: string) {
    const edge = edges.find((e) => e.san === move);
    if (!edge) return;
    const { line, ply } = decisionFor(edge, key);
    const q = lesson(line, board.turn(), "recall", p.elo).find((x) => x.ply === ply);
    if (q) start([q], "mixed");
  }
  return (
    <div className="stack advanced-explore">
      <h1>{t("Explore by position", "Explora por posición")}</h1>
      <form
        className="row"
        onSubmit={(e) => {
          e.preventDefault();
          find();
        }}
      >
        <label>
          {t("Opening, ECO or FEN", "Apertura, ECO o FEN")}
          <input
            maxLength={200}
            autoCapitalize="off"
            spellCheck={false}
            value={text}
            onChange={(e) => write(e.target.value)}
          />
        </label>
        <button>{t("Find", "Buscar")}</button>
        {message && <span role="alert">{message}</span>}
      </form>
      <div className="observed-board">
        <div className="stack">
          <Board lang={p.lang} color={side} fen={fen} last={last} onMove={play} />
          <div className="row">
            <button onClick={() => draw([], DEFAULT_POSITION)}>
              {t("Initial position", "Posición inicial")}
            </button>
            <button disabled={!trail.moves.length} onClick={() => draw(trail.moves.slice(0, -1))}>
              {t("Undo", "Deshacer")}
            </button>
            <button onClick={() => flip(side === "w" ? "b" : "w")}>
              <FlipVertical2 size={16} aria-hidden />
              {t("Flip", "Girar")}
            </button>
          </div>
          <div className="row">
            {trail.moves.map((m, i) => (
              <button
                className="plain"
                key={trail.moves.slice(0, i + 1).join(" ")}
                onClick={() => draw(trail.moves.slice(0, i + 1))}
              >
                {Math.floor((offset + i) / 2) + 1}
                {(offset + i) % 2 ? "…" : "."}
                {san(m)}
              </button>
            ))}
          </div>
          <code>{fen}</code>
          {(routes.length > 1 || (trail.base !== DEFAULT_POSITION && routes.length > 0)) && (
            <details open>
              <summary>
                <GitMerge size={16} aria-hidden />
                {t(" Move orders to this position", " Órdenes para esta posición")} · {routes.length}
              </summary>
              <div className="observed-graph">
                <div>
                  {routes.map((order) => (
                    <button
                      key={order.join(" ")}
                      aria-label={order.map(san).join(" ")}
                      aria-pressed={
                        trail.base === DEFAULT_POSITION && order.join(" ") === trail.moves.join(" ")
                      }
                      onClick={() => draw(order, DEFAULT_POSITION)}
                    >
                      {order.map(san).join(" ")}
                      <small>
                        {personal.orders.has(order.join(" "))
                          ? t("My games", "Mis partidas")
                          : exact(order).length
                            ? t("Catalog", "Catálogo")
                            : t("Calculated example", "Ejemplo calculado")}
                      </small>
                    </button>
                  ))}
                </div>
                <ArrowRight size={18} aria-hidden />
                <b>{opening?.eco ?? t("Here", "Aquí")}</b>
              </div>
            </details>
          )}
        </div>
        <section className="stack">
          <h2>
            {opening
              ? `${opening.eco} · ${p.lang === "es" ? opening.nameEs : opening.name}`
              : t("Current position", "Posición actual")}
          </h2>
          <small>
            {t("Catalog sequences", "Secuencias de catálogo")} · {matches.length}.{" "}
            {t(
              "Catalog counts do not indicate popularity.",
              "El número de líneas del catálogo no indica popularidad.",
            )}
          </small>
          <details>
            <summary>{t("Game filters", "Filtros de partidas")}</summary>
            <div className="row">
              <label>
                {t("My Elo", "Mi Elo")}
                <select value={filters.ratings} onChange={(e) => filter({ ratings: e.target.value })}>
                  <option value="">{t("Any", "Todos")}</option>
                  {bands.map((v, i) => (
                    <option key={v} value={v}>
                      {v}
                      {bands[i + 1] ? `–${bands[i + 1] - 1}` : "+"}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                {t("Speed", "Ritmo")}
                <select value={filters.speeds} onChange={(e) => filter({ speeds: e.target.value })}>
                  {Object.entries({
                    "": t("Any", "Todos"),
                    bullet: t("Bullet", "Bala"),
                    blitz: t("Blitz", "Relámpago"),
                    rapid: t("Rapid", "Rápidas"),
                    classical: t("Classical", "Clásicas"),
                    daily: t("Daily", "Por días"),
                  }).map(([v, label]) => (
                    <option key={v} value={v}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                {t("From", "Desde")}
                <input
                  type="month"
                  max={filters.until}
                  value={filters.since}
                  onChange={(e) => filter({ since: e.target.value })}
                />
              </label>
              <label>
                {t("To", "Hasta")}
                <input
                  type="month"
                  min={filters.since}
                  value={filters.until}
                  onChange={(e) => filter({ until: e.target.value })}
                />
              </label>
              <button onClick={() => choose(noFilter)}>{t("Clear filters", "Quitar filtros")}</button>
            </div>
          </details>
          <div>
            <strong>{t("My games", "Mis partidas")} · </strong>
            <Results value={personal.totals} lang={p.lang} />
            <small>
              {t("White wins / draws / Black wins", "Victorias blancas / tablas / victorias negras")} ·{" "}
              {t("First visit in the first 26 moves", "Primera visita en las primeras 26 jugadas")}
            </small>
          </div>
          {miss && (
            <div className="row">
              <button onClick={() => open(miss.game, miss.ply)}>
                {t("Verified mistakes here", "Errores verificados aquí")} · {mistakes.length}
              </button>
              {retry && (
                <button onClick={() => start([retry], "mixed")}>
                  {t("Retry decision", "Reintentar decisión")}
                </button>
              )}
            </div>
          )}
          {!localOnly && (
            <Public p={p} fen={fen} filters={filters} key={fen + JSON.stringify(filters)} play={play} />
          )}
          <h3>
            {board.turn() === "w"
              ? t("White to move", "Turno de blancas")
              : t("Black to move", "Turno de negras")}
          </h3>
          {options.length === 0 && (
            <p>
              {t(
                "No recorded branches. Explore on the board.",
                "Sin ramas registradas. Explora sobre el tablero.",
              )}
            </p>
          )}
          <div className="observed-tree">
            {options.map((move) => {
              const edge = edges.find((e) => e.san === move);
              const next = new Chess(fen).move(move).after;
              const children = continuations(next);
              return (
                <div key={move}>
                  <div className="row">
                    <button className="observed-edge" onClick={() => play(move)}>
                      <strong>{san(move)}</strong>
                      <span>
                        {prepared?.has(move) ? t("Prepared", "Preparada") : t("Unprepared", "Sin preparar")}
                      </span>
                      <Results value={personal.counts.get(move)} lang={p.lang} />
                    </button>
                    {edge && (
                      <button onClick={() => drill(move)}>
                        {decisionFor(edge, key).warning
                          ? t("Review the risk in", "Revisar el riesgo de")
                          : t("Train", "Entrenar")}{" "}
                        {san(move)}
                      </button>
                    )}
                  </div>
                  {children.length > 0 && (
                    <details>
                      <summary>
                        {t("Catalog replies", "Respuestas del catálogo")} · {children.length}
                      </summary>
                      <div className="row">
                        {children.map((c) => (
                          <button key={c.san} onClick={() => draw([...trail.moves, move, c.san])}>
                            {san(c.san)}
                          </button>
                        ))}
                      </div>
                    </details>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
