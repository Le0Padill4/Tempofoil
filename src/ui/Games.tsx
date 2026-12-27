import { useState, useEffect, useRef } from "react";
import {
  ArrowRight,
  CheckCheck,
  CloudDownload,
  FileText,
  SlidersHorizontal,
  RefreshCw,
  ExternalLink,
} from "lucide-react";
import type { Game } from "../domain/game";
import { type Sync, importGames } from "../infrastructure/providers";
import { type ImportResult, mergeGames } from "../infrastructure/import";
import "./games.css";
import { type Visit, useVisit } from "./listVisit";

type Lang = "en" | "es";
import { type Filters, filter, initialFilters } from "../domain/insights";
export { type Filters, filter, initialFilters };

export function Filter({
  lang,
  filters: f,
  onChange,
}: {
  lang: Lang;
  filters: Filters;
  onChange: (f: Filters) => void;
}) {
  const t = (en: string, es: string) => (lang === "es" ? es : en);
  const any = t("Any", "Todos");
  const change = (key: keyof Filters, value: string) =>
    onChange({ ...f, [key]: key === "limit" ? Number(value) : value });
  function select(key: keyof Filters, title: string, options: string[][]) {
    return (
      <label>
        {title}
        <select value={f[key]} onChange={(event) => change(key, event.target.value)}>
          {options.map(([value, name]) => (
            <option value={value} key={value}>
              {name}
            </option>
          ))}
        </select>
      </label>
    );
  }
  const active = Object.keys(f).filter(
    (key) => f[key as keyof Filters] !== initialFilters[key as keyof Filters],
  ).length;
  return (
    <details className="tf-filter">
      <summary>
        <SlidersHorizontal size={17} aria-hidden="true" /> {t("Filters", "Filtros")}
        {active ? ` (${active})` : ""}
      </summary>
      <div className="tf-fields">
        {select("limit", t("Latest", "Últimas"), [
          ["20", "20"],
          ["50", "50"],
          ["100", "100"],
          ["0", t("All", "Todas")],
        ])}
        {select("color", t("Your color", "Tu color"), [
          ["", any],
          ["w", t("White", "Blancas")],
          ["b", t("Black", "Negras")],
        ])}
        {select("rated", t("Format", "Formato"), [
          ["", any],
          ["rated", t("Rated", "Puntuadas")],
          ["casual", t("Casual", "Amistosas")],
        ])}
        {select("time", t("Time control", "Ritmo"), [
          ["", any],
          ["bullet", t("Bullet", "Bala")],
          ["blitz", t("Blitz", "Relámpago")],
          ["rapid", t("Rapid", "Rápidas")],
          ["classical", t("Classical", "Clásicas")],
          ["daily", t("Daily", "Por días")],
          ["?", t("Unknown", "Desconocido")],
        ])}
        {select("source", t("Source", "Origen"), [
          ["", any],
          ["chess.com", "Chess.com"],
          ["lichess", "Lichess"],
          ["pgn", "PGN"],
          ["demo", "Demo"],
        ])}
        <label>
          {t("From (UTC)", "Desde (UTC)")}
          <input
            type="date"
            value={f.from}
            max={f.to || undefined}
            onChange={(ev) => change("from", ev.target.value)}
          />
        </label>
        <label>
          {t("To (UTC)", "Hasta (UTC)")}
          <input
            type="date"
            value={f.to}
            min={f.from || undefined}
            onChange={(ev) => change("to", ev.target.value)}
          />
        </label>
        <button disabled={!active} onClick={() => onChange(initialFilters)}>
          {t("Clear filters", "Quitar filtros")}
        </button>
      </div>
    </details>
  );
}

function reason(code: string, lang: Lang) {
  const messages: Record<string, [string, string]> = {
    username: ["Check the public username.", "Revisa el nombre de usuario público."],
    notFound: [
      "No public profile found. Check the platform and name.",
      "No se encontró el perfil. Revisa la plataforma y el nombre.",
    ],
    rate: [
      "Provider limit reached. Wait at least one minute and retry.",
      "Límite del proveedor. Espera al menos un minuto y vuelve a intentarlo.",
    ],
    unavailable: [
      "Could not reach the provider. Retry or import a PGN.",
      "Proveedor no disponible. Reintenta o importa un PGN.",
    ],
    tooLarge: [
      "Archive too large. Split PGNs into files of up to 5 MiB.",
      "Archivo grande. Divide el PGN en archivos de hasta 5 MiB.",
    ],
    variant: ["Only standard chess is supported.", "Solo se admite ajedrez estándar."],
    malformed: ["Check the PGN headers and legal moves.", "Revisa las cabeceras y jugadas del PGN."],
    unfinished: [
      "A completed result is required in the moves.",
      "Las jugadas deben terminar con el resultado final.",
    ],
    limit: [
      "Import window reached. Try a larger window or another PGN.",
      "Se alcanzó el límite. Amplía el intervalo o usa otro PGN.",
    ],
    busy: [
      "Another import is running. Try again later.",
      "Ya hay una importación en curso. Inténtalo más tarde.",
    ],
    cancelled: ["Import cancelled.", "Importación cancelada."],
  };
  return (messages[code] || messages.unavailable)[lang === "es" ? 1 : 0];
}

