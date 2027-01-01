import { useState, useEffect } from "react";
import { Play, Pause, ArrowLeft, ArrowRight, RotateCcw } from "lucide-react";
import { notation } from "../domain/notation";
import type { Lang } from "../domain/courses";
import type { Replay, Track } from "../domain/review-learning";
import { tr } from "./Practice";

export function trackName(t: ReturnType<typeof tr>, track: Track) {
  switch (track.kind) {
    case "record":
      return t("Recorded game", "Partida registrada");
    case "reply":
      return t("Possible reply", "Respuesta posible");
    case "punishment":
      return t("Best reply", "Respuesta del motor");
    case "best":
      return t("Recommendation", "Recomendación");
    case "other":
      return track.equivalent ? t("Equivalent", "Equivalente") : t("Alternative", "Alternativa");
  }
}
export function ReviewReplay({
  replay,
  lang,
  notationLang,
  change,
  close,
}: {
  replay: Replay;
  lang: Lang;
  notationLang: Lang;
  change: (next: Replay) => void;
  close: () => void;
}) {
  const t = tr(lang);
  const { tracks, choice, at } = replay;
  const current = tracks[choice];
  const san = (s: string) => notation(s, notationLang);
  const path = current.moves;
  const [playing, run] = useState(false);
  const [slow, toggle] = useState(false);
  const show = (index: number) => {
    run(false);
    change({ ...replay, at: index });
  };
  useEffect(() => {
    if (!playing) return;
    const pause = () => {
      if (document.hidden) run(false);
    };
    const timer = setTimeout(
      () => {
        if (at + 1 >= path.length) run(false);
        if (at < path.length && !document.hidden) change({ ...replay, at: at + 1 });
      },
      slow ? 2500 : 1100,
    );
    document.addEventListener("visibilitychange", pause);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", pause);
    };
  }, [playing, slow, change, replay, at, path.length]);
  return (
    <section className="rv-walk stack" aria-label={t("Line playback", "Recorrido de variantes")}>
      <div className="rv-pair">
        <strong>{trackName(t, current)}</strong>
        <small>{current.kind === "record" ? "PGN" : t("Hypothetical", "Hipótesis")}</small>
      </div>
      <div className="rv-steps">
        <button
          disabled={!at}
          aria-label={t("Step back", "Retroceder en la línea")}
          onClick={() => show(at - 1)}
        >
          <ArrowLeft />
        </button>
        <span aria-live="polite">
          {at ? san(path[at - 1]) : t("Before", "Antes")} · {at}/{path.length}
        </span>
        <button
          disabled={at === path.length}
          aria-label={t("Step forward", "Avanzar en la línea")}
          onClick={() => show(at + 1)}
        >
          <ArrowRight />
        </button>
      </div>
      <div className="v2-quick rv-play">
        <button aria-label={t("Restart variation", "Reiniciar variante")} onClick={() => show(0)}>
          <RotateCcw />
        </button>
        <button
          className="primary"
          onClick={() => {
            if (at === path.length) show(0);
            run(!playing);
          }}
        >
          {playing ? <Pause /> : <Play />}
          {playing ? t("Pause", "Pausar") : t("Play", "Reproducir")}
        </button>
        <button aria-pressed={slow} onClick={() => toggle(!slow)}>
          {t("Slow", "Lento")}
        </button>
      </div>
      {tracks.length > 1 && (
        <div className="rv-switch">
          {tracks.map((track, i) => (
            <button
              key={track.kind + track.moves[0]}
              type="button"
              aria-pressed={choice === i}
              onClick={() => {
                run(false);
                change({ tracks, choice: i, at: Math.min(at, track.moves.length) });
              }}
            >
              {trackName(t, track)} · {san(track.kind === "punishment" ? track.moves[1] : track.moves[0])}
            </button>
          ))}
        </div>
      )}
      <button type="button" className="plain" onClick={close}>
        <RotateCcw />
        {t("Return to decision", "Volver a la decisión")}
      </button>
      <div className="rv-trace">
        {path.map((step, i) => (
          <button
            key={path.slice(0, i + 1).join(" ")}
            onClick={() => show(i + 1)}
            aria-current={at === i + 1 ? "step" : undefined}
          >
            {san(step)}
          </button>
        ))}
      </div>
    </section>
  );
}
