import { Connection, Guest, type Base } from "./Setup";
import { useState, useEffect, useRef } from "react";
import { CloudDownload, FileText, RefreshCw } from "lucide-react";
import { activeFor, type Game } from "../domain/game";
import type { Sync } from "../infrastructure/providers";
import type { ProgressSource } from "./GameStatus";
import type { ProviderController } from "./useProviderSync";
import { ProviderStatus, AutomaticSwitch } from "./ProviderStatus";
import { chooseSeats, type Seats, type SeatMode } from "../application/pgn-seats";
import { PgnSeats } from "./PgnSeats";
import { type ImportResult, mergeImport } from "../infrastructure/import";
import "./games.css";
import { type Visit, useVisit } from "./listVisit";

type Lang = "en" | "es";
import type { Analysis } from "../domain/analysis";
import { GameHistory, source, initialFilters } from "./GameHistory";
export { Filter, type Filters, filter, initialFilters } from "./GameHistory";

function reason(code: string, lang: Lang) {
  const messages: Record<string, [string, string]> = {
    offline: [
      "Offline. Try again when you reconnect.",
      "Sin conexión. Reintenta cuando vuelvas a tener internet.",
    ],
    changed: ["Your local profile changed. Retry the import.", "Cambió tu perfil. Reintenta la importación."],
    storage: ["Check available storage and retry.", "Revisa el espacio disponible y reintenta."],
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

function readPgn(pgn: string, signal: AbortSignal): Promise<ImportResult> {
  signal.throwIfAborted();
  const worker = new Worker(new URL("../infrastructure/import.worker.ts", import.meta.url), {
    type: "module",
  });
  return new Promise<ImportResult>((resolve, reject) => {
    worker.onmessage = ({ data }) => (data.error ? reject(Error(data.error)) : resolve(data.report));
    worker.onerror = () => reject(Error("malformed"));
    signal.addEventListener("abort", () => reject(signal.reason), { once: true });
    worker.postMessage({ pgn });
  }).finally(() => worker.terminate());
}

type Props = {
  providerSync: ProviderController;
  progress: ProgressSource;
  setAutomatic: (value: boolean) => void;
  onConnected: () => void;
  visit: Visit;
  lang: Lang;
  games: Game[];
  connections?: React.ReactNode;
  sync?: Sync;
  onDisconnect?: () => void;
  setup?: Base;
  method?: string;
  onImport: (allGames: Game[], sync?: Sync, imported?: Game[]) => void;
  onReview: (game: Game) => void;
  onDemo: () => void;
  analyzed: string[];
  analyses?: Record<string, Analysis>;
  opening: (g: Game) => string;
};

export default function Games({
  providerSync,
  progress,
  setAutomatic,
  onConnected,
  visit,
  lang,
  games,
  sync,
  onImport,
  connections,
  onDisconnect,
  setup,
  method,
  onReview,
  onDemo,
  analyzed,
  analyses,
  opening,
}: Props) {
  const t = (en: string, es: string) => (lang === "es" ? es : en);
  const importPanel = useRef<HTMLDivElement>(null);
  // Back from review restores the same button and scroll offset in the original layout.
  const [returning] = useState(
    visit.offset === undefined ? games.length > 0 : (visit.historyFirst ?? games.length > 0),
  );
  const historyFirst = !setup && returning && games.length > 0;
  const choice = method === "chess.com" || method === "lichess" || method === "pgn";
  const pending = setup?.p.onboarding;
  const [local, setLocal] = useState(method === "pgn" || (!setup && (visit.pgn ?? false)));
  const [provider, setProvider] = useState<Sync["provider"]>(
    setup ? (method === "lichess" ? "lichess" : "chess.com") : sync?.provider || "chess.com",
  );
  const [username, setUsername] = useState(setup ? (pending?.handle ?? "") : sync?.username || "");
  const [limit, setLimit] = useState(setup ? (pending?.limit ?? 100) : sync?.limit || 100);
  const [automatic, toggle] = useState(false);
  const [empty, emptyResult] = useState(false);
  const [pgn, setPgn] = useState("");
  const [pgnName, setPgnName] = useState(sync?.username ?? "");
  const [color, setColor] = useState<SeatMode>("auto");
  const [unmatched, ask] = useState<Game[]>([]);
  const [choices, choose] = useState<Seats>({});
  function resetSeats() {
    ask([]);
    choose({});
  }
  function replacePgn(text: string) {
    setPgn(text);
    resetSeats();
  }
  const quickChoice = local && color === "auto" && !pgnName.trim() && !sync && !unmatched.length;
  const opened = useRef(false);
  useEffect(() => {
    if (opened.current || setup) return;
    opened.current = true;
    if (method === "pgn")
      requestAnimationFrame(() => importPanel.current?.querySelector("textarea")?.focus());
  }, [method, setup]);
  const [busy, setBusy] = useState(false);
  const [count, setCount] = useState(0);
  const [message, setMessage] = useState("");
  const history = useVisit(visit);
  const task = useRef<AbortController | null>(null);
  const current = useRef(games);
  useEffect(() => {
    current.current = games;
  }, [games]);
  useEffect(
    () => () => {
      task.current?.abort();
      task.current = null;
    },
    [],
  );
  const identity = sync?.provider + "/" + sync?.username;
  const previousIdentity = useRef(identity);
  const fromSubmit = useRef(false);
  useEffect(() => {
    const changed = previousIdentity.current !== identity;
    if (changed && !fromSubmit.current) {
      task.current?.abort();
      history.setFilters(initialFilters);
      setMessage("");
      setCount(0);
    }
    if (changed) {
      setPgnName(sync?.username ?? "");
      setColor("auto");
      ask([]);
      choose({});
    }
    previousIdentity.current = identity;
    fromSubmit.current = false;
    if (setup || !changed) return;
    toggle(false);
    if (sync) {
      setProvider(sync.provider);
      setUsername(sync.username);
      setLimit(sync.limit);
    } else setUsername("");
  }, [identity, history.setFilters, sync, setup]);
  const name = username.trim().toLowerCase();
  const linked = sync?.provider === provider && sync.username === name;
  async function submit(content = pgn, action?: Game["color"] | "file" | "clipboard") {
    if (task.current || busy) return;
    const isFile = local || !!action;
    const controller = new AbortController();
    task.current = controller;
    const signal = controller.signal;
    setBusy(true);
    emptyResult(false);
    const checkpoint = {
      version: 1 as const,
      step: "import" as const,
      method: isFile ? ("pgn" as const) : provider,
      handle: isFile ? undefined : name,
      limit,
    };
    if (setup) setup.change({ onboarding: { ...checkpoint, pending: true } });
    setCount(0);
    setMessage("");
    try {
      fromSubmit.current = !isFile && !linked;
      const report = isFile
        ? await readPgn(content, signal)
        : await providerSync.request(
            { provider, username: name, limit, auto: linked ? sync.auto : automatic },
            signal,
            setCount,
          );
      signal.throwIfAborted();
      let added = 0,
        duplicate = 0;
      if ("games" in report) {
        const mode = action === "file" ? "auto" : action === "clipboard" ? color : (action ?? color);
        const { ready, missing } = chooseSeats(
          report.games,
          mode,
          action === "file" ? (sync?.username ?? "") : pgnName,
          action ? {} : choices,
          sync?.username,
        );
        if (missing.length) {
          ask(missing);
          if (setup) setup.change({ onboarding: checkpoint });
          requestAnimationFrame(() =>
            importPanel.current?.querySelector<HTMLSelectElement>(".pgn-seats select")?.focus(),
          );
          return;
        }
        resetSeats();
        const { games: all, imported } = mergeImport(current.current, ready);
        added = all.length - current.current.length;
        duplicate = ready.length - added;
        if (imported.length) {
          providerSync.stopWaiting();
          onImport(all, undefined, imported);
        }
      } else {
        added = report.added;
        duplicate = report.updated + report.unchanged;
        if (report.total || report.unchanged) onConnected();
      }
      if (setup && !(added + duplicate)) {
        emptyResult(!report.skipped && !report.incomplete);
        setup.change({ onboarding: checkpoint });
      }
      if (added || (!isFile && !linked))
        history.setFilters({ ...initialFilters, source: isFile ? (sync ? "" : "pgn") : provider });
      setMessage(
        [
          report.incomplete ? t("Partial import.", "Importación parcial.") : "",
          t(`${added} added.`, added === 1 ? "1 nueva." : `${added} nuevas.`),
          duplicate
            ? t(
                `${duplicate} already saved.`,
                duplicate === 1 ? "1 ya guardada." : `${duplicate} ya guardadas.`,
              )
            : "",
          report.skipped
            ? t(
                `${report.skipped} skipped.`,
                report.skipped === 1 ? "1 omitida." : `${report.skipped} omitidas.`,
              )
            : "",
          ...report.issues.map((issue) => reason(issue, lang)),
        ]
          .filter(Boolean)
          .join(" "),
      );
    } catch (e) {
      if (setup && task.current === controller) setup.change({ onboarding: checkpoint });
      setMessage(reason(signal.aborted ? "cancelled" : e instanceof Error ? e.message : "unavailable", lang));
    } finally {
      setBusy(false);
      task.current = null;
    }
  }

  if (setup && !choice) return <Connection {...setup} />;
  const list = !setup && (
    <GameHistory
      lang={lang}
      games={games.filter((g) => g.provider === "demo" || activeFor(g, sync))}
      visit={visit}
      history={history}
      local={local}
      analyzed={analyzed}
      analyses={analyses}
      onReview={(game) => {
        visit.historyFirst = historyFirst;
        onReview(game);
      }}
      opening={opening}
    />
  );
  return (
    <div ref={history.root} className="stack tf-games" data-returning={historyFirst}>
      {!setup ? (
        <div className="row spread">
          <h1>{t("Games", "Partidas")}</h1>
          {games.length > 0 && (
            <a className="report14" href="#insights">
              {t("See my report", "Ver mi informe")}
            </a>
          )}
        </div>
      ) : (
        <div className="row spread">
          <h1>{local ? "PGN" : provider === "lichess" ? "Lichess" : "Chess.com"}</h1>
          <button
            className="plain"
            disabled={busy}
            onClick={() => {
              setup.change({ onboarding: { version: 1, step: "choice" } });
              setup.go("connect");
            }}
          >
            {t("Back", "Volver")}
          </button>
        </div>
      )}
      {sync?.provider === "chess.com" && !setup && (
        <ProviderStatus
          sync={sync}
          provider={providerSync}
          lang={lang}
          games={games}
          analyses={analyses}
          progress={progress}
          auto={setAutomatic}
          openFile={async (file) => {
            if (busy) return;
            setLocal(true);
            setPgnName(sync.username);
            setColor("auto");
            try {
              if (file.size > 5 * 1024 * 1024) setMessage(reason("tooLarge", lang));
              else {
                const content = await file.text();
                replacePgn(content);
                await submit(content, "file");
              }
            } catch {
              setMessage(reason("malformed", lang));
            }
            importPanel.current?.scrollIntoView({ block: "start" });
          }}
          paste={() => {
            setLocal(true);
            requestAnimationFrame(() => importPanel.current?.querySelector("textarea")?.focus());
          }}
        />
      )}
      {historyFirst && (
        <>
          <button
            className="add-games14"
            onClick={() => {
              importPanel.current
                ?.querySelector<HTMLButtonElement>("button:enabled")
                ?.focus({ preventScroll: true });
              importPanel.current?.scrollIntoView({ block: "start" });
            }}
          >
            <CloudDownload />
            {t("Import or manage profiles", "Importar o gestionar perfiles")}
          </button>
          {list}
        </>
      )}
      <div className="game-import14" ref={importPanel}>
        <section className="panel stack tf-import" aria-label={t("Import", "Importación")}>
          {!setup && (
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
                    history.setFilters(initialFilters);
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
                    history.setFilters({ ...initialFilters, source: "demo" });
                    setMessage("");
                  }}
                >
                  {t("Load demo", "Cargar demo")}
                </button>
              )}
            </div>
          )}
          {setup && pending?.pending && !busy && (
            <p role="status">
              {local
                ? t(
                    "Import interrupted. Select your PGN file again.",
                    "Importación interrumpida. Vuelve a elegir el archivo PGN.",
                  )
                : t(
                    "Import interrupted. You can retry with the same public profile.",
                    "Importación interrumpida. Puedes reintentar con el mismo perfil público.",
                  )}
            </p>
          )}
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
                  <span>{t("PGN text", "Texto PGN")}</span>
                  <textarea
                    value={pgn}
                    rows={5}
                    spellCheck={false}
                    required
                    disabled={busy}
                    onChange={(e) => replacePgn(e.target.value)}
                    placeholder="1. f3 e5 2. g4 Qh4# 0-1"
                  />
                </label>
                {typeof navigator.clipboard?.readText === "function" && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={async () => {
                      try {
                        const text = await navigator.clipboard.readText();
                        if (!text.trim() || text.length > 5 * 1024 * 1024) throw Error();
                        replacePgn(text);
                        await submit(text, "clipboard");
                      } catch {
                        setMessage(
                          t("Paste the PGN into the field above.", "Pega el PGN en el campo de arriba."),
                        );
                      }
                    }}
                  >
                    {t("Paste and analyze", "Pegar y analizar")}
                  </button>
                )}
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
                          const content = await file.text();
                          replacePgn(content);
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
                      disabled={busy}
                      onChange={(e) => {
                        setColor(e.target.value as SeatMode);
                        resetSeats();
                      }}
                    >
                      <option value="auto">
                        {pgnName.trim()
                          ? t("Match player", "Por jugador")
                          : t("Ask on import", "Al importar")}
                      </option>
                      <option value="choose">{t("Choose per game", "Elegir por partida")}</option>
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
                      onChange={(e) => {
                        setPgnName(e.target.value);
                        setColor("auto");
                        resetSeats();
                      }}
                    />
                  </label>
                </div>
                <PgnSeats games={unmatched} choices={choices} choose={choose} lang={lang} />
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
                  {!setup && (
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
                  )}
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
                  <details open={!setup} className={setup ? "setup-extra" : "import-limit"}>
                    {setup ? (
                      <summary>
                        {t("Recent games", "Partidas recientes")} · {limit}
                      </summary>
                    ) : (
                      <summary hidden />
                    )}
                    <label>
                      {t("Games to import", "Partidas a importar")}
                      <select
                        value={limit}
                        disabled={busy}
                        onChange={(e) => setLimit(Number(e.target.value))}
                      >
                        {[20, 50, 100, 200, 500].map((n) => (
                          <option key={n} value={n}>
                            {n}
                          </option>
                        ))}
                      </select>
                    </label>
                  </details>
                </div>
                <small className="muted">
                  {t(
                    "Tempofoil is independent of Chess.com. Public import only. Import games authorizes reading and saving completed standard games on this device. This does not sign you in. Never enter a password.",
                    "Tempofoil es independiente de Chess.com. Importación pública sin iniciar sesión. Al importar autorizas la lectura y el guardado en este dispositivo de partidas estándar terminadas. Nunca escribas una contraseña.",
                  )}
                </small>
                {provider === "chess.com" && (!linked || setup) && (
                  <AutomaticSwitch
                    lang={lang}
                    value={!!(linked ? sync.auto : automatic)}
                    onChange={linked ? setAutomatic : toggle}
                  />
                )}
                {!setup && sync && (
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
              ) : quickChoice ? (
                <div className="pgn-side-choice">
                  <strong>{t("Which side did you play?", "¿Con qué color jugaste?")}</strong>
                  <button
                    type="button"
                    aria-describedby="pgn-white"
                    aria-label={t("Import PGN", "Importar PGN")}
                    onClick={() => void submit(pgn, "w")}
                  >
                    {t("Import PGN", "Importar PGN")}
                    <span id="pgn-white">{t("As White", "Con blancas")}</span>
                  </button>
                  <button type="button" onClick={() => void submit(pgn, "b")}>
                    {t("Import as Black", "Importar con negras")}
                  </button>
                </div>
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
                {busy
                  ? t(`Importing games… ${count}`, `Importando partidas… ${count}`)
                  : empty
                    ? t(
                        "No completed standard games found. Check the name or try a lesson.",
                        "No encontramos partidas terminadas de ajedrez estándar. Revisa el nombre o empieza una lección.",
                      )
                    : message}
              </span>
            </div>
          </form>
          {setup && !busy && <Guest setup={setup} />}
        </section>
        {!busy && !setup && connections}
        {sync && onDisconnect && (
          <button
            className="plain"
            disabled={busy}
            onClick={() => {
              setUsername("");
              history.setFilters(initialFilters);
              onDisconnect();
            }}
          >
            {t("Disconnect public profile · keep games", "Desvincular perfil público · conservar partidas")}
          </button>
        )}
      </div>
      {!historyFirst && list}
    </div>
  );
}