function readPgn(
  pgn: string,
  color: Game["color"],
  username: string,
  signal: AbortSignal,
): Promise<ImportResult> {
  signal.throwIfAborted();
  const worker = new Worker(new URL("../infrastructure/import.worker.ts", import.meta.url), {
    type: "module",
  });
  return new Promise<ImportResult>((resolve, reject) => {
    worker.onmessage = ({ data }) => (data.error ? reject(Error(data.error)) : resolve(data.report));
    worker.onerror = () => reject(Error("malformed"));
    signal.addEventListener("abort", () => reject(signal.reason), { once: true });
    worker.postMessage({ pgn, color, username });
  }).finally(() => worker.terminate());
}

type Props = {
  visit: Visit;
  lang: Lang;
  games: Game[];
  sync?: Sync;
  onDisconnect?: () => void;
  setup?: boolean;
  onImport: (allGames: Game[], sync?: Sync, imported?: Game[]) => void;
  onReview: (game: Game) => void;
  onDemo: () => void;
  analyzed: string[];
  opening: (g: Game) => string;
};

export default function Games({
  visit,
  lang,
  games,
  sync,
  onImport,
  onDisconnect,
  setup,
  onReview,
  onDemo,
  analyzed,
  opening,
}: Props) {
  const t = (en: string, es: string) => (lang === "es" ? es : en);
  const [local, setLocal] = useState(visit.pgn ?? false);
  const [provider, setProvider] = useState(sync?.provider || "chess.com");
  const [username, setUsername] = useState(sync?.username || "");
  const [limit, setLimit] = useState(sync?.limit || 100);
  const [pgn, setPgn] = useState("");
  const [pgnName, setPgnName] = useState("");
  const [color, setColor] = useState<Game["color"]>("w");
  const [busy, setBusy] = useState(false);
  const [count, setCount] = useState(0);
  const [message, setMessage] = useState("");
  const { filters, setFilters, root, remember } = useVisit(visit);
  const [visible, setVisible] = useState(visit.visible ?? 20);
  const task = useRef<AbortController | null>(null);
  const current = useRef(games);
  useEffect(() => {
    current.current = games;
  }, [games]);
  useEffect(() => () => task.current?.abort(), []);
  const name = username.trim().toLowerCase();
  const linked = sync?.provider === provider && sync.username === name;
  const shown = filter(games, filters);
  const gameList = shown.slice(0, visible);
  const results = { win: t("Win", "Victoria"), draw: t("Draw", "Tablas"), loss: t("Loss", "Derrota") };
  const source = { "chess.com": "Chess.com", lichess: "Lichess", pgn: "PGN", demo: "Demo" };
  async function submit() {
    if (busy) return;
    const controller = new AbortController();
    task.current = controller;
    const signal = controller.signal;
    setBusy(true);
    setCount(0);
    setMessage("");
    const at = Date.now();
    try {
      // Overlap the cursor to accommodate delayed public caches and games
      // played near an archive boundary. The merge is idempotent.
      const since =
        linked && (sync.incomplete || sync.limit === limit) ? Math.max(0, sync.at - 2 * 86400000) : 0;
      const report = local
        ? await readPgn(pgn, color, pgnName, signal)
        : await importGames(provider, name, { signal, since, limit, onProgress: setCount });
      signal.throwIfAborted();
      const all = mergeGames(current.current, report.games);
      const added = all.length - current.current.length;
      const newSync = local
        ? undefined
        : {
            provider,
            username: name,
            at: report.incomplete ? (linked ? sync.at : 0) : at,
            incomplete: report.incomplete,
            limit,
          };
      if (report.games.length || !local) onImport(all, newSync, report.games);
      if (added) setFilters({ ...initialFilters, source: local ? "pgn" : provider });
      const duplicate = report.games.length - added;
      setMessage(
        [
          report.incomplete ? t("Partial import.", "Importación parcial.") : "",
          t(`${added} added.`, `${added} nuevas.`),
          duplicate ? t(`${duplicate} already saved.`, `${duplicate} ya guardadas.`) : "",
          report.skipped ? t(`${report.skipped} skipped.`, `${report.skipped} omitidas.`) : "",
          ...report.issues.map((issue) => reason(issue, lang)),
        ]
          .filter(Boolean)
          .join(" "),
      );
    } catch (e) {
      setMessage(reason(signal.aborted ? "cancelled" : e instanceof Error ? e.message : "unavailable", lang));
    } finally {
      setBusy(false);
      task.current = null;
    }
  }

  return (
    <div ref={root} className="stack tf-games">
      {!setup && <h1>{t("Games", "Partidas")}</h1>}
      <section className="panel stack tf-import" aria-label={t("Import", "Importación")}>
        <div className="row tf-modes">
          <button
            disabled={busy}
            aria-pressed={!local}
            onClick={() => {
              setLocal(false);
              setMessage("");
            }}
          >
            <CloudDownload size={18} aria-hidden />
            {t("Public profile", "Perfil público")}
          </button>
          <button
            disabled={busy}
            aria-pressed={local}
            onClick={() => {
              setLocal(true);
              setMessage("");
            }}
          >
            <FileText size={18} aria-hidden />
            {t("Paste PGN", "Pegar PGN")}
          </button>
          {setup ? null : games.some((g) => g.provider === "demo") ? (
            <button
              disabled={busy}
              onClick={() => {
                if (
                  !window.confirm(
                    t(
                      "Remove demo games and their linked analyses, drills and review dates?",
                      "¿Quitar las partidas demo y sus análisis, ejercicios y fechas de repaso?",
                    ),
                  )
                )
                  return;
                onImport(games.filter((g) => g.provider !== "demo"));
                setFilters(initialFilters);
                setMessage("");
              }}
            >
              {t("Remove demo games", "Quitar partidas demo")}
            </button>
          ) : (
            <button
              disabled={busy}
              onClick={() => {
                onDemo();
                setFilters({ ...initialFilters, source: "demo" });
                setMessage("");
              }}
            >
              {t("Load demo", "Cargar demo")}
            </button>
          )}
        </div>
        <form
          className="stack"
          onSubmit={(e) => {
            e.preventDefault();
            void submit();
          }}
        >
          {local ? (
            <>
              <label>
                {t("PGN text", "Texto PGN")}
                <textarea
                  value={pgn}
                  rows={5}
                  spellCheck={false}
                  required
                  disabled={busy}
                  onChange={(e) => setPgn(e.target.value)}
                  placeholder="1. f3 e5 2. g4 Qh4# 0-1"
                />
              </label>
              <div className="tf-fields">
                <label>
                  {t("PGN file", "Archivo PGN")}
                  <input
                    type="file"
                    accept=".pgn,.txt"
                    disabled={busy}
                    onChange={async (event) => {
                      const file = event.target.files?.[0];
                      if (!file) return;
                      event.target.value = "";
                      if (file.size > 5 * 1024 * 1024) {
                        setMessage(reason("tooLarge", lang));
                        return;
                      }
                      try {
                        setPgn(await file.text());
                        setMessage("");
                      } catch {
                        setMessage(reason("malformed", lang));
                      }
                    }}
                  />
                </label>
                <label>
                  {t("Your color", "Tu color")}
                  <select
                    value={color}
                    disabled={busy || !!pgnName.trim()}
                    onChange={(e) => setColor(e.target.value as Game["color"])}
                  >
                    <option value="w">{t("White", "Blancas")}</option>
                    <option value="b">{t("Black", "Negras")}</option>
                  </select>
                </label>
                <label>
                  {t("Match player instead (optional)", "Detectar por jugador (opcional)")}
                  <input
                    value={pgnName}
                    disabled={busy}
                    maxLength={128}
                    onChange={(e) => setPgnName(e.target.value)}
                  />
                </label>
              </div>
              <small className="muted">
                {t(
                  "Completed standard games only. Up to 5 MiB or 500 games per file.",
                  "Solo partidas estándar terminadas. Hasta 5 MiB o 500 partidas por archivo.",
                )}
              </small>
            </>
          ) : (
            <>
              <div className="tf-fields">
                <label>
                  {t("Platform", "Plataforma")}
                  <select
                    value={provider}
                    disabled={busy}
                    onChange={(e) => setProvider(e.target.value as Sync["provider"])}
                  >
                    <option value="chess.com">Chess.com</option>
                    <option value="lichess">Lichess</option>
                  </select>
                </label>
                <label>
                  {t("Public username", "Usuario público")}
                  <input
                    autoCapitalize="none"
                    autoComplete="off"
                    spellCheck={false}
                    value={username}
                    disabled={busy}
                    required
                    maxLength={32}
                    onChange={(e) => setUsername(e.target.value)}
                  />
                </label>
                <label>
                  {t("Games to import", "Partidas a importar")}
                  <select value={limit} disabled={busy} onChange={(e) => setLimit(Number(e.target.value))}>
                    {[20, 50, 100, 200, 500].map((n) => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <small className="muted">
                {t(
                  "Enter a public username, never a password. Only completed standard games are read. Independent of both platforms.",
                  "Solo necesitamos el nombre público. Nunca pedimos la contraseña. Leemos partidas estándar terminadas, sin afiliación a las plataformas.",
                )}
              </small>
              {sync && (
                <small>
                  {source[sync.provider]} · {sync.username} ·{" "}
                  {sync.at > 0 &&
                    `${t("Last sync", "Última sincronización")} ${new Date(sync.at).toLocaleString(lang)}`}{" "}
                  {sync.incomplete &&
                    t(
                      "Incomplete. Retry or increase the import window.",
                      "Incompleta. Reintenta o amplía el intervalo.",
                    )}
                </small>
              )}
            </>
          )}
          <div className="row">
            {busy ? (
              <button type="button" onClick={() => task.current?.abort()}>
                {t("Cancel", "Cancelar")}
              </button>
            ) : (
              <button className="primary" type="submit">
                {!local && linked ? (
                  <>
                    <RefreshCw size={17} aria-hidden />
                    {t("Sync games", "Sincronizar partidas")}
                  </>
                ) : local ? (
                  t("Import PGN", "Importar PGN")
                ) : (
                  t("Import games", "Importar partidas")
                )}
              </button>
            )}
            <span role="status">
              {busy ? t(`Reading games… ${count}`, `Leyendo partidas… ${count}`) : message}
            </span>
          </div>
        </form>
      </section>
      {sync && onDisconnect && (
        <button
          className="plain"
          disabled={busy}
          onClick={() => {
            setUsername("");
            onDisconnect();
          }}
        >
          {t("Disconnect public profile · keep games", "Desvincular perfil público · conservar partidas")}
        </button>
      )}
      {!setup && (
        <section className="stack tf-game-history">
          <h2>
            {t("History", "Historial")} · {shown.length}/{games.length}
          </h2>
          <Filter
            lang={lang}
            filters={filters}
            onChange={(f) => {
              setFilters(f);
              setVisible(20);
            }}
          />
          {gameList.length === 0 && (
            <p className="muted">
              {games.length
                ? t("No matches. Adjust your filters.", "Sin coincidencias. Ajusta los filtros.")
                : t(
                    "Import a game or load the demo to start.",
                    "Importa una partida o carga la demo para comenzar.",
                  )}
            </p>
          )}
          <div>
            {gameList.map((g) => {
              const white = g.color === "w";
              const opponent = white ? g.black : g.white;
              const rating = white ? g.blackRating : g.whiteRating;
              const result =
                g.result === "1/2-1/2" ? "draw" : (g.result === "1-0") === white ? "win" : "loss";
              return (
                <article key={g.id} className="tf-game">
                  <div className="tf-game-title">
                    <strong>
                      {white ? t("White", "Blancas") : t("Black", "Negras")} · vs {opponent}
                      {rating ? ` (${rating})` : ""}
                    </strong>
                    <span>{opening(g)}</span>
                    <small className="muted">
                      {source[g.provider]} ·{" "}
                      {g.date
                        ? new Date(g.date).toLocaleDateString(lang, { timeZone: "UTC" })
                        : t("No date", "Sin fecha")}{" "}
                      · {g.timeControl}{" "}
                      {g.rated === true
                        ? t("· Rated", "· Puntuada")
                        : g.rated === false
                          ? t("· Casual", "· Amistosa")
                          : ""}
                    </small>
                  </div>
                  <span className={`tf-outcome ${result}`}>
                    {results[result]} · {g.result}
                  </span>
                  <div className="row">
                    {g.url && (
                      <a
                        className="tf-out"
                        href={g.url}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={t("Original game", "Partida original")}
                      >
                        <ExternalLink size={18} aria-hidden />
                      </a>
                    )}
                    <button
                      title={analyzed.includes(g.id) ? t("Analyzed", "Analizada") : undefined}
                      onClick={() => {
                        remember({ visible, pgn: local });
                        onReview(g);
                      }}
                    >
                      {analyzed.includes(g.id) ? (
                        <CheckCheck size={17} aria-hidden="true">
                          <title>{t("Analyzed", "Analizada")}</title>
                        </CheckCheck>
                      ) : null}
                      {t("Review", "Analizar")}
                      <ArrowRight size={17} aria-hidden />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
          {visible < shown.length && (
            <button onClick={() => setVisible((v) => v + 20)}>
              {t("Show more games", "Ver más partidas")}
            </button>
          )}
        </section>
      )}
    </div>
  );
}
