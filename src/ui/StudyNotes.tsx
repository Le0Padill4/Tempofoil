import { Chess } from "chess.js";
import { useState, useEffect } from "react";
import type { Profile } from "../application/profile";
import { fullLesson, variationPool } from "../application/opening-library";
import { numbered, exploreUrl } from "../application/whiteCourse";
import type { AtlasLine } from "../domain/eco";
import type { Lang, Color } from "../domain/courses";
import { overview } from "../domain/education";
import { plans } from "../domain/middlegame";
import { notation, notationText } from "../domain/notation";
import { explainMove, formatLesson, planFor } from "../domain/understanding";
import { difference, total, type Step, type Note, type People, type Source } from "../domain/deep-study";
import { studyVersion } from "../infrastructure/study-packs";
import { atlas, matchesLine, through } from "../infrastructure/eco";
import { bookFor } from "../infrastructure/whiteBook";
import { tr } from "./Practice";
import { contrastMoves } from "../domain/openingFeedback";
import { Diagram } from "./Board";

export const courseUrl = fullLesson;
export const origin = (from: Source, lang: Lang) => {
  const names: Record<Source, [string, string]> = {
    source: ["Lichess catalog", "Catálogo Lichess"],
    example: ["Tempofoil example", "Ejemplo Tempofoil"],
    lesson: ["Tempofoil lesson", "Lección Tempofoil"],
    graph: ["Opening graph", "Árbol de aperturas"],
    master: ["Master sample", "Muestra de maestros"],
    practical: ["Amateur sample", "Muestra de aficionados"],
    engine: ["Stockfish continuation", "Continuación de Stockfish"],
  };
  return names[from][lang === "en" ? 0 : 1];
};

export function StudyGuide({ p, line, color }: { p: Profile; line: AtlasLine; color: Color }) {
  const { lang } = p;
  const t = tr(lang);
  const [open, set] = useState(false);
  const notes = open ? overview(line, lang, p.elo) : undefined;
  const plan = planFor(line.name)?.[lang];
  const fields = notes
    ? [
        [t("Objective", "Objetivo"), plan ?? notes.purpose],
        [t("Pawn structure", "Peones"), notes.structure],
        [t("Development", "Desarrollo"), notes.development],
        [t("Key squares", "Casillas clave"), notes.squares.join(", ")],
        [t("White", "Blancas"), notes.white],
        [t("Black", "Negras"), notes.black],
        [t("Tactics", "Táctica"), notes.tactics],
        [t("Traps and risks", "Trampas y riesgos"), notes.risk],
        [t("Watch out", "Cuidado"), notes.mistakes],
      ]
    : [];
  return (
    <details onToggle={(e) => set(e.currentTarget.open)}>
      <summary>{t("Opening plans and pitfalls", "Planes y riesgos de la apertura")}</summary>
      {fields.map(([k, v]) =>
        v ? (
          <p key={k}>
            <b>{k} · </b>
            {notationText(v, p.notationLang ?? lang)}
          </p>
        ) : null,
      )}
      <a href={exploreUrl(line, color)}>{t("Explore, save or compare", "Explorar, guardar o comparar")}</a>
    </details>
  );
}

function Samples({ people, fen, lang, nl }: { people: People; fen: string; lang: Lang; nl: Lang }) {
  const t = tr(lang);
  return (
    <details>
      <summary>{t("How people play", "Cómo juegan otras personas")}</summary>
      {(["master", "practical"] as const).map((k) => {
        const group = Object.entries(people)
          .flatMap(([m, v]) => (v[k] ? [{ m, s: v[k] }] : []))
          .sort((a, b) => total(b.s) - total(a.s));
        const n = group.reduce((a, { s }) => a + total(s), 0);
        if (!n) return null;
        return (
          <div key={k}>
            <b>
              {origin(k, lang)} · n = {n}
            </b>
            <p>
              {t(
                "White wins / draws / Black wins. Sample frequency, not a recommendation.",
                "Victorias blancas / tablas / victorias negras. La frecuencia en esta muestra no indica calidad.",
              )}
            </p>
            {group.map(({ m, s }) => {
              const san = new Chess(fen).move(m).san;
              return (
                <p key={m}>
                  <strong>{notation(san, nl)}</strong> · {total(s)} ({((100 * total(s)) / n).toFixed(1)}%) ·{" "}
                  {s.white}/{s.draws}/{s.black} · Elo ≈ {s.elo}{" "}
                  {k === "master" && s.ref.startsWith("https://lichess.org/broadcast/") && (
                    <a target="_blank" rel="noreferrer" href={s.ref}>
                      {t("Game", "Partida")}
                    </a>
                  )}
                </p>
              );
            })}
          </div>
        );
      })}
      <small>
        <a href="https://database.lichess.org/#broadcast">Lichess Broadcasts</a> ·{" "}
        <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a> ·{" "}
        {t("Tempofoil selection and calculations", "selección y cálculos de Tempofoil")}.{" "}
        <a href="https://database.lichess.org/#standard_games">Lichess 1100–1299 · CC0</a>
      </small>
    </details>
  );
}

