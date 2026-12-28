import { Chess, type Move, type Square } from "chess.js";
import { teachingIdea } from "./coach-ideas";
import type { Lang } from "./courses";
import { type AtlasLine, positionKey } from "./eco";
import { teach } from "./education";
import { plans } from "./middlegame";
import { notationText } from "./notation";
import { coachingBand, type DossierCopy, translated } from "./dossier";
import { cause } from "./dossier-cause";
import { series } from "./dossier-editorial";

const editorial = new Map<string, { copy: DossierCopy; source: "editorial-1.1" | "editorial-1.4" }>();
function index() {
  if (editorial.size) return;
  for (const set of series) {
    const board = new Chess();
    for (const san of set.prefix.split(" ")) board.move(san, { strict: true });
    for (const [san, es, en] of set.moves) {
      editorial.set(positionKey(board.fen()) + " " + san, {
        copy: [es, en],
        source: set.edition ? "editorial-1.4" : "editorial-1.1",
      });
      board.move(san, { strict: true });
    }
  }
}

export function noteFor(move: Move, lang: Lang) {
  index();
  const note = editorial.get(positionKey(move.before) + " " + move.san);
  if (note) return { source: note.source, text: translated(note.copy, lang) } as const;
  const idea = teachingIdea(move);
  if (idea) return { source: "editorial-legacy", text: translated(idea.why, lang) } as const;
}

const text = (lang: Lang) => (es: string, en: string) => (lang === "es" ? es : en);
const role = {
  p: ["peón", "pawn"],
  n: ["caballo", "knight"],
  b: ["alfil", "bishop"],
  r: ["torre", "rook"],
  q: ["dama", "queen"],
  k: ["rey", "king"],
} as const;
const center: Square[] = ["e4", "e5", "d4", "d5"];
// A legal reply is a calculation prompt, not an evaluation. No material
// consequence is asserted without first playing the complete sequence.
export function consequence(move: Move, lang: Lang) {
  const t = text(lang);
  const b = new Chess(move.after);
  const replies = b.moves({ verbose: true });
  if (!replies.length)
    return t(
      move.san.endsWith("#") ? "El rey está en mate." : "El rey está ahogado.",
      move.san.endsWith("#") ? "The king is checkmated." : "The king is stalemated.",
    );
  const mate = replies.find((m) => m.san.endsWith("#"));
  if (mate) return t("Permite mate inmediato con ", "Allows immediate mate with ") + mate.san + ".";
  const pressure = replies.find((m) => m.captured && m.to === move.to);
  if (pressure)
    return (
      t("Calcula la captura ", "Calculate the capture ") +
      pressure.san +
      t(" sobre la pieza que acaba de moverse.", " on the piece that just moved.")
    );
  if (b.inCheck())
    return (
      t("El rival tiene que resolver el jaque. Prueba ", "The opponent must answer the check. Try ") +
      replies[0].san +
      "."
    );
  const contact = replies.find((m) => m.piece === "p" && m.captured === "p");
  if (contact)
    return (
      t("El rival puede cambiar la estructura con ", "The opponent can alter the structure with ") +
      contact.san +
      "."
    );
  const castle = replies.find((m) => m.isKingsideCastle() || m.isQueensideCastle());
  if (castle)
    return t("El rival aún puede enrocar con ", "The opponent can still castle with ") + castle.san + ".";
  const develops = replies.find(
    (m) => ["n", "b"].includes(m.piece) && m.from[1] === (m.color === "w" ? "1" : "8"),
  );
  if (develops)
    return (
      t("Estudia cómo responde el rival si desarrolla con ", "Study how your opponent can develop with ") +
      develops.san +
      "."
    );
  const check = replies.find((m) => m.san.endsWith("+"));
  if (check) return t("Calcula la respuesta con jaque ", "Calculate the checking reply ") + check.san + ".";
  return (
    t("Compara tu plan con la réplica legal ", "Compare your plan with the legal reply ") +
    replies[0].san +
    "."
  );
}
function coachingTask(move: Move, next: Move | undefined, level: number, lang: Lang, candidates: string[]) {
  const t = text(lang);
  const band = coachingBand(level);
  const b = new Chess(move.after);
  const square = center.find((s) => b.attackers(s, move.color).includes(move.to));
  const feature = square ?? move.to;
  const reply = next?.san;
  if (!reply)
    return move.san.endsWith("#")
      ? t(
          "Reconstruye el mate. ¿Qué casillas de salida están cubiertas?",
          "Rebuild the mate. Which escape squares are covered?",
        )
      : t(
          "Vuelve a la posición anterior y busca otra idea.",
          "Return to the previous position and look for another idea.",
        );
  switch (band.hint) {
    case "square":
      return t(
        "Sigue el recorrido de " + move.from + " a " + move.to + ". Mira ahora " + next.to + ".",
        "Follow the move from " + move.from + " to " + move.to + ". Now look at " + next.to + ".",
      );
    case "piece":
      return t(
        "Busca la pieza rival de " + next.from + ". ¿Qué cambia si llega a " + next.to + "?",
        "Find the opposing " +
          translated(role[next.piece], lang) +
          " on " +
          next.from +
          ". What changes when it reaches " +
          next.to +
          "?",
      );
    case "target":
      return t(
        "Cuenta quién controla " + feature + " antes y después de " + reply + ".",
        "Count who controls " + feature + " before and after " + reply + ".",
      );
    case "reply":
      return t(
        "Si el rival juega " + reply + ", ¿qué cambia en " + next.to + "?",
        "If the opponent plays " + reply + ", what changes on " + next.to + "?",
      );
    case "trade":
      return next.captured
        ? t(
            "Calcula " + reply + ". ¿Hay una recaptura segura en " + next.to + "?",
            "Calculate " + reply + ". Is there a safe recapture on " + next.to + "?",
          )
        : t(
            "Tras " + reply + ", ¿conviene cambiar piezas o mantener la tensión en torno a " + feature + "?",
            "After " + reply + ", is it better to trade pieces or keep tension around " + feature + "?",
          );
    case "structure":
      return t(
        "Tras " +
          reply +
          ", identifica la pieza menos activa y comprueba qué ruptura de peón mejoraría su movilidad.",
        "After " +
          reply +
          ", identify the least active piece and test which pawn break could improve its mobility.",
      );
    case "comparison":
      return candidates.length > 1
        ? t(
            "Compara " +
              move.san +
              " con " +
              candidates[1] +
              ". ¿En cuál de las dos líneas es más vulnerable " +
              feature +
              "?",
            "Compare " +
              move.san +
              " with " +
              candidates[1] +
              ". In which line is " +
              feature +
              " more vulnerable?",
          )
        : t(
            "Reconstruye la línea forzada y localiza el primer desvío legal.",
            "Reconstruct the forced line and find the first legal deviation.",
          );
    case "calculation":
      return t(
        "Calcula sin mover las piezas. Tras " +
          reply +
          ", compara los tiempos necesarios para activar la última pieza con los del contrajuego rival.",
        "Calculate without moving. After " +
          reply +
          ", compare the tempi needed to activate your last piece with the pace of opposing counterplay.",
      );
  }
}

