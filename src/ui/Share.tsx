import { useEffect, useState } from "react";
import { ArrowLeft, Check, Copy, PencilLine, Share2, X } from "lucide-react";
import { publicBranch, prepareShare, sharedPgn } from "../application/sharing";
import { shareMax, sharePlies, type SharedLine, type SharedStudy, type ShareMeta } from "../domain/share";
import { notation } from "../domain/notation";
import { onSessionChange } from "../infrastructure/session-events";
import { shares } from "../infrastructure/shares";
import { labels, message, type Props, Reader, Viewer, DownloadStudy } from "./ShareReader";
import "./Share.css";
type Owner = Awaited<ReturnType<typeof shares.list>>;
function OwnerPanel({ p }: Props) {
  const lang = p.lang;
  const t = labels(lang);
  const [owner, identify] = useState<Owner>();
  const [status, notify] = useState("");
  const [busy, lock] = useState(false);
  const [epoch, refresh] = useState(0);
  const [link, show] = useState<{ id: string; url: string }>();
  const [title, name] = useState(t("Opening study", "Estudio de aperturas"));
  const [query, search] = useState("");
  const [draft, select] = useState<Map<string, SharedLine>>(new Map());
  const [preview, inspect] = useState<SharedStudy>();
  const [target, revise] = useState<ShareMeta>();
  const [error, warn] = useState("");
  useEffect(
    () =>
      onSessionChange(() => {
        identify(undefined);
        show(undefined);
        revise(undefined);
        inspect(undefined);
        select(new Map());
        refresh((n) => n + 1);
      }),
    [],
  );
  useEffect(() => {
    let active = true;
    if (epoch) notify("");
    shares
      .list()
      .then((data) => {
        if (active) identify(data);
      })
      .catch((e) => {
        if (active) notify(message(lang, e));
      });
    return () => {
      active = false;
    };
  }, [epoch, lang]);
  const candidates = p.lines.filter((l) =>
    (l.name + " " + l.moves.join(" ")).toLowerCase().includes(query.trim().toLowerCase()),
  );
  const entries = Array.from(draft);
  const lines = entries.map(([, line]) => line);
  function choose(id: string, line?: SharedLine) {
    const next = new Map(draft);
    if (line) next.set(id, line);
    else next.delete(id);
    select(next);
    warn("");
  }
  function prepare() {
    try {
      inspect(prepareShare(title, lines));
      warn("");
    } catch {
      warn(
        t(
          "Check the title and keep the study within " + sharePlies + " half-moves and 95 KiB.",
          "Comprueba el título y limita el estudio a " + sharePlies + " medias jugadas y 95 KiB.",
        ),
      );
    }
  }
  function reload() {
    show(undefined);
    identify(undefined);
    notify("");
    revise(undefined);
    inspect(undefined);
    refresh(epoch + 1);
  }
  async function perform(action: "save" | "rotate" | "revoke", item?: ShareMeta) {
    if (!owner || busy) return;
    if (action === "save" && !preview) return;
    if (
      action === "rotate" &&
      !window.confirm(
        t(
          "Replace the link? The old URL will stop working.",
          "¿Sustituir el enlace? La URL anterior dejará de funcionar.",
        ),
      )
    )
      return;
    if (
      action === "revoke" &&
      !window.confirm(
        t(
          "Revoke this link? Copies already imported remain on recipients' devices.",
          "¿Revocar este enlace? Las copias ya importadas se conservarán.",
        ),
      )
    )
      return;
    lock(true);
    warn("");
    notify("");
    try {
      if (action === "revoke" && item) {
        await shares.revoke(owner.username, item);
        identify({ ...owner, items: owner.items.filter((i) => i.id !== item.id) });
        if (link?.id === item.id) show(undefined);
        if (target?.id === item.id) revise(undefined);
        notify(t("Link revoked", "Enlace revocado"));
      } else {
        const saved =
          action === "rotate" && item
            ? await shares.rotate(owner.username, item)
            : action === "save" && preview
              ? await shares.save(owner.username, preview, item)
              : undefined;
        if (!saved) return;
        const { token, ...meta } = saved;
        identify({ ...owner, items: [meta, ...owner.items.filter((i) => i.id !== meta.id)] });
        if (token) show({ id: meta.id, url: location.origin + location.pathname + "#share/" + token });
        notify(t("Published", "Publicado") + " · v" + meta.version + " · " + meta.title);
        revise(undefined);
        inspect(undefined);
        if (action === "save") select(new Map());
      }
    } catch (e) {
      warn(message(lang, e));
    } finally {
      lock(false);
    }
  }
  async function copy(url: string) {
    try {
      await navigator.clipboard.writeText(url);
      notify(t("Link copied", "Enlace copiado"));
    } catch {
      notify(t("Select and copy the link manually.", "Selecciona y copia el enlace manualmente."));
    }
  }
  return (
    <>
      <p>
        {t(
          "Your repertoire is private. Choose the lines to include and add public annotations. Private names and notes stay out of this copy.",
          "Tu repertorio es privado. Elige las líneas y añade anotaciones públicas. Los nombres y las notas privadas quedan fuera de la copia.",
        )}
      </p>
      {status && (
        <p className="share-status" role="status">
          {status}
        </p>
      )}
      {!owner && (
        <div className="row">
          <a href="#settings">{t("Account settings", "Ajustes de cuenta")}</a>
          <button disabled={busy} onClick={reload}>
            {t("Retry connection", "Reintentar conexión")}
          </button>
        </div>
      )}
      {link && (
        <div className="panel stack">
          <label>
            {t("Unlisted link", "Enlace no listado")}
            <input value={link.url} readOnly onFocus={(event) => event.target.select()} />
          </label>
          <small>
            {t(
              "Copy this link now. Later you can replace or revoke it.",
              "Copia este enlace ahora. Más adelante podrás sustituirlo o revocarlo.",
            )}
          </small>
          <button onClick={() => copy(link.url)}>
            <Copy />
            {t("Copy link", "Copiar enlace")}
          </button>
        </div>
      )}
      {target && (
        <div className="row">
          <strong>
            {t("Replace content", "Sustituir contenido")} · {target.title} · v{target.version}
          </strong>
          <button
            disabled={busy}
            onClick={() => {
              revise(undefined);
              inspect(undefined);
            }}
          >
            <X />
            {t("Cancel", "Cancelar")}
          </button>
        </div>
      )}
      {preview ? (
        <section className="stack">
          <h2>
            {t("Preview", "Vista previa")} · {preview.title}
          </h2>
          <Viewer lines={preview.lines} lang={lang} />
          <details>
            <summary>{t("Inspect the full PGN", "Revisar el PGN completo")}</summary>
            <pre>{sharedPgn(preview, (target?.version ?? 0) + 1)}</pre>
          </details>
          {owner && (
            <p>
              {t(
                "Anyone with the link can view and copy this study. Revoking it stops future access only.",
                "Cualquier persona con el enlace podrá ver y copiar este estudio. Revocarlo impide accesos futuros.",
              )}
            </p>
          )}
          <div className="row">
            <button onClick={() => inspect(undefined)} disabled={busy}>
              <PencilLine />
              {t("Edit", "Editar")}
            </button>
            <DownloadStudy data={preview} lang={lang} version={(target?.version ?? 0) + 1} />
            {owner && (
              <button className="primary" disabled={busy} onClick={() => perform("save", target)}>
                <Share2 />
                {target
                  ? t("Publish new version", "Publicar nueva versión")
                  : t("Create unlisted link", "Crear enlace no listado")}
              </button>
            )}
          </div>
        </section>
      ) : p.lines.length ? (
        <fieldset className="stack share-form" disabled={busy}>
          <legend>{t("Public copy", "Copia pública")}</legend>
          <label>
            {t("Public title", "Título público")}
            <input maxLength={100} value={title} onChange={(e) => name(e.target.value)} />
          </label>
          {p.lines.length > 6 && (
            <label>
              {t("Find a saved line", "Buscar línea guardada")}
              <input value={query} onChange={(e) => search(e.target.value)} />
            </label>
          )}
          <div className="share-lines">
            {candidates.map((l) => (
              <label key={l.id}>
                <input
                  type="checkbox"
                  checked={draft.has(l.id)}
                  disabled={!draft.has(l.id) && draft.size >= shareMax}
                  onChange={(e) => choose(l.id, e.target.checked ? publicBranch(l) : undefined)}
                />
                <span>
                  {l.name}
                  <small>
                    {l.color === "w" ? t("White", "Blancas") : t("Black", "Negras")} ·{" "}
                    {l.moves
                      .slice(0, 7)
                      .map((s) => notation(s, lang))
                      .join(" ")}
                  </small>
                </span>
              </label>
            ))}
          </div>
          {lines.length > 0 && (
            <Viewer
              key={entries.map(([id]) => id).join(",")}
              lines={lines}
              lang={lang}
              edit={(i, line) => choose(entries[i][0], line)}
            />
          )}
          <button className="primary" disabled={!lines.length || !title.trim()} onClick={prepare}>
            <Check />
            {t("Preview", "Vista previa")} · {lines.length}
          </button>
        </fieldset>
      ) : (
        <p>
          <a href="#repertoire">
            {t("Save a line in your repertoire first", "Guarda primero una línea en tu repertorio")}
          </a>
        </p>
      )}
      {error && <p role="alert">{error}</p>}
      {owner && (
        <section className="stack">
          <div className="row spread">
            <h2>
              {t("My links", "Mis enlaces")} · {owner.items.length}
            </h2>
            <button disabled={busy} onClick={reload}>
              {t("Refresh links", "Actualizar enlaces")}
            </button>
          </div>
          {owner.items.map((item) => (
            <div className="share-item" key={item.id}>
              <strong>
                {item.title} · v{item.version}
              </strong>
              <small>
                {item.count} {t("lines", "líneas")} · {new Date(item.updatedAt).toLocaleString(lang)}
              </small>
              <div className="row">
                <button
                  disabled={busy}
                  onClick={() => {
                    revise(item);
                    inspect(undefined);
                    show(undefined);
                    notify("");
                    name(item.title);
                    warn("");
                  }}
                >
                  {t("Update content", "Actualizar contenido")}
                </button>
                <button disabled={busy} onClick={() => perform("rotate", item)}>
                  {t("Replace link", "Sustituir enlace")}
                </button>
                <button className="danger" disabled={busy} onClick={() => perform("revoke", item)}>
                  {t("Revoke", "Revocar")}
                </button>
              </div>
            </div>
          ))}
        </section>
      )}
    </>
  );
}

export function Share(props: Props) {
  const t = labels(props.p.lang);
  return (
    <div className="stack share-study">
      <div className="row spread">
        <h1>
          {props.token
            ? t("Shared study", "Estudio compartido")
            : t("Share repertoire", "Compartir repertorio")}
        </h1>
        <a href="#repertoire">
          <ArrowLeft />
          {t("Repertoire", "Repertorio")}
        </a>
      </div>
      {props.token ? <Reader {...props} token={props.token} /> : <OwnerPanel {...props} />}
    </div>
  );
}
