import { ChevronDown, Search, RefreshCw, ShieldCheck, Users, Download } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { z } from "zod";
import { Piece } from "../Board";
import { tr } from "../Practice";
import type { SocialProps } from "./model";
import "./friends.css";

const pieces = { knight: "n", rook: "r", king: "k", bishop: "b" } as const;
const avatar = z.enum(["knight", "rook", "king", "bishop"]);
const identity = z.object({ id: z.int().positive(), username: z.string().max(32) });
const person = identity.extend({ display: z.string().max(40), avatar });
const profile = person
  .omit({ id: true, username: true })
  .extend({ discoverable: z.boolean(), shareProgress: z.boolean(), revision: z.int().nonnegative() });
const listing = z.object({
  profile,
  incoming: z.array(person),
  outgoing: z.array(person),
  blocked: z.array(identity),
  friends: z.array(person.extend({ attempts: z.int().nonnegative().optional() })),
});
type Player = z.infer<typeof person>;
type List = z.infer<typeof listing>;
type Editor = z.infer<typeof profile>;
type Action = (op: string, body?: object) => Promise<void>;
type Translate = ReturnType<typeof tr>;

function Portrait({ piece }: { piece: Player["avatar"] }) {
  return (
    <span className="friend-portrait">
      <Piece color="w" type={pieces[piece]} />
    </span>
  );
}

