import { useEffect, useEffectEvent, useState } from "react";
import { z } from "zod";
import { ArrowLeft, ChevronRight, Copy, Globe2, Search, Star } from "lucide-react";
import { shareId, sharedStudy } from "../../domain/share";
import { mergeBranches } from "../../domain/repertoire";
import { sharedCopies } from "../../application/sharing";
import { labels, message, Viewer, DownloadStudy } from "../ShareReader";
import { CommunityPublish } from "./CommunityPublish";
import type { SocialProps } from "./model";
import "../Share.css";
import "./community.css";

const card = z.strictObject({
  id: shareId,
  title: z.string().max(100),
  count: z.int().positive(),
  author: z.string().regex(/^[a-z0-9_-]{3,32}$/),
  favorite: z.boolean(),
  hidden: z.boolean(),
  createdAt: z.int().positive(),
});
const list = z.strictObject({ items: z.array(card).max(20), more: z.boolean() });
const reading = z.strictObject({ item: card, data: sharedStudy });
const success = z.strictObject({ ok: z.literal(true) });
const base = "#social/community";

function Library(props: SocialProps) {
  const { p, username, call } = props;
  const t = labels(p.lang);
  const [typing, edit] = useState("");
  const [filter, search] = useState({ query: "", scope: "all", offset: 0 });
  const [creating, create] = useState(false);
  const [page, display] = useState<z.infer<typeof list>>();
  const [error, warn] = useState("");
  const load = useEffectEvent((query: object) => call("list", query));
  useEffect(() => {
    let active = true;
    display(undefined);
    warn("");
    load(filter)
      .then((result) => {
        if (active) display(list.parse(result));
      })
      .catch((e) => {
        if (active) warn(message(p.lang, e));
      });
    return () => {
      active = false;
    };
  }, [filter, p.lang]);
  if (creating && username)
    return <CommunityPublish {...props} username={username} cancel={() => create(false)} />;
  return (
    <>
      <div className="row spread">
        <h2>{t("Public repertoires", "Repertorios públicos")}</h2>
        {username && (
          <button onClick={() => create(true)}>
            <Globe2 size={17} />
            {t("New study", "Nuevo estudio")}
          </button>
        )}
      </div>
      <form
        className="community-search"
        onSubmit={(e) => {
          e.preventDefault();
          search({ ...filter, query: typing.trim(), offset: 0 });
        }}
      >
        <input
          type="search"
          maxLength={100}
          value={typing}
          onChange={(e) => edit(e.target.value)}
          aria-label={t("Search repertoires", "Buscar repertorios")}
          placeholder={t("Title, author or moves", "Título, autor o jugadas")}
        />
        <button type="submit" aria-label={t("Search", "Buscar")}>
          <Search size={18} />
        </button>
        {username && (
          <select
            aria-label={t("Show studies", "Ver estudios")}
            value={filter.scope}
            onChange={(e) => search({ scope: e.target.value, query: typing.trim(), offset: 0 })}
          >
            <option value="all">{t("All studies", "Todos los estudios")}</option>
            <option value="favorites">{t("Favorites", "Favoritos")}</option>
            <option value="mine">{t("My publications", "Mis publicaciones")}</option>
          </select>
        )}
      </form>
      {page ? (
        <section>
          {!page.items.length && (
            <p role="status">
              {filter.query
                ? t("No matching studies.", "No hay coincidencias.")
                : filter.scope === "favorites"
                  ? t(
                      "Open a study to add it to your favorites.",
                      "Abre un estudio para añadirlo a tus favoritos.",
                    )
                  : t("No publications yet.", "Todavía no hay publicaciones.")}
            </p>
          )}
          {page.items.map((item) => (
            <a className="community-entry" key={item.id} href={base + "/" + item.id}>
              <span>
                <strong>{item.title}</strong>
                <small>
                  @{item.author} · {t("Lines", "Líneas")} {item.count} ·{" "}
                  {new Date(item.createdAt).toLocaleDateString(p.lang)}
                </small>
                {item.hidden && <small>{t("Hidden by moderation", "Oculto por moderación")}</small>}
              </span>
              {item.favorite && <Star size={17} fill="currentColor" aria-label={t("Favorite", "Favorito")} />}
              <ChevronRight size={18} />
            </a>
          ))}
          {(page.more || filter.offset > 0) && (
            <div className="row">
              <button
                disabled={filter.offset === 0}
                onClick={() => search({ ...filter, offset: filter.offset - 20 })}
              >
                {t("Previous", "Anterior")}
              </button>
              <button disabled={!page.more} onClick={() => search({ ...filter, offset: filter.offset + 20 })}>
                {t("Next", "Siguiente")}
              </button>
            </div>
          )}
        </section>
      ) : error ? (
        <p role="alert">{error}</p>
      ) : (
        <progress aria-label={t("Loading", "Cargando")} />
      )}
      <div className="row">
        <a href="#repertoire">{t("My private repertoire", "Mi repertorio privado")}</a>
        {username ? (
          <a href="#share">{t("Unlisted links", "Enlaces no listados")}</a>
        ) : (
          <a href="#settings/account">
            {t(
              "Sign in to publish, report or save favorites",
              "Inicia sesión para publicar, denunciar o guardar favoritos",
            )}
          </a>
        )}
        <button className="plain" onClick={() => search({ ...filter })}>
          {t("Refresh", "Actualizar")}
        </button>
      </div>
    </>
  );
}

