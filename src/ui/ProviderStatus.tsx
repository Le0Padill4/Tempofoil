import "./provider-status.css";
import { useMemo, useRef, useSyncExternalStore } from "react";
import { RefreshCw, CloudOff, CheckCircle2, Clock3, ClipboardPaste } from "lucide-react";
import type { Game } from "../domain/game";
import { identifyColor, perspective } from "../domain/game";
import { latestFinished } from "../application/post-game";
import type { ProgressSource } from "./GameStatus";
import { reportStage, type Analysis } from "../domain/analysis";
import type { ProviderLink } from "../application/provider-sync";
import type { ProviderController } from "./useProviderSync";
import type { Lang } from "../domain/courses";
import { tr } from "./Practice";

export function AutomaticSwitch({
  lang,
  value,
  onChange,
}: {
  lang: Lang;
  value: boolean;
  onChange: (auto: boolean) => void;
}) {
  return (
    <label className="refresh-switch">
      <input type="checkbox" checked={value} onChange={(e) => onChange(e.currentTarget.checked)} />
      {tr(lang)(
        "Refresh my games automatically when I return",
        "Actualizar mis partidas automáticamente al volver",
      )}
    </label>
  );
}
export function ProviderStatus({
  sync,
  lang,
  games,
  progress,
  analyses,
  provider,
  auto,
  paste,
  openFile,
}: {
  sync: ProviderLink;
  lang: Lang;
  games: Game[];
  progress: ProgressSource;
  analyses?: Record<string, Analysis>;
  provider: ProviderController;
  auto: (value: boolean) => void;
  paste: () => void;
  openFile: (file: File) => void;
}) {
  const t = tr(lang);
  const chooser = useRef<HTMLInputElement>(null);
  const date = (n?: number) =>
    n ? new Date(n).toLocaleString(lang, { dateStyle: "short", timeStyle: "short" }) : "—";
  const latest = useMemo(() => latestFinished(games, sync), [games, sync]);
  const side = latest && identifyColor(latest.white, latest.black, sync.username);
  const opponent = latest && side && (side === "w" ? latest.black : latest.white);
  const finish = latest && perspective(latest, sync)?.completedAt;
  const active = useSyncExternalStore(progress.subscribe, () => progress.get()?.id);
  const stage = reportStage(latest && analyses?.[latest.id]);
  const { state, error, count, expecting, nextCheckAt } = provider.status;
  const busy = state === "checking";
  const problem = state === "error";
  const waiting = state === "waiting";
  const Icon = state === "offline" ? CloudOff : busy ? RefreshCw : waiting || problem ? Clock3 : CheckCircle2;
  const status =
    state === "offline"
      ? t("Offline", "Sin conexión")
      : problem
        ? error === "rate"
          ? t("Temporary rate limit", "Límite temporal de consultas")
          : t(
              "Sync error. Your saved games are safe.",
              "Error de sincronización. Tus partidas siguen guardadas.",
            )
        : busy
          ? expecting
            ? t("Looking for your latest game…", "Buscando tu última partida…")
            : t("Checking new games…", "Consultando partidas…")
          : expecting
            ? t("Waiting for the archive to refresh", "Esperando actualización del proveedor")
            : waiting
              ? t("No new games", "Sin partidas nuevas")
              : state === "new"
                ? count === 1
                  ? t("New game found", "Nueva partida encontrada")
                  : t(count + " new games", count + " partidas nuevas")
                : state === "updated"
                  ? t("Game data refreshed", "Datos actualizados")
                  : "Chess.com";
  return (
    <section className="refresh-card" aria-label={t("Game sync", "Sincronización de partidas")}>
      <div className="refresh-line">
        <div aria-live="polite">
          <strong>
            <Icon size={17} /> {status}
          </strong>
          <small>
            @{sync.username}
            {opponent && <> · vs. {opponent}</>}
            {finish && <> · {date(finish)}</>}
          </small>
        </div>
        <button
          type="button"
          disabled={state === "offline"}
          onClick={() => (busy ? provider.cancel() : void provider.request(sync).catch(() => {}))}
        >
          {!busy && <RefreshCw size={16} />}
          {busy
            ? t("Cancel", "Cancelar")
            : problem
              ? t("Retry", "Reintentar")
              : t("Refresh now", "Actualizar ahora")}
        </button>
      </div>
      {latest && (active === latest.id || stage === "verified" || stage === "insufficient") && (
        <small className="refresh-analysis">
          {active === latest.id
            ? t("Analyzing your game", "Analizando tu partida")
            : stage === "verified"
              ? t("Analysis available", "Análisis disponible")
              : t("Partial analysis available", "Análisis disponible con evidencia limitada")}
        </small>
      )}
      {problem && error === "rate" && sync.retryAt && (
        <p>
          {t("Rate limit. Retry after", "Límite de consultas. Reintenta después de")} {date(sync.retryAt)}
        </p>
      )}
      {expecting && !busy && !problem && state !== "offline" && nextCheckAt && (
        <p>
          {t(
            "No newer game in the archive. Next check with the app open",
            "El archivo aún no muestra otra partida. Próxima consulta con la app abierta",
          )}{" "}
          · {new Date(nextCheckAt).toLocaleTimeString(lang)}.{" "}
          {t("You can import the PGN now.", "Puedes importar el PGN ahora.")}
        </p>
      )}
      <button
        type="button"
        className="refresh-latest"
        disabled={busy || (!expecting && state === "offline")}
        onClick={expecting ? provider.stopWaiting : provider.expectGame}
      >
        {expecting
          ? t("Stop checking", "Dejar de buscar")
          : t("I just played a game", "Acabo de jugar una partida")}
      </button>
      <AutomaticSwitch lang={lang} value={!!sync.auto} onChange={auto} />
      <div className="refresh-line">
        <small>
          {t("Last check", "Última consulta")} · {date(sync.checkedAt ?? sync.at)}
          <br />
          {t("Last successful sync", "Última sincronización correcta")} · {date(sync.at)}
        </small>
        <button type="button" className="plain" onClick={paste}>
          <ClipboardPaste size={16} />
          {t("Paste", "Pegar")}
        </button>
        <input
          type="file"
          hidden
          ref={chooser}
          accept=".pgn,.txt,application/x-chess-pgn"
          aria-label={t("Choose finished games", "Elegir partidas terminadas")}
          onChange={(e) => {
            const f = e.target.files?.[0];
            e.target.value = "";
            if (f) openFile(f);
          }}
        />
        <button type="button" disabled={busy} onClick={() => chooser.current?.click()}>
          {t("Open and analyze PGN", "Abrir y analizar PGN")}
        </button>
      </div>
    </section>
  );
}
