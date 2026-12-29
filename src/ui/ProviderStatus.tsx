import "./provider-status.css";
import { useRef } from "react";
import { RefreshCw, CloudOff, CheckCircle2, Clock3, ClipboardPaste } from "lucide-react";
import type { Game } from "../domain/game";
import { hasPerspective } from "../domain/game";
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
  provider,
  auto,
  paste,
  openFile,
}: {
  sync: ProviderLink;
  lang: Lang;
  games: Game[];
  provider: ProviderController;
  auto: (value: boolean) => void;
  paste: () => void;
  openFile: (file: File) => void;
}) {
  const t = tr(lang);
  const chooser = useRef<HTMLInputElement>(null);
  const date = (n?: number) =>
    n ? new Date(n).toLocaleString(lang, { dateStyle: "short", timeStyle: "short" }) : "—";
  const latest = games.find((g) => hasPerspective(g, sync));
  const { state, error, count } = provider.status;
  const busy = state === "checking";
  const problem = state === "error";
  const waiting = state === "waiting";
  const Icon = state === "offline" ? CloudOff : busy ? RefreshCw : waiting || problem ? Clock3 : CheckCircle2;
  const status =
    state === "offline"
      ? t("Offline", "Sin conexión")
      : problem
        ? error === "rate"
          ? t("Provider rate limit. Retry later.", "Límite de consultas. Reintenta más tarde.")
          : t(
              "Check interrupted. Your saved games are safe.",
              "Consulta interrumpida. Tus partidas siguen guardadas.",
            )
        : busy
          ? t("Checking new games…", "Consultando partidas…")
          : waiting
            ? t("Waiting for Chess.com", "Esperando a Chess.com")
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
            @{sync.username} · {t("Latest game", "Última partida disponible")}{" "}
            {date(latest?.completedAt ?? latest?.date)}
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
      <AutomaticSwitch lang={lang} value={!!sync.auto} onChange={auto} />
      {waiting && (
        <p>
          {t(
            "Chess.com hasn't published your latest game yet. Import a PGN to analyze it now.",
            "Chess.com todavía no ha publicado tu última partida. Puedes importar el PGN para analizarla ahora.",
          )}
        </p>
      )}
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
