import { Chess, type Color } from "chess.js";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Profile } from "../application/profile";
import type { Exercise } from "../domain/courses";
import { positionKey } from "../domain/eco";
import { lesson } from "../domain/education";
import type { Game } from "../domain/game";
import type { Report } from "../domain/learning";
import { notation } from "../domain/notation";
import { decisionFor, type Index, opponentSample, preparationIndex } from "../domain/observedOpenings";
import { continuations, lookup } from "../infrastructure/eco";
import { importGames, type Sync } from "../infrastructure/providers";
import { Board } from "./Board";
import { tr } from "./Practice";
import { useAutoReply } from "./useAutoReply";
import "./observed-openings.css";

type Props = {
  p: Profile;
  rows: Report[];
  start: (items: Exercise[], mode: "mixed") => void;
  open: (g: Game, ply?: number) => void;
};
type Sample = ReturnType<typeof opponentSample>;
type Session = { sample: Sample; side: Color; prefix: string[] };
const nameOf = (g: Game) => (g.color === "w" ? g.black : g.white);
function Simulate({
  p,
  session,
  index,
  exit,
}: {
  p: Profile;
  session: Session;
  index: Index;
  exit: () => void;
}) {
  const { side, prefix, sample } = session;
  const [moves, set] = useState(prefix);
  const t = tr(p.lang);
  const board = new Chess();
  let last = "";
  for (const san of moves) last = board.move(san).lan;
  const key = positionKey(board.fen());
  const options = sample.model.get(key) ?? [];
  const mine = board.turn() === side;
  const stopped = board.isGameOver() || moves.length >= 20 || (!mine && !options.length);
  const ready = mine && !stopped;
  useAutoReply(moves.length, !stopped && !mine, 680, () => {
    set([...moves, options[Math.floor(Math.random() * options.length)]]);
  });
  const san = (m: string) => notation(m, p.notationLang ?? "en");
  const [hints, show] = useState(false);
  const prep = [...(index.get(key) ?? [])];
  const book = continuations(board.fen()).filter((edge) =>
    edge.lines.some((l) => l.keys.some((k, i) => k === key && l.moves[i] === edge.san && !l.warnings[i])),
  );
  return (
    <div className="observed-board">
      <Board
        lang={p.lang}
        fen={board.fen()}
        last={last}
        color={side}
        onMove={
          ready
            ? (m) => {
                set([...moves, m]);
                show(false);
              }
            : undefined
        }
      />
      <div className="stack">
        <h2>{t("Observed replies", "Respuestas observadas")}</h2>
        <span>{moves.map(san).join(" ")}</span>
        <p role="status">
          {stopped
            ? t("End of the observed branch.", "Fin de la rama observada.")
            : mine
              ? t("Your move", "Tu turno")
              : t("Choosing from recorded games…", "Eligiendo entre partidas registradas…")}
        </p>
        {ready && (
          <button onClick={() => show(!hints)} aria-expanded={hints}>
            {t("Compare replies", "Comparar respuestas")}
          </button>
        )}
        {ready && hints && (
          <div>
            <p>
              {t("My repertoire", "Mi repertorio")} · {prep.map(san).join(", ") || "—"}
            </p>
            <p>
              {t("Catalog alternatives", "Alternativas de catálogo")} ·{" "}
              {book
                .slice(0, 6)
                .map((e) => san(e.san))
                .join(", ") || "—"}
            </p>
          </div>
        )}
        <button
          onClick={() => {
            set([...prefix]);
            show(false);
          }}
        >
          {t("Replay", "Repetir")}
        </button>
        <button onClick={exit}>{t("Back to report", "Volver al informe")}</button>
      </div>
    </div>
  );
}
export default function Prepare({ p, rows, start }: Props) {
  const t = tr(p.lang);
  const [provider, choose] = useState<Sync["provider"]>("chess.com");
  const [name, type] = useState("");
  const [data, load] = useState<{ label: string; games: Game[]; partial: boolean }>();
  const [busy, wait] = useState(false);
  const [message, say] = useState("");
  const [session, begin] = useState<Session>();
  const [visible, more] = useState(5);
  const controller = useRef<AbortController | null>(null);
  useEffect(() => () => controller.current?.abort(), []);
  const index = useMemo(() => preparationIndex(p.lines), [p.lines]);
  const [now] = useState(Date.now);
  const samples = useMemo(
    () => (["w", "b"] as const).map((color) => opponentSample(data?.games ?? [], color, index, lookup, now)),
    [data, index, now],
  );
  const local = useMemo(() => {
    const choices = new Map<string, Game[]>();
    for (const { game: g } of rows) {
      if (g.provider === "demo" || nameOf(g) === "?") continue;
      const label = `${g.provider} · ${nameOf(g)}`,
        items = choices.get(label) ?? [];
      items.push({ ...g, color: g.color === "w" ? "b" : "w" });
      choices.set(label, items);
    }
    return choices;
  }, [rows]);
  async function search() {
    const task = new AbortController();
    controller.current = task;
    wait(true);
    say(t("Reading games…", "Leyendo partidas…"));
    load(undefined);
    more(5);
    try {
      const result = await importGames(provider, name, {
        signal: task.signal,
        limit: 100,
        onProgress: (n) => say(`${t("Reading games", "Leyendo partidas")} · ${n}`),
      });
      task.signal.throwIfAborted();
      load({
        label: `${provider} · ${name.trim()}`,
        games: result.games,
        partial: result.incomplete || result.skipped > 0,
      });
      say("");
    } catch (e) {
      say(
        task.signal.aborted
          ? t("Cancelled", "Cancelado")
          : e instanceof Error && e.message === "rate"
            ? t("Please wait one minute before retrying.", "Espera un minuto antes de reintentar.")
            : t(
                "Could not read this public archive. Try a saved opponent.",
                "No se pudo leer ese archivo público. Prueba con un rival guardado.",
              ),
      );
    } finally {
      wait(false);
    }
  }
  if (session) return <Simulate session={session} p={p} index={index} exit={() => begin(undefined)} />;
  const san = (s: string) => notation(s, p.notationLang ?? "en");
  return (
    <div className="stack opponent-prepare">
      <h1>{t("Prepare for an opponent", "Prepara tu próxima partida")}</h1>
      <p>
        {t(
          "Study up to 100 completed public games. This separate sample is cleared when you leave. No live game assistance.",
          "Estudia hasta 100 partidas públicas terminadas. Esta muestra separada se borra al salir. Sin asistencia en partidas en curso.",
        )}
      </p>
      <form
        className="row"
        onSubmit={(e) => {
          e.preventDefault();
          if (!busy) void search();
        }}
      >
        <label>
          {t("Platform", "Plataforma")}
          <select
            value={provider}
            disabled={busy}
            onChange={(e) => choose(e.target.value === "lichess" ? "lichess" : "chess.com")}
          >
            <option value="chess.com">Chess.com</option>
            <option value="lichess">Lichess</option>
          </select>
        </label>
        <label>
          {t("Public opponent", "Usuario público del rival")}
          <input
            disabled={busy}
            required
            autoCapitalize="none"
            autoComplete="off"
            minLength={2}
            maxLength={32}
            value={name}
            onChange={(e) => type(e.target.value)}
          />
        </label>
        <button disabled={busy} className="primary">
          {t("Read archive", "Consultar archivo")}
        </button>
        {busy && (
          <button type="button" onClick={() => controller.current?.abort()}>
            {t("Cancel", "Cancelar")}
          </button>
        )}
      </form>
      {!!local.size && (
        <label>
          {t("From my games", "De mis partidas")}
          <select
            disabled={busy}
            value=""
            onChange={(e) => {
              const label = e.target.value;
              if (label) {
                load({
                  label: `${t("Local", "Local")} · ${label}`,
                  games: local.get(label) ?? [],
                  partial: false,
                });
                say("");
                more(5);
              }
            }}
          >
            <option value="">{t("Choose opponent", "Elegir rival")}</option>
            {[...local].map(([label, list]) => (
              <option key={label} value={label}>
                {label} · {list.length}
              </option>
            ))}
          </select>
        </label>
      )}
      <span role="status">{message}</span>
      {data && (
        <>
          <h2>{data.label}</h2>
          <small>
            {data.partial && t("Partial sample. ", "Muestra parcial. ")}
            {t(
              "Recent covers the last 90 days. Older games form a separate group. Unknown dates are excluded from both. Counts can overlap across moves.",
              "Las partidas recientes son las de los últimos 90 días. El otro grupo reúne las anteriores. Las fechas desconocidas quedan fuera de ambos. Una partida puede aportar varias jugadas.",
            )}
          </small>
          <div className="prep-columns">
            {samples.map((sample, i) => {
              const side = i === 0 ? "b" : "w";
              return (
                <section className="stack" key={side}>
                  <h2>
                    {i === 0
                      ? t("Opponent as White", "Rival con blancas")
                      : t("Opponent as Black", "Rival con negras")}{" "}
                    · {sample.sample}
                  </h2>
                  {sample.sample === 0 ? (
                    <small>{t("No games for this side.", "Sin partidas de este color.")}</small>
                  ) : (
                    sample.sample < 5 && (
                      <small>
                        {t("Small sample. Treat this as a clue.", "Muestra escasa. Tómala como una pista.")}
                      </small>
                    )
                  )}
                  {sample.ranked.length > 0 && (
                    <button onClick={() => begin({ sample, side, prefix: [] })}>
                      {t("Simulate from the start", "Simular desde el inicio")}
                    </button>
                  )}
                  {sample.ranked.slice(0, visible).map((choice) => {
                    const key = positionKey(choice.fen);
                    const canRespond = choice.at.length < 20 && !new Chess(choice.fen).isGameOver();
                    const edge = continuations(choice.fen).find((e) => !decisionFor(e, key).warning);
                    const decision = edge && decisionFor(edge, key);
                    const drill =
                      decision &&
                      lesson(decision.line, side, "recall", p.elo).find((q) => q.ply === decision.ply);
                    return (
                      <div className="prep-choice" key={choice.at.join(" ")}>
                        <strong>
                          {choice.at.map(san).join(" ")} · {choice.count}/{sample.sample}
                        </strong>
                        {choice.name && <p>{p.lang === "es" ? choice.name.nameEs : choice.name.name}</p>}
                        <small>
                          {t("Recent", "Recientes")}{" "}
                          {sample.recent ? `${choice.recent}/${sample.recent}` : "—"} ·{" "}
                          {t("Earlier", "Anteriores")}{" "}
                          {sample.older ? `${choice.older}/${sample.older}` : "—"}
                        </small>
                        {choice.routes.size > 1 && (
                          <details>
                            <summary>
                              {t("Move orders", "Órdenes de jugadas")} · {choice.routes.size}
                            </summary>
                            {[...choice.routes].map(([route, n]) => (
                              <p key={route}>
                                {route.split(" ").map(san).join(" ")} · {n}
                              </p>
                            ))}
                          </details>
                        )}
                        {canRespond ? (
                          <>
                            <p>
                              {choice.prepared.length
                                ? t("Already prepared", "Ya preparaste") +
                                  " · " +
                                  choice.prepared.map(san).join(", ")
                                : t("Gap in your repertoire", "Falta en tu repertorio")}
                            </p>
                            <div className="row">
                              <button onClick={() => begin({ sample, side, prefix: choice.at })}>
                                {t("Respond here", "Responder aquí")}
                              </button>
                              {drill && !choice.prepared.length && (
                                <button onClick={() => start([drill], "mixed")}>
                                  {t("Practice a catalog reply", "Practicar una respuesta de catálogo")}
                                </button>
                              )}
                            </div>
                          </>
                        ) : (
                          <small>{t("End of the observed branch.", "Fin de la rama observada.")}</small>
                        )}
                      </div>
                    );
                  })}
                </section>
              );
            })}
          </div>
          {samples.some((s) => s.ranked.length > visible) && (
            <button onClick={() => more(visible + 8)}>{t("Show more branches", "Ver más ramas")}</button>
          )}
          <small>
            {t(
              "Simulation samples recorded replies by frequency for up to 20 plies. Catalog suggestions are independent of these observations.",
              "La simulación elige respuestas por frecuencia observada hasta 20 medias jugadas. Las sugerencias del catálogo son independientes de estas observaciones.",
            )}
          </small>
        </>
      )}
    </div>
  );
}
