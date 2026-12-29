import { useCallback, useEffect, useRef, useState } from "react";
import { Download } from "lucide-react";
import type { Lang } from "../domain/courses";
import { downloadPacks, offlinePacks, packages } from "../infrastructure/study-packs";
import { searchCatalog } from "../infrastructure/eco";

const size = (packs: typeof packages) => (packs.reduce((n, p) => n + p.size, 0) / 1e6).toFixed(1) + " MB";
export default function StudyDownloads({ lang }: { lang: Lang }) {
  const t = (en: string, es: string) => (lang === "es" ? es : en);
  const [saved, set] = useState<typeof packages>([]);
  const [available, space] = useState<number>();
  const [query, filter] = useState("");
  const [error, fail] = useState(false);
  const [count, progress] = useState<number>();
  const running = useRef<AbortController | null>(null);
  const ids = new Set(query ? searchCatalog(query).map((l) => l.id) : []);
  const list = query ? packages.filter((p) => p.lines.some((id) => ids.has(id))) : packages;
  const refresh = useCallback(async () => {
    set(await offlinePacks());
    const info = await navigator.storage?.estimate?.().catch(() => undefined);
    if (info?.quota) space(Math.floor((info.quota - (info.usage ?? 0)) / 1e6));
  }, []);
  useEffect(() => {
    void refresh();
    return () => running.current?.abort();
  }, [refresh]);
  async function run() {
    const c = new AbortController();
    running.current = c;
    progress(0);
    fail(false);
    try {
      await downloadPacks(list, progress, c.signal);
    } catch {
      fail(!c.signal.aborted);
    } finally {
      progress(undefined);
      running.current = null;
      await refresh();
    }
  }
  return (
    <section className="stack">
      <a href="#openings">‹ {t("Openings", "Aperturas")}</a>
      <h1>{t("Study offline", "Estudiar sin conexión")}</h1>
      <p>
        {t(
          "Opening a long lesson saves its pack when space permits. Download more here. Rechecking only downloads missing or damaged packs.",
          "Al abrir una lección larga, se guarda su paquete si hay espacio. Aquí puedes descargar más. Al verificar, solo se descargan los que faltan o están dañados.",
        )}
      </p>
      <strong>
        {saved.length} / {packages.length} · {size(saved)} {t("saved", "guardados")}
      </strong>
      {available !== undefined && (
        <small>
          {available} MB {t("available (estimate)", "disponibles (estimación)")}
        </small>
      )}
      <label>
        {t("Filter by opening or ECO", "Filtrar por apertura o ECO")}
        <input
          type="search"
          value={query}
          disabled={count !== undefined}
          onChange={(e) => filter(e.target.value)}
        />
      </label>
      <span>
        {list.length} {t("packs", "paquetes")} · {size(list)}
      </span>
      {count === undefined ? (
        <button className="primary" disabled={!list.length} onClick={run}>
          <Download size={18} />
          {t("Download and verify", "Descargar y verificar")}
        </button>
      ) : (
        <>
          <progress value={count} max={list.length} />
          <span role="status">
            {count} / {list.length}
          </span>
          <button onClick={() => running.current?.abort()}>{t("Pause", "Pausar")}</button>
        </>
      )}
      {error && (
        <p role="alert">
          {t(
            "Check your connection and free space. You can resume safely.",
            "Revisa tu conexión y el espacio disponible. Puedes reanudar la descarga.",
          )}
        </p>
      )}
      <a href="#settings">{t("Settings and offline engine", "Ajustes y motor sin conexión")}</a>
    </section>
  );
}