function exportProfile(username: string, data: List) {
  const url = URL.createObjectURL(
    new Blob([JSON.stringify({ username, ...data }, null, 2)], { type: "application/json" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = "tempofoil-social.json";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}

function EditProfile({
  t,
  data,
  username,
  act,
}: {
  t: Translate;
  data: List;
  username: string;
  act: Action;
}) {
  const [draft, setDraft] = useState<Editor>(data.profile);
  const avatars = {
    knight: t("Knight", "Caballo"),
    rook: t("Rook", "Torre"),
    king: t("King", "Rey"),
    bishop: t("Bishop", "Alfil"),
  };
  return (
    <details className="friend-editor">
      <summary>
        <Portrait piece={data.profile.avatar} />
        <span>
          <strong dir="auto">{data.profile.display}</strong>
          <small>
            {data.profile.display !== username && "@" + username + " · "}
            {data.profile.discoverable
              ? t("Visible in search", "Visible en búsqueda")
              : t("Hidden from search", "Oculto en búsqueda")}
          </small>
          <span className="friend-link">{t("Edit profile and privacy", "Editar perfil y privacidad")}</span>
        </span>
        <ChevronDown size={18} aria-hidden />
      </summary>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          void act("profile", draft);
        }}
        className="stack"
      >
        <label>
          {t("Display name", "Nombre visible")}
          <input
            required
            maxLength={40}
            value={draft.display}
            onChange={(e) => setDraft({ ...draft, display: e.target.value })}
            autoComplete="off"
          />
        </label>
        <small>
          {t(
            "Invitations show your Tempofoil name and username.",
            "Las invitaciones muestran tu alias y usuario de Tempofoil.",
          )}
        </small>
        <fieldset className="friend-avatars" aria-label={t("Choose an avatar", "Elige un avatar")}>
          {avatar.options.map((piece) => (
            <button
              type="button"
              key={piece}
              aria-label={avatars[piece]}
              title={avatars[piece]}
              aria-pressed={draft.avatar === piece}
              onClick={() => setDraft({ ...draft, avatar: piece })}
            >
              <Portrait piece={piece} />
            </button>
          ))}
        </fieldset>
        <label className="friend-option">
          <input
            type="checkbox"
            checked={draft.discoverable}
            onChange={(e) => setDraft({ ...draft, discoverable: e.target.checked })}
          />
          {t("Appear in search and receive requests", "Aparecer en búsquedas y recibir solicitudes")}
        </label>
        {data.profile.discoverable && !draft.discoverable && data.incoming.length > 0 && (
          <small>
            {t(
              "Hiding closes pending requests you received.",
              "Al ocultarte se cierran las solicitudes recibidas.",
            )}
          </small>
        )}
        <label className="friend-option">
          <input
            type="checkbox"
            checked={draft.shareProgress}
            onChange={(e) => setDraft({ ...draft, shareProgress: e.target.checked })}
          />
          {t(
            "Share synced attempt count with friends",
            "Compartir el total de intentos sincronizados con amigos",
          )}
        </label>
        <small>
          {t(
            "Your games, results and mistakes stay private.",
            "Tus partidas, resultados y errores siguen privados.",
          )}
        </small>
        <div className="friend-actions">
          <button type="submit" className="primary">
            {t("Save profile", "Guardar perfil")}
          </button>
          <button type="button" onClick={() => exportProfile(username, data)}>
            <Download size={17} aria-hidden />
            {t("Export contacts", "Exportar contactos")}
          </button>
        </div>
      </form>
    </details>
  );
}

function Contact({
  who,
  role,
  t,
  act,
}: {
  who: Player & { attempts?: number };
  role: "friends" | "incoming" | "outgoing" | "search";
  t: Translate;
  act: Action;
}) {
  const [reason, choose] = useState("spam");
  const { id, username, avatar: piece, display, attempts } = who;
  const invoke = (op: string) => void act(op, { id });
  return (
    <li>
      <div className="friend-identity">
        <Portrait piece={piece} />
        <div>
          <strong dir="auto">{display}</strong>
          <small>@{username}</small>
          {attempts !== undefined && (
            <small>
              {t("Synced attempts", "Intentos sincronizados")} · {attempts} ·{" "}
              {t("Unverified", "Sin verificar")}
            </small>
          )}
        </div>
      </div>
      <div className="friend-actions">
        {role === "search" && (
          <button className="primary" onClick={() => invoke("request")}>
            {t("Send request", "Enviar solicitud")}
          </button>
        )}
        {role === "incoming" && (
          <>
            <button className="primary" onClick={() => invoke("accept")}>
              {t("Accept", "Aceptar")}
            </button>
            <button onClick={() => invoke("reject")}>{t("Decline", "Rechazar")}</button>
          </>
        )}
        {role === "outgoing" && (
          <button onClick={() => invoke("cancel")}>{t("Cancel request", "Cancelar solicitud")}</button>
        )}
      </div>
      <details>
        <summary>
          <ShieldCheck size={17} aria-hidden />
          {t("Manage", "Gestionar")} @{username}
        </summary>
        <div className="friend-actions">
          {role === "friends" && (
            <button
              onClick={() => {
                if (confirm(t("Remove this friend?", "¿Eliminar esta amistad?"))) invoke("remove");
              }}
            >
              {t("Remove friend", "Eliminar amistad")}
            </button>
          )}
          <button
            onClick={() => {
              if (
                confirm(
                  t(
                    "Block this player and remove any friendship or requests?",
                    "¿Bloquear y eliminar la amistad o las solicitudes?",
                  ),
                )
              )
                invoke("block");
            }}
          >
            {t("Block", "Bloquear")}
          </button>
        </div>
        <form
          className="friend-actions"
          onSubmit={(e) => {
            e.preventDefault();
            void act("report", { id, reason });
          }}
        >
          <select
            aria-label={t("Report reason", "Motivo del reporte")}
            value={reason}
            onChange={(e) => choose(e.target.value)}
          >
            <option value="spam">Spam</option>
            <option value="abuse">{t("Abuse", "Abuso")}</option>
            <option value="impersonation">{t("Impersonation", "Suplantación")}</option>
          </select>
          <button type="submit">{t("Report", "Reportar")}</button>
        </form>
      </details>
    </li>
  );
}

export default function Friends(props: SocialProps) {
  return props.username ? (
    <Directory key={props.username} username={props.username} call={props.call} t={tr(props.p.lang)} />
  ) : null;
}
function Directory({ username, call, t }: { username: string; call: SocialProps["call"]; t: Translate }) {
  const [data, set] = useState<List>();
  const [input, query] = useState("");
  const [results, show] = useState<Player[]>();
  const [status, notify] = useState("");
  const [busy, loading] = useState(false);
  const pending = useRef(0);
  const act: Action = async (op, body = {}) => {
    const ticket = ++pending.current;
    loading(true);
    notify("");
    try {
      const response = await call(op, body);
      if (ticket !== pending.current) return;
      if (op === "search") {
        show(z.object({ items: z.array(person) }).parse(response).items);
      } else {
        set(listing.parse(response));
        show(undefined);
        if (op !== "list")
          notify(
            op === "report"
              ? t("Report recorded for review.", "Reporte registrado para revisión.")
              : op === "profile"
                ? t("Profile saved.", "Perfil guardado.")
                : t("Contacts updated.", "Contactos actualizados."),
          );
      }
    } catch (error) {
      if (ticket !== pending.current) return;
      const code = error instanceof Error ? error.message : "";
      if (code === "expired") {
        set(undefined);
        show(undefined);
      }
      notify(
        code === "conflict"
          ? t(
              "A newer version exists. Refresh to load it.",
              "Hay cambios más recientes. Actualiza para verlos.",
            )
          : code === "invalid"
            ? t(
                "Check the name. Use letters, numbers, spaces or simple punctuation.",
                "Revisa el nombre. Usa letras, números, espacios o puntuación simple.",
              )
            : code === "rate"
              ? t(
                  "Too many requests. Try again later.",
                  "Demasiadas solicitudes. Vuelve a intentarlo más tarde.",
                )
              : code === "expired"
                ? t("Sign in again to continue.", "Inicia sesión de nuevo para continuar.")
                : t(
                    "Could not complete the action. Refresh and try again.",
                    "No se pudo completar la acción. Actualiza y vuelve a intentarlo.",
                  ),
      );
    } finally {
      if (ticket === pending.current) loading(false);
    }
  };
  const initial = useRef(act);
  useEffect(() => {
    void initial.current("list");
    return () => {
      pending.current++;
    };
  }, []);
  const visible = results?.filter(
    (item) =>
      !data || ![...data.friends, ...data.incoming, ...data.outgoing].some((other) => other.id === item.id),
  );
  const group = (
    role: "friends" | "incoming" | "outgoing" | "search",
    title: string,
    items: List["friends"],
  ) =>
    items.length > 0 && (
      <section key={role}>
        <h3>
          {title} · {items.length}
        </h3>
        <ul>
          {items.map((who) => (
            <Contact key={who.id} who={who} role={role} act={act} t={t} />
          ))}
        </ul>
      </section>
    );
  return (
    <fieldset className="friend-directory" disabled={busy} aria-busy={busy}>
      <div className="friend-heading">
        <h2>
          <Users size={19} aria-hidden />
          {t("Friends", "Amigos")}
        </h2>
        <button onClick={() => void act("list")}>
          <RefreshCw size={15} aria-hidden />
          {t("Refresh", "Actualizar")}
        </button>
      </div>
      <div role="status">{busy ? t("Updating…", "Actualizando…") : status}</div>
      {data && (
        <>
          <EditProfile key={data.profile.revision} username={username} data={data} t={t} act={act} />
          {group("incoming", t("Requests received", "Solicitudes recibidas"), data.incoming)}
          <form
            className="friend-find"
            onSubmit={(e) => {
              e.preventDefault();
              void act("search", { query: input.trim() });
            }}
          >
            <label htmlFor="friend-search">
              {t("Find a Tempofoil username", "Buscar un usuario de Tempofoil")}
            </label>
            <input
              id="friend-search"
              autoComplete="off"
              spellCheck={false}
              autoCapitalize="none"
              required
              minLength={3}
              maxLength={32}
              pattern="[a-zA-Z0-9_\-]{3,32}"
              value={input}
              onChange={(e) => {
                query(e.target.value);
                show(undefined);
              }}
            />
            <button type="submit" className="primary">
              <Search size={17} aria-hidden />
              {t("Search", "Buscar")}
            </button>
            <small>
              {t(
                "Start with at least three characters. Only visible profiles appear.",
                "Escribe las tres primeras letras o más. Solo aparecen perfiles visibles.",
              )}
            </small>
          </form>
          {visible &&
            (visible.length ? (
              group("search", t("Search results", "Resultados"), visible)
            ) : (
              <p role="status">{t("No new visible matches.", "Sin coincidencias visibles nuevas.")}</p>
            ))}
          {group("outgoing", t("Sent requests", "Solicitudes enviadas"), data.outgoing)}
          {group("friends", t("My friends", "Mis amigos"), data.friends)}
          {!data.friends.length && !data.incoming.length && !data.outgoing.length && (
            <p>
              {t(
                "Search for someone or enable discovery in your profile to receive requests.",
                "Busca a alguien o activa la búsqueda en tu perfil para recibir solicitudes.",
              )}
            </p>
          )}
          {data.blocked.length > 0 && (
            <section>
              <h3>{t("Blocked players", "Usuarios bloqueados")}</h3>
              <ul>
                {data.blocked.map((who) => (
                  <li key={who.id} className="friend-actions">
                    <span>@{who.username}</span>
                    <button onClick={() => void act("unblock", { id: who.id })}>
                      {t("Unblock", "Desbloquear")}
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}
    </fieldset>
  );
}