// Historical sequences and Stockfish continuations have separate provenance.
// Stop before any flagged reply instead of recommending a historical error.
export function annotate(line: AtlasLine, ply: number, lang: Lang, elo: number) {
  const band = coachingBand(elo);
  if (!Number.isInteger(ply) || ply < 0 || ply >= line.moves.length) throw RangeError("ply");
  const b = new Chess(line.fens[ply]);
  const legal = b.moves({ verbose: true });
  const selected = legal.find((m) => m.san === line.moves[ply]);
  if (!selected) throw Error("illegal source");
  const warning = line.warnings[ply];
  const base = noteFor(selected, lang);
  const reason = warning || base ? undefined : cause(b, new Chess(selected.after), selected, lang);
  const provenance = warning
    ? "engine-warning"
    : (base?.source ?? (reason ? "causal-rule" : "position-rule"));
  const engine = line.recommendations[ply]?.[1];
  const choices = [
    ...new Set([
      warning?.[0],
      selected.san,
      engine,
      line.alternatives[ply],
      ...legal.filter((m) => m.captured || m.san.endsWith("+")).map((m) => m.san),
      ...legal.map((m) => m.san),
    ]),
  ]
    .filter((s): s is string => !!s && legal.some((m) => m.san === s))
    .slice(0, band.candidates);
  const sequence: string[] = [];
  const continuation = new Chess(selected.after);
  let next: Move | undefined;
  let historical = 0;
  if (!warning)
    for (let i = ply + 1; i <= ply + band.depth; i++) {
      if (line.warnings[i]) break;
      const san = line.moves[i] ?? line.principal[i - line.moves.length];
      if (!san) break;
      const move = continuation.move(san, { strict: true });
      next ??= move;
      sequence.push(san);
      if (i < line.moves.length) historical++;
    }
  const t = text(lang);
  const body = warning
    ? teach(line, ply, lang, elo)
    : (base?.text ?? reason?.text ?? teach(line, ply, lang, elo));
  const words = elo < 1000 && !warning && !selected.san.endsWith("#") ? body.split(/(?<=\.)\s/)[0] : body;
  const intro =
    elo < 800
      ? t(
          "De " + selected.from + " a " + selected.to + ". ",
          "Move from " + selected.from + " to " + selected.to + ". ",
        )
      : "";
  const task = warning
    ? t(
        "Antes de repetir la secuencia compara la alternativa del motor ",
        "Before repeating this sequence compare the engine alternative ",
      ) +
      warning[0] +
      "."
    : coachingTask(selected, next, elo, lang, choices);
  const more = elo >= 1400 && !warning && next ? plans(next.after, lang).slice(0, elo >= 1800 ? 2 : 1) : [];
  return {
    provenance,
    band,
    choices,
    sequence,
    historical,
    warning: warning?.[0],
    source: line.source,
    why: notationText(intro + words, lang),
    task: notationText(task, lang),
    effect: notationText(consequence(selected, lang), lang),
    more: more.map((fact) => notationText(fact, lang)),
    focus: [...new Set([selected.to, selected.from, ...(next ? [next.to] : [])])].slice(0, band.marks),
  };
}