export function StudyNotes({
  p,
  step,
  note,
  fen,
  people,
  ply,
}: {
  p: Profile;
  step: Step;
  note: Note;
  fen: string;
  people?: People;
  ply: number;
}) {
  const { lang } = p;
  const nl = p.notationLang ?? lang;
  const t = tr(lang);
  const [choice, select] = useState("");
  const line = step[3].find(([m]) => m === choice);
  const alternative =
    line && explainMove({ fen, san: line[0], continuation: line.slice(2) as string[], elo: p.elo });
  const fmt = (text: string) => formatLesson(text, lang, nl);
  return (
    <>
      <details>
        <summary>{t("Strategy and calculation", "Estrategia y cálculo")}</summary>
        <p>{fmt(note[lang].strategy)}</p>
        <p>{fmt(note[lang].deep)}</p>
        <p>
          <b>{fmt(note[lang].remember)}</b>
        </p>
        <small>
          {note.editorial
            ? t("Includes editorial notes", "Incluye notas editoriales")
            : t("Derived from the position", "Deducido de la posición")}{" "}
          · {origin(step[2], lang)}
        </small>
        {plans(fen, lang)
          .slice(0, 2)
          .map((idea) => (
            <p key={idea}>{notationText(idea, nl)}</p>
          ))}
      </details>
      <details>
        <summary>{t("Compare candidates", "Comparar candidatas")} · Stockfish</summary>
        <p>
          Stockfish Lite {studyVersion} · {t("depth", "profundidad")} {step[1]} ·{" "}
          {t("White perspective", "Desde las blancas")}
        </p>
        {step[3].some(([, v]) => v > step[3][0][1]) && (
          <p>
            {t(
              "The focused search and the comparison disagree. Check again at greater depth before drawing a conclusion.",
              "La búsqueda individual y la comparación discrepan. Conviene comprobar la posición a mayor profundidad.",
            )}
          </p>
        )}
        {step[3].map(([m, s, ...pv]) => {
          const cp = ply % 2 ? -s : s;
          const score =
            (cp > 0 ? "+" : cp < 0 ? "−" : "") +
            (Math.abs(cp) > 29000 ? "M" + (30000 - Math.abs(cp)) : (Math.abs(cp) / 100).toFixed(2));
          return (
            <button key={m} aria-pressed={choice === m} onClick={() => select(m)}>
              {score} · {[m, ...pv].map((san, i) => numbered(san, ply + i, nl)).join(" ")}
            </button>
          );
        })}
        {line && alternative && (
          <div className="study-candidate">
            <Diagram
              fen={new Chess(fen).move(line[0]).after}
              color={ply % 2 ? "b" : "w"}
              label={notation(line[0], nl)}
            />
            <p>{fmt(alternative[lang].brief)}</p>
            {line[0] !== step[0] && <p>{contrastMoves(fen, line[0], step[0], lang, nl)}</p>}
          </div>
        )}
      </details>
      {people && <Samples {...{ people, fen, lang, nl }} />}
    </>
  );
}

