import { useEffect, useMemo, useState } from "react";
import { Download, PencilLine } from "lucide-react";
import type { Profile } from "../application/profile";
import { editPublicAnnotation, sharedCopies, sharedPgn } from "../application/sharing";
import type { Lang } from "../domain/courses";
import { notation } from "../domain/notation";
import { mergeBranches, replay } from "../domain/repertoire";
import type { SharedLine, SharedStudy } from "../domain/share";
import { shares } from "../infrastructure/shares";
import { Board } from "./Board";
export type Props = {
  p: Profile;
  change: (patch: Partial<Profile>) => void;
  go: (path: string) => void;
  token?: string;
};
export const labels = (lang: Lang) => (en: string, es: string) => (lang === "es" ? es : en);
type Publication = Awaited<ReturnType<typeof shares.read>>;
export function message(lang: Lang, error: unknown) {
  const t = labels(lang);
  switch (error instanceof Error ? error.message : "") {
    case "expired":
      return t(
        "Sign in to your Tempofoil account in Settings to create links.",
        "Para crear enlaces, inicia sesión en tu cuenta de Tempofoil en Ajustes.",
      );
    case "conflict":
      return t(
        "The version or signed-in account changed. Refresh your links before trying again.",
        "Cambió la versión o la cuenta activa. Actualiza los enlaces antes de volver a intentarlo.",
      );
    case "missing":
      return t("The link is unavailable or was revoked.", "El enlace no está disponible o ha sido revocado.");
    case "rate":
      return t(
        "Too many requests. Wait one minute and try again.",
        "Demasiadas solicitudes. Espera un minuto y vuelve a intentarlo.",
      );
    case "tooLarge":
      return t(
        "Shorten the public comments or select fewer lines.",
        "Acorta los comentarios públicos o selecciona menos líneas.",
      );
    default:
      return t(
        "The sharing server is unavailable. You can still export a local PGN.",
        "El servidor de enlaces no está disponible. Puedes exportar un PGN local.",
      );
  }
}
export function DownloadStudy({ data, lang, version }: { data: SharedStudy; lang: Lang; version?: number }) {
  const t = labels(lang);
  function download() {
    const url = URL.createObjectURL(
      new Blob([sharedPgn(data, version)], { type: "application/x-chess-pgn;charset=utf-8" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "tempofoil-study.pgn";
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 30000);
  }
  return (
    <button type="button" onClick={download}>
      <Download />
      {t("Export PGN", "Exportar PGN")}
    </button>
  );
}

type ViewerProps = {
  lines: SharedLine[];
  lang: Lang;
  notationLang?: Lang;
  edit?: (index: number, next: SharedLine) => void;
};
export function Viewer({ lines, lang, notationLang = lang, edit }: ViewerProps) {
  const t = labels(lang);
  const [pos, view] = useState({ index: 0, ply: 0 });
  const index = Math.min(lines.length - 1, pos.index);
  const line = lines[index];
  const ply = Math.min(pos.ply, line.moves.length);
  const positions = useMemo(() => replay(line.moves), [line.moves]);
  const mark = line.annotations.find((m) => m.ply === ply) ?? { ply, comment: "", arrows: [] };
  const [drawing, toggle] = useState(false);
  function jump(index: number, ply: number) {
    view({ index, ply });
    toggle(false);
  }
  function draw(arrow: string) {
    const existing = mark.arrows.includes(arrow);
    const arrows = existing ? mark.arrows.filter((a) => a !== arrow) : [...mark.arrows, arrow];
    if (arrows.length <= 8) edit?.(index, editPublicAnnotation(line, { ...mark, arrows }));
  }
  return (
    <div className="share-view">
      <Board
        {...positions[ply]}
        color={line.color}
        lang={lang}
        arrows={mark.arrows}
        onArrow={edit && drawing ? draw : undefined}
        onAnnotation={edit ? draw : undefined}
      />
      <div className="stack">
        <label>
          {t("Line", "Línea")}
          <select value={index} onChange={(event) => jump(Number(event.target.value), 0)}>
            {lines.map((l, i) => (
              <option key={String(i)} value={i}>
                {i + 1} · {l.color === "w" ? t("White", "Blancas") : t("Black", "Negras")} ·{" "}
                {l.moves
                  .slice(0, 5)
                  .map((s) => notation(s, notationLang))
                  .join(" ")}
              </option>
            ))}
          </select>
        </label>
        <div className="row share-moves">
          {["", ...line.moves].map((s, i) => (
            <button
              type="button"
              key={positions[i].fen}
              aria-current={i === ply ? "step" : undefined}
              onClick={() => jump(index, i)}
            >
              {s ? Math.ceil(i / 2) + (i % 2 ? "." : "…") + notation(s, notationLang) : t("Start", "Inicio")}
              {line.annotations.some((a) => a.ply === i) && (
                <PencilLine aria-label={t("Annotation", "Anotación")} size={14} />
              )}
            </button>
          ))}
        </div>
        {edit ? (
          <>
            <label>
              {t("Public comment on this position", "Comentario público de esta posición")}
              <textarea
                maxLength={1000}
                value={mark.comment}
                onChange={(event) =>
                  edit(index, editPublicAnnotation(line, { ...mark, comment: event.target.value }))
                }
              />
            </label>
            <div className="row">
              <button type="button" aria-pressed={drawing} onClick={() => toggle(!drawing)}>
                {t("Draw arrows", "Dibujar flechas")} · {mark.arrows.length}/8
              </button>
              {mark.arrows.length > 0 && (
                <button
                  type="button"
                  onClick={() => edit(index, editPublicAnnotation(line, { ...mark, arrows: [] }))}
                >
                  {t("Clear arrows", "Quitar flechas")}
                </button>
              )}
            </div>
            {drawing && (
              <small>
                {t(
                  "Tap two squares. Repeat an arrow to remove it.",
                  "Toca dos casillas. Repite una flecha para quitarla.",
                )}
              </small>
            )}
          </>
        ) : (
          mark.comment && <p>{mark.comment}</p>
        )}
      </div>
    </div>
  );
}

export function Reader({ token, p, change, go }: Props & { token: string }) {
  const t = labels(p.lang);
  const [study, set] = useState<Publication>();
  const [error, warn] = useState("");
  const [saved, remember] = useState<string>();
  const [attempt, retry] = useState(0);
  useEffect(() => {
    if (attempt) warn("");
    // The fragment is a bearer capability. Remove it from the current history entry.
    const fragment = location.hash;
    const discardFragment = () => {
      if (fragment.startsWith("#share/") && location.hash === fragment)
        history.replaceState(null, "", "#share");
    };
    // Yield to the hash router first, then remove the token even on a slow network.
    const erase = window.setTimeout(discardFragment, 0);
    // Opening the same link again in this tab must check the current server
    // version and revocation state even if the router retained the same key.
    const reopen = () => {
      if (location.hash !== "#share/" + token) return;
      set(undefined);
      remember(undefined);
      retry((value) => value + 1);
    };
    window.addEventListener("hashchange", reopen);
    let active = true;
    shares
      .read(token)
      .then((data) => {
        if (active) {
          discardFragment();
          set(data);
        }
      })
      .catch((e) => {
        if (active) {
          discardFragment();
          warn(message(p.lang, e));
        }
      });
    return () => {
      active = false;
      clearTimeout(erase);
      window.removeEventListener("hashchange", reopen);
    };
  }, [token, p.lang, attempt]);
  function importNow(data: SharedStudy) {
    try {
      const lines = mergeBranches(p.lines, sharedCopies(data));
      const n = lines.length - p.lines.length;
      if (n) change({ lines });
      remember(
        n
          ? t("Saved lines", "Líneas guardadas") + " · " + n
          : t("Already in your repertoire", "Ya está en tu repertorio"),
      );
    } catch {
      warn(
        t(
          "Not enough room in your repertoire. Export a PGN instead.",
          "No hay espacio en tu repertorio. Puedes exportar un PGN.",
        ),
      );
    }
  }
  if (!study)
    return error ? (
      <div className="stack">
        <p role="alert">{error}</p>
        <button
          onClick={() => {
            retry(attempt + 1);
          }}
        >
          {t("Try again", "Volver a intentar")}
        </button>
      </div>
    ) : (
      <progress aria-label={t("Loading shared study", "Cargando estudio compartido")} />
    );
  return (
    <section className="stack">
      <small>
        {t("Read only", "Solo lectura")} · v{study.version}
      </small>
      <h2>{study.data.title}</h2>
      <Viewer lines={study.data.lines} lang={p.lang} />
      <div className="row">
        {saved ? (
          <>
            <span role="status">{saved}</span>
            <button onClick={() => go("repertoire")}>{t("My repertoire", "Mi repertorio")}</button>
          </>
        ) : (
          <button className="primary" onClick={() => importNow(study.data)}>
            {t("Import a copy", "Importar una copia")}
          </button>
        )}
        <DownloadStudy data={study.data} lang={p.lang} version={study.version} />
      </div>
      {error && <p role="alert">{error}</p>}
    </section>
  );
}