function Read({ p, username, call, change, slug }: SocialProps & { slug: string }) {
  const t = labels(p.lang);
  const [study, set] = useState<z.infer<typeof reading>>();
  const [error, warn] = useState("");
  const [info, notify] = useState("");
  const [reason, select] = useState("spam");
  const [busy, lock] = useState(false);
  const [reported, flag] = useState(false);
  const [removed, remove] = useState(false);
  const [saved, save] = useState(false);
  const [retry, refresh] = useState(0);
  const load = useEffectEvent((id: string) => call("read", { id }));
  useEffect(() => {
    let active = true;
    if (retry) warn("");
    if (!shareId.safeParse(slug).success) {
      warn(message(p.lang, Error("missing")));
      return;
    }
    load(slug)
      .then((result) => {
        if (active) set(reading.parse(result));
      })
      .catch((e) => {
        if (active) warn(message(p.lang, e));
      });
    return () => {
      active = false;
    };
  }, [p.lang, slug, retry]);

  const back = (
    <a href={base}>
      <ArrowLeft size={18} />
      {t("Library", "Biblioteca")}
    </a>
  );
  if (removed)
    return (
      <>
        {back}
        <p role="status">
          {t(
            "Access revoked. Existing copies remain.",
            "Acceso revocado. Se conservan las copias anteriores.",
          )}
        </p>
      </>
    );
  if (!study)
    return (
      <>
        {back}
        {error ? (
          <>
            <p role="alert">{error}</p>
            <button onClick={() => refresh(retry + 1)}>{t("Try again", "Reintentar")}</button>
          </>
        ) : (
          <progress aria-label={t("Loading", "Cargando")} />
        )}
      </>
    );
  const { item, data } = study;
  const attributed = { ...data, title: "@" + item.author + " · " + data.title };
  const link = location.origin + location.pathname + base + "/" + item.id;
  const mine = item.author === username;
  function store() {
    try {
      const lines = mergeBranches(p.lines, sharedCopies(attributed));
      const n = lines.length - p.lines.length;
      if (n) change({ lines });
      save(true);
      notify(
        n
          ? t("Private copies saved", "Copias privadas guardadas") + " · " + n
          : t("Already in your repertoire", "Ya está en tu repertorio"),
      );
    } catch {
      warn(
        t("No room in your repertoire. Export a PGN.", "No hay espacio en tu repertorio. Exporta un PGN."),
      );
    }
  }
  async function run(action: "report" | "favorite" | "revoke" | "copy") {
    if (busy) return;
    if (
      action === "revoke" &&
      !window.confirm(
        t(
          "Revoke this public link? Existing copies cannot be deleted.",
          "¿Revocar este enlace público? Las copias anteriores no se pueden eliminar.",
        ),
      )
    )
      return;
    lock(true);
    warn("");
    notify("");
    try {
      if (action === "copy") {
        await navigator.clipboard.writeText(link);
        notify(t("Link copied", "Enlace copiado"));
      } else {
        const body =
          action === "favorite" ? { value: !item.favorite } : action === "report" ? { reason } : {};
        success.parse(await call(action, { id: item.id, ...body }));
        if (action === "favorite") set({ item: { ...item, favorite: !item.favorite }, data });
        if (action === "revoke") remove(true);
        if (action === "report") {
          flag(true);
          notify(t("Report sent for review", "Denuncia enviada a revisión"));
        }
      }
    } catch (e) {
      if (e instanceof Error && e.message === "missing") set(undefined);
      warn(
        action === "copy"
          ? t("Select and copy the link manually.", "Selecciona y copia el enlace.")
          : message(p.lang, e),
      );
    } finally {
      lock(false);
    }
  }
  return (
    <>
      <div className="row spread">
        {back}
        {username && !item.hidden && (
          <button disabled={busy} aria-pressed={item.favorite} onClick={() => run("favorite")}>
            <Star size={17} fill={item.favorite ? "currentColor" : "none"} />
            {t("Favorite", "Favorito")}
          </button>
        )}
      </div>
      <div>
        <h2>{data.title}</h2>
        <small>
          @{item.author} · {new Date(item.createdAt).toLocaleDateString(p.lang)}
        </small>
      </div>
      {item.hidden && (
        <p role="status">
          {t("Hidden by moderation. Only you can see it.", "Oculto por moderación. Solo tú puedes verlo.")}
        </p>
      )}
      <Viewer notationLang={p.notationLang ?? "en"} lines={data.lines} lang={p.lang} />
      <div className="row">
        {saved ? (
          <a href="#repertoire">{t("My repertoire", "Mi repertorio")}</a>
        ) : (
          <button className="primary" onClick={store}>
            {t("Save private copy", "Guardar copia privada")}
          </button>
        )}
        <DownloadStudy data={attributed} lang={p.lang} />
      </div>
      {info && <p role="status">{info}</p>}
      {error && <p role="alert">{error}</p>}
      {!item.hidden && (
        <div className="community-link">
          <input
            aria-label={t("Public link", "Enlace público")}
            readOnly
            value={link}
            onFocus={(e) => e.target.select()}
          />
          <button disabled={busy} aria-label={t("Copy link", "Copiar enlace")} onClick={() => run("copy")}>
            <Copy size={17} />
          </button>
        </div>
      )}
      {mine ? (
        <button className="danger" disabled={busy} onClick={() => run("revoke")}>
          {t("Revoke access", "Revocar acceso")}
        </button>
      ) : username ? (
        <details>
          <summary>{t("Report this study", "Denunciar este estudio")}</summary>
          <div className="row">
            <select
              disabled={reported || busy}
              aria-label={t("Reason", "Motivo")}
              value={reason}
              onChange={(e) => select(e.target.value)}
            >
              <option value="spam">{t("Spam", "Publicidad")}</option>
              <option value="abuse">{t("Abuse", "Abuso")}</option>
              <option value="privacy">{t("Privacy", "Privacidad")}</option>
              <option value="other">{t("Other", "Otro")}</option>
            </select>
            <button disabled={busy || reported} onClick={() => run("report")}>
              {reported ? t("Reported", "Denunciado") : t("Submit report", "Enviar denuncia")}
            </button>
          </div>
        </details>
      ) : (
        <a href="#settings/account">
          {t("Sign in to report or save favorites", "Inicia sesión para denunciar o guardar favoritos")}
        </a>
      )}
    </>
  );
}

export default function Community(props: SocialProps) {
  return (
    <div className="community share-study stack">
      {props.slug ? <Read {...props} slug={props.slug} /> : <Library {...props} />}
    </div>
  );
}