export function StudyBranches({
  line,
  color,
  p,
  fen,
}: {
  line: AtlasLine;
  color: Color;
  p: Profile;
  fen: string;
}) {
  const [query, search] = useState("");
  const [limit, more] = useState(12);
  const t = tr(p.lang);
  const lang = p.lang;
  const nl = p.notationLang ?? lang;
  const family = bookFor(color).family(line);
  const { main } = family;
  const [wider, expand] = useState(false);
  const pool = variationPool(family, line, atlas);
  const showFamily = line.id !== main.id && (!pool.length || wider || !!query.trim());
  const lines = showFamily ? family.lines : pool;
  const [reference, set] = useState(main.moves);
  useEffect(() => {
    let active = true;
    void import("../infrastructure/study-paths.json")
      .then(({ default: data }) => {
        const tail = (data as Record<string, string>)[main.id];
        if (active && tail) set([...main.moves, ...tail.split(" ")]);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [main]);
  const numberedMove = query.trim().match(/^(\d+)(\.{1,3}|…)\s*(\S+)$/);
  const visible = lines
    .filter((l) => {
      if (l.id === line.id) return false;
      if (!numberedMove) return !query || matchesLine(l, query);
      const m = l.moves[(Number(numberedMove[1]) - 1) * 2 + Number(numberedMove[2] !== ".")];
      const needle = numberedMove[3].toLowerCase();
      return m && [m, notation(m, "es")].some((s) => s.toLowerCase().startsWith(needle));
    })
    .sort(
      (a, b) =>
        difference(b.moves, reference) - difference(a.moves, reference) || a.moves.length - b.moves.length,
    );
  const transpose = through(fen)
    .filter((l) => {
      const i = l.keys.indexOf(fen.split(" ").slice(0, 4).join(" "));
      return i > 1 && difference(l.moves, line.moves) < i && l.id !== line.id;
    })
    .slice(0, 6);
  const link = (target: string) => courseUrl(target, color) + (target === line.id ? "" : "/from-" + line.id);
  const name = (l: AtlasLine) => (lang === "es" ? l.nameEs : l.name);
  const delta = (l: AtlasLine) => {
    const i = difference(l.moves, reference);
    const move = l.moves[i];
    if (!move) return t("Shared beginning", "Inicio común");
    const why = explainMove({
      fen: l.fens[i],
      san: move,
      history: l.moves.slice(0, i),
      continuation: l.moves.slice(i + 1),
      opening: l.name,
      elo: p.elo,
    });
    return (
      numbered(move, i, nl) +
      (reference[i] ? t(" instead of ", " en lugar de ") + notation(reference[i], nl) : "") +
      " · " +
      formatLesson(why[lang].brief, lang, nl) +
      (reference[i] && reference[i] !== move
        ? " " + contrastMoves(l.fens[i], move, reference[i], lang, nl)
        : "") +
      (planFor(l.name)?.id !== planFor(main.name)?.id && planFor(l.name)
        ? " " + formatLesson(planFor(l.name)?.[lang] ?? "", lang, nl)
        : "")
    );
  };
  return (
    <div className="study-branches">
      <a href={link(main.id)}>
        {t("Main line", "Línea principal")} · {name(main)}
      </a>
      {line.id !== main.id && <p>{delta(line)}</p>}
      {!!transpose.length && (
        <details>
          <summary>{t("Same position, different order", "Misma posición, otro orden")}</summary>
          {transpose.map((l) => (
            <a key={l.id} href={link(l.id)}>
              {name(l)} · {l.moves.map((m) => notation(m, nl)).join(" ")}
            </a>
          ))}
        </details>
      )}
      <label>
        {showFamily ? t("Family lines", "Líneas de la familia") : t("Variations", "Variantes")} ·{" "}
        {visible.length}
        <input
          type="search"
          value={query}
          onChange={(e) => {
            search(e.target.value);
            more(12);
          }}
        />
      </label>
      {line.id !== main.id && !!pool.length && !query.trim() && (
        <button
          aria-pressed={wider}
          onClick={() => {
            expand(!wider);
            more(12);
          }}
        >
          {wider ? t("Only this branch", "Solo esta variante") : t("All family lines", "Toda la familia")}
        </button>
      )}
      {visible.slice(0, limit).map((l) => (
        <a href={link(l.id)} key={l.id}>
          {l.eco} · {name(l)}
          <small>{delta(l)}</small>
        </a>
      ))}
      {visible.length > limit && <button onClick={() => more(limit + 12)}>{t("More", "Ver más")}</button>}
      <a href={exploreUrl(line, color)}>{t("Explore move orders", "Explorar órdenes de jugadas")}</a>
    </div>
  );
}
