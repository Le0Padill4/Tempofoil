import { useEffect, useState } from "react";
import { RefreshCw, Trophy } from "lucide-react";
import { tr } from "../Practice";
import { ContestsBoard } from "./ContestsBoard";
import { list, game, ranking, review, type Match, type Offering, type ContestGame } from "./ContestsData";
import type { SocialProps } from "./model";
import "./contests.css";

export default function Contests({ call, p, go }: SocialProps) {
  const t = tr(p.lang);
  const [state, set] = useState<typeof list._output>();
  const [busy, wait] = useState(false);
  const [error, warn] = useState("");
  const [playing, play] = useState<{ event: string; data: ContestGame }>();
  const [boardName, select] = useState("weekly");
  const [eventLabel, label] = useState("");
  const [table, show] = useState<typeof ranking._output>();
  const [feedback, explain] = useState<{ id: string; message: string }>();
  const [tab, view] = useState("now");
  const [level, filter] = useState(0);
  const [peer, choose] = useState(0);
  useEffect(() => {
    let alive = true;
    call("list")
      .then((x) => list.parse(x))
      .then((x) => {
        if (alive) set(x);
      })
      .catch(() => {
        if (alive) warn("unavailable");
      });
    return () => {
      alive = false;
    };
  }, [call]);
  async function run(work: () => Promise<void>) {
    if (busy) return;
    wait(true);
    warn("");
    try {
      await work();
    } catch (e) {
      warn(e instanceof Error ? e.message : "unavailable");
    } finally {
      wait(false);
    }
  }
  async function refresh() {
    const next = list.parse(await call("list"));
    set(next);
    play(undefined);
    show(undefined);
    view("now");
    explain(undefined);
  }
  function update(op: string, body: object) {
    void run(async () => {
      await call(op, body);
      await refresh();
      if (op !== "privacy") {
        view(op === "submit" ? "past" : "now");
        window.scrollTo(0, 0);
        filter(0);
      }
    });
  }
  const notice = error && (
    <div className="stack" role="alert">
      <p>
        {error === "conflict"
          ? t("This attempt ended or was already submitted.", "El intento venció o ya se envió.")
          : t(
              "We could not confirm the result. Check the server again.",
              "No pudimos confirmar el resultado. Comprueba el estado del servidor.",
            )}
      </p>
      <button disabled={busy} onClick={() => run(refresh)}>
        {t("Reload challenges", "Recargar retos")}
      </button>
    </div>
  );
  if (!state) return notice || <progress aria-label={t("Loading challenges", "Cargando retos")} />;
  if (playing)
    return (
      <div className="tf-contests">
        {notice}
        <ContestsBoard
          game={playing.data}
          p={p}
          busy={busy}
          exit={() => {
            play(undefined);
            void run(refresh);
          }}
          submit={(answer) => update("submit", { event: playing.event, answer })}
        />
      </div>
    );
  const privacy = (
    <details className="tf-contest-privacy">
      <summary>{t("Who sees my scores?", "¿Quién ve mis resultados?")}</summary>
      <label>
        {t("Verified scores and username", "Puntos verificados y nombre de usuario")}
        <select
          value={state.audience}
          disabled={busy}
          onChange={(e) => update("privacy", { audience: e.target.value })}
        >
          <option value="private">{t("Only me", "Solo yo")}</option>
          <option value="friends">{t("Friends", "Amigos")}</option>
          <option value="public">{t("All participants", "Todos los participantes")}</option>
        </select>
      </label>
      <small>
        {t(
          "This applies to past scores too. Duel scores are always shared with your opponent.",
          "También afecta a resultados anteriores. En un duelo, tu rival siempre ve el resultado al terminar.",
        )}
      </small>
    </details>
  );
  if (!state.available)
    return (
      <section className="tf-contests stack panel">
        <h2>{t("Verified challenges are offline", "Retos verificados no disponibles")}</h2>
        <p>
          {t(
            "This server has no verified challenge provider. You can still train privately. Local scores never enter the rankings.",
            "Este servidor aún no cuenta con un validador de retos. Puedes practicar en privado. Tus resultados locales quedan fuera de la clasificación.",
          )}
        </p>
        <button className="primary" onClick={() => go("practice")}>
          {t("Practice on this device", "Practicar en este dispositivo")}
        </button>
        {state.audience !== "private" && privacy}
        {notice}
      </section>
    );
  const { events, offerings, now } = state;
  const opponent = state.friends.find((x) => x.id === peer)?.id ?? state.friends[0]?.id;
  const date = (ms: number) =>
    new Date(ms).toLocaleString(p.lang, { dateStyle: "short", timeStyle: "short" });
  const options = [
    ["weekly", t("Weekly training", "Entrenamiento semanal")],
    ["challenges", t("Daily challenges", "Retos diarios")],
    ["independent", t("Independent exercises", "Ejercicios individuales")],
    ["openings", t("Opening competitions", "Torneos de aperturas")],
    ["friends", t("Friends", "Amigos")],
  ];
  function leaderboard(board: string, event?: string) {
    show(undefined);
    select(board);
    label(event ? (events.find((x) => x.event === event)?.offering.title[p.lang] ?? "") : "");
    view("rank");
    void run(async () => show(ranking.parse(await call("ranking", { board, event }))));
  }
  const captions = {
    daily: t("Daily challenge", "Reto diario"),
    exercise: t("Independent exercise", "Ejercicio individual"),
    opening: t("Opening competition", "Torneo de aperturas"),
    friend: t("Duel", "Duelo"),
  };
  function summary(o: Offering) {
    return (
      <div>
        <small>
          {captions[o.scope]} · {t("Level", "Nivel")} {o.difficulty}{" "}
          {o.seconds ? " · " + o.seconds + " s" : ""}
        </small>
        <h3>{o.title[p.lang]}</h3>
      </div>
    );
  }
  function match(x: Match) {
    const { event, offering: o, result } = x;
    const started = now >= o.startsAt;
    const valid = now < x.until;
    return (
      <article key={event}>
        {summary(o)}
        {x.rival && (
          <strong>
            {x.incoming ? t("From", "De") : t("To", "Para")} @{x.rival}
          </strong>
        )}
        {result ? (
          <>
            <p>
              {result.valid ? t("Correct", "Correcta") : t("Incorrect", "Incorrecta")} · {result.score}{" "}
              {t("points", "puntos")} · {date(result.submitted)}
            </p>
            {x.comparison.map((c) => (
              <small key={c.username}>
                @{c.username} · {c.score} {t("points", "puntos")}
              </small>
            ))}
            {x.review && (
              <button
                disabled={busy}
                onClick={() =>
                  run(async () => {
                    const value = review.parse(await call("review", { event, lang: p.lang }));
                    if (value.review) explain({ id: event, message: value.review.summary });
                  })
                }
              >
                {t("Review", "Revisar")}
              </button>
            )}
            {feedback?.id === event && <p role="status">{feedback.message}</p>}
            {x.rematch && (
              <button disabled={busy} onClick={() => update("rematch", { event })}>
                {t("Rematch", "Revancha")}
              </button>
            )}
            {!x.rival && state?.available && state.ranking && o.scope === "opening" && (
              <button disabled={busy} onClick={() => leaderboard("openings", event)}>
                {t("Event standings", "Clasificación del torneo")}
              </button>
            )}
          </>
        ) : !valid ? (
          <p>
            {t("Expired", "Venció")} · {date(x.until)}
          </p>
        ) : !x.supported ? (
          <p>{t("Version unavailable", "Versión no disponible")}</p>
        ) : (
          <>
            <small>
              {started ? t("Ends", "Cierra") : t("Starts", "Empieza")} ·{" "}
              {date(started ? x.until : o.startsAt)}
            </small>
            {started && (
              <button
                className="primary"
                disabled={busy}
                onClick={() =>
                  run(async () => {
                    const data = game.parse(await call("start", { event }));
                    play({ event, data });
                    window.scrollTo(0, 0);
                  })
                }
              >
                {x.started ? t("Resume", "Retomar") : t("Start", "Empezar")}
              </button>
            )}
          </>
        )}
      </article>
    );
  }
  const open = events.filter((x) => !x.result && now < x.until);
  const past = events
    .filter((x) => x.result || now >= x.until)
    .sort((a, b) => (b.result?.submitted ?? b.until) - (a.result?.submitted ?? a.until));
  const offers = offerings.filter(
    (o) =>
      (!level || o.difficulty === level) &&
      (o.scope === "friend" ||
        !events.some((e) => e.offering.id === o.id && e.offering.version === o.version)),
  );
  return (
    <section className="tf-contests stack" aria-busy={busy}>
      <div className="row contest-tabs">
        <button aria-pressed={tab === "now"} onClick={() => view("now")}>
          {t("Play", "Jugar")}
        </button>
        <button aria-pressed={tab === "past"} onClick={() => view("past")}>
          {t("History", "Historial")}
        </button>
        {state.ranking && (
          <button aria-pressed={tab === "rank"} disabled={busy} onClick={() => leaderboard(boardName)}>
            <Trophy size={17} />
            {t("Standings", "Tabla")}
          </button>
        )}
        <button
          title={t("Refresh", "Actualizar")}
          aria-label={t("Refresh", "Actualizar")}
          disabled={busy}
          onClick={() => run(refresh)}
        >
          <RefreshCw size={18} />
        </button>
      </div>
      {notice}
      {tab === "past" ? (
        past.length ? (
          past.map(match)
        ) : (
          <p>{t("No finished challenges yet.", "Aún no hay retos finalizados.")}</p>
        )
      ) : tab === "rank" ? (
        <>
          <label>
            {t("Standings", "Clasificación")}
            <select value={boardName} disabled={busy} onChange={(e) => leaderboard(e.target.value)}>
              {options.map(([value, name]) => (
                <option key={value} value={value}>
                  {name}
                </option>
              ))}
            </select>
          </label>
          {eventLabel ? (
            <div className="row spread">
              <strong>{eventLabel}</strong>
              <button disabled={busy} onClick={() => leaderboard("openings")}>
                {t("This week", "Esta semana")}
              </button>
            </div>
          ) : (
            <small>
              {t(
                "Weekly from Monday 00:00 UTC. Only verified results shared with you appear.",
                "Semana desde el lunes a las 00:00 UTC. Solo verás resultados verificados compartidos contigo.",
              )}
            </small>
          )}
          {table && (
            <>
              <strong>
                {date(table.start)} – {date(table.end)}
              </strong>
              {table.rows.length ? (
                <table>
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>{t("Player", "Jugador")}</th>
                      <th>{t("Points", "Puntos")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {table.rows.map((row) => (
                      <tr key={row.username}>
                        <td>{row.rank}</td>
                        <td>@{row.username}</td>
                        <td>{row.score}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <p>{t("No shared results in this period.", "Sin resultados compartidos en este periodo.")}</p>
              )}
            </>
          )}
        </>
      ) : (
        <>
          {open.map(match)}
          {past[0] && (
            <details>
              <summary>{t("Last result", "Último resultado")}</summary>
              {match(past[0])}
            </details>
          )}
          <label>
            {t("Difficulty", "Dificultad")}
            <select value={level} onChange={(e) => filter(Number(e.target.value))}>
              <option value={0}>{t("All levels", "Todos los niveles")}</option>
              {[1, 2, 3, 4, 5].map((i) => (
                <option key={i} value={i}>
                  {i}
                </option>
              ))}
            </select>
          </label>
          {!offers.length && (
            <p>{t("No further challenges at this level.", "No hay más retos en este nivel.")}</p>
          )}
          {offers.map((o) => (
            <article key={o.id}>
              {summary(o)}
              <small>
                {t("Ends", "Cierra")} · {date(o.expiresAt)}
              </small>
              {o.scope === "friend" ? (
                opponent ? (
                  <>
                    <label>
                      {t("Friend", "Amigo")}
                      <select value={opponent} onChange={(e) => choose(Number(e.target.value))}>
                        {state.friends.map((x) => (
                          <option key={x.id} value={x.id}>
                            @{x.username}
                          </option>
                        ))}
                      </select>
                    </label>
                    <small>{t("You both see the result.", "Ambos verán el resultado.")}</small>
                    <button
                      disabled={busy}
                      onClick={() => update("create", { id: o.id, version: o.version, friend: opponent })}
                    >
                      {t("Challenge", "Retar")}
                    </button>
                  </>
                ) : (
                  <a href="#social/friends">{t("Add friends", "Añadir amigos")}</a>
                )
              ) : (
                <button disabled={busy} onClick={() => update("register", { id: o.id, version: o.version })}>
                  {t("Join", "Inscribirme")}
                </button>
              )}
            </article>
          ))}
        </>
      )}
      {privacy}
    </section>
  );
}
