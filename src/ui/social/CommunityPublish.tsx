import { useState } from "react";
import { ArrowLeft, Globe2 } from "lucide-react";
import { prepareShare, publicBranch } from "../../application/sharing";
import { notation } from "../../domain/notation";
import { shareId, shareMax, sharePlies, type SharedStudy } from "../../domain/share";
import { labels, message, Viewer } from "../ShareReader";
import type { SocialProps } from "./model";

type Props = SocialProps & { cancel: () => void; username: string };
export function CommunityPublish({ p, username, call, go, cancel }: Props) {
  const t = labels(p.lang);
  const [query, filter] = useState("");
  const [title, name] = useState("");
  const [lines, select] = useState<string[]>([]);
  const [draft, preview] = useState<{ data: SharedStudy; requestId: string }>();
  const [consent, setConsent] = useState(false);
  const [busy, lock] = useState(false);
  const [error, warn] = useState("");
  const candidates = p.lines.filter((l) =>
    (l.name + " " + l.moves.join(" ")).toLowerCase().includes(query.trim().toLowerCase()),
  );
  function prepare() {
    try {
      const selected = lines
        .map((id) => p.lines.find((l) => l.id === id))
        .map((l) => {
          if (!l) throw Error("missing");
          return publicBranch(l);
        });
      if (/[\p{Cc}\p{Cf}]/u.test(title)) throw Error("invalid");
      const data = prepareShare(title, selected);
      preview({ data, requestId: crypto.randomUUID() });
      setConsent(false);
      warn("");
    } catch {
      warn(
        t(
          "Check the title and selection. Maximum half-moves",
          "Revisa el título y la selección. Máximo de medias jugadas",
        ) +
          " · " +
          sharePlies,
      );
    }
  }
  async function publish() {
    if (!draft || !consent || busy) return;
    lock(true);
    warn("");
    try {
      const result = await call("publish", { ...draft, consent });
      const id = shareId.parse((result as { id?: unknown })?.id);
      go("social/community/" + id);
    } catch (e) {
      warn(message(p.lang, e));
    } finally {
      lock(false);
    }
  }
  return (
    <section className="stack">
      <div className="row spread">
        <button className="plain" disabled={busy} onClick={cancel}>
          <ArrowLeft size={17} />
          {t("Library", "Biblioteca")}
        </button>
        <h2>{draft ? t("Preview", "Vista previa") : t("Public copy", "Copia pública")}</h2>
      </div>
      {!draft ? (
        <>
          <p>
            {t(
              "Your repertoire stays private. Choose moves to publish without names, annotations, games or statistics.",
              "Tu repertorio sigue siendo privado. Elige las jugadas que quieres publicar sin nombres, notas, partidas ni estadísticas.",
            )}
          </p>
          {!p.lines.length ? (
            <a href="#repertoire">
              {t("Save a line in your repertoire first", "Guarda primero una línea en tu repertorio")}
            </a>
          ) : (
            <>
              <label>
                {t("Public title", "Título público")}
                <input
                  maxLength={100}
                  value={title}
                  autoComplete="off"
                  onChange={(e) => name(e.target.value)}
                />
              </label>
              {p.lines.length > 6 && (
                <label>
                  {t("Filter saved lines", "Filtrar líneas guardadas")}
                  <input value={query} onChange={(e) => filter(e.target.value)} />
                </label>
              )}
              <div className="share-lines">
                {candidates.map((l) => (
                  <label key={l.id}>
                    <input
                      type="checkbox"
                      checked={lines.includes(l.id)}
                      disabled={!lines.includes(l.id) && lines.length >= shareMax}
                      onChange={(e) =>
                        select(e.target.checked ? [...lines, l.id] : lines.filter((id) => id !== l.id))
                      }
                    />
                    <span>
                      {l.name}
                      <small>
                        {l.color === "w" ? t("White", "Blancas") : t("Black", "Negras")} ·{" "}
                        {l.moves
                          .slice(0, 7)
                          .map((m) => notation(m, p.notationLang ?? "en"))
                          .join(" ")}
                      </small>
                    </span>
                  </label>
                ))}
              </div>
              <button className="primary" disabled={!title.trim() || !lines.length} onClick={prepare}>
                {t("Review selection", "Revisar selección")} · {lines.length}
              </button>
            </>
          )}
        </>
      ) : (
        <>
          <h3>
            {draft.data.title} · @{username}
          </h3>
          <Viewer notationLang={p.notationLang ?? "en"} lines={draft.data.lines} lang={p.lang} />
          <details>
            <summary>
              {t("All selected moves", "Todas las jugadas elegidas")} · {draft.data.lines.length}
            </summary>
            <ol>
              {draft.data.lines.map((l, i) => (
                <li key={String(i)}>
                  {l.color === "w" ? t("White", "Blancas") : t("Black", "Negras")} ·{" "}
                  {l.moves.map((m) => notation(m, p.notationLang ?? "en")).join(" ")}
                </li>
              ))}
            </ol>
          </details>
          <p>
            {t(
              "Anyone can find and copy this public study, even without an account. Revoking access cannot erase existing copies.",
              "Cualquier persona podrá buscar y copiar este estudio público, incluso sin cuenta. Revocar el acceso no elimina las copias anteriores.",
            )}
          </p>
          <label className="community-consent">
            <input
              type="checkbox"
              disabled={busy}
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
            />
            <span>
              {t(
                "Publish my Tempofoil username, title and selected moves",
                "Publicar mi usuario de Tempofoil, el título y las jugadas elegidas",
              )}{" "}
              · @{username}
            </span>
          </label>
          <div className="row">
            <button
              disabled={busy}
              onClick={() => {
                preview(undefined);
                warn("");
              }}
            >
              {t("Edit", "Editar")}
            </button>
            <button className="primary" disabled={!consent || busy} onClick={publish}>
              <Globe2 size={18} />
              {t("Publish publicly", "Publicar en la comunidad")}
            </button>
          </div>
        </>
      )}
      {error && <p role="alert">{error}</p>}
    </section>
  );
}
