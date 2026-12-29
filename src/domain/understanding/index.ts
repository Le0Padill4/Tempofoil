import type { Square } from "chess.js";
import { notationText } from "../notation";
import { analyze, type Analysis, type Inquiry, type Evidence } from "./facts";
import { editorial } from "./editorial";
import { strategic } from "./strategy";
import { tactical, type Idea, es } from "./tactics";
import { planFor } from "./plans";

export { planFor };
export type { Inquiry, Evidence };
export type LessonText = { brief: string; strategy: string; deep: string; remember: string };
const centerSquares = new Set(["e4", "d4", "d5", "e5"]);
export const reasoningVersion = "position-1";
export type Explanation = {
  es: LessonText;
  en: LessonText;
  concepts: string[];
  editorial: boolean;
  source: string;
  facts: Evidence;
  highlight: Square[];
  version: string;
};
type Lang = "es" | "en";
export function formatLesson(text: string, lang: Lang, notationLang: Lang) {
  if (lang === notationLang) return text;
  if (lang === "en") return notationText(text, "es");
  const letters: Record<string, string> = { T: "R", A: "B", C: "N", D: "Q", R: "K" };
  return text.replace(
    /(?<![\p{L}\p{N}])(?:[TACDR][a-h]?[1-8]?x?[a-h][1-8]|[a-h](?:x[a-h])?[18]=[TACD])[+#]?(?![\p{L}\p{N}])/gu,
    (token) => token.replace(/^[TACDR]|(?<==)[TACD]/g, (x) => letters[x]),
  );
}
function reminder(a: Analysis, lang: Lang, lead: Idea) {
  const t = (s: string, e: string) => (lang === "es" ? s : e);
  const { f, m, after, c, enemy } = a;
  const anchor = lead.marks.at(-1) ?? m.to;
  if (f.mate || f.matingAlternatives.length)
    return t(
      `Antes de mover, cuenta las salidas del rey en ${after[enemy].king} y revisa tus jaques.`,
      `Before moving, count the escapes of the king on ${after[enemy].king} and check your forcing moves.`,
    );
  if (f.forced && f.matingReplies.length)
    return t(
      `¿En qué turno anterior todavía podías elegir cómo proteger al rey de ${after[c].king}?`,
      `On which earlier turn could you still choose how to protect the king on ${after[c].king}?`,
    );
  if (f.matingReplies.length)
    return t(
      `Antes de elegir ${es(m.san)}, calcula los jaques contra el rey de ${after[c].king}.`,
      `Before choosing ${m.san}, calculate checks against the king on ${after[c].king}.`,
    );
  if (f.stalemate)
    return t(
      "Sin jaque ni movimientos legales, el resultado es tablas.",
      "With no check and no legal move, the game is drawn.",
    );
  if (f.pinnedBy.length)
    return t(
      `Cuenta qué piezas pueden moverse sin descubrir al rey de ${after[c].king}.`,
      `Count the pieces that can move without exposing the king on ${after[c].king}.`,
    );
  if (f.check)
    return t(
      `¿Quién puede neutralizar el jaque de ${f.checkers.join(", ")}?`,
      `Who can neutralize the check from ${f.checkers.join(", ")}?`,
    );
  if (m.captured || f.recaptures.length)
    return t(
      `Después de un cambio en ${m.to}, busca un jaque intermedio antes de recapturar.`,
      `After a trade on ${m.to}, check for an in-between check before recapturing.`,
    );
  if (f.attacked.length)
    return t(
      `¿Qué respuesta en defensa de ${f.attacked[0]} crea también una amenaza?`,
      `Which defense of ${f.attacked[0]} could also create a threat?`,
    );
  if (f.abandoned.length)
    return t(
      `Al dejar ${m.from}, ¿quién sigue cubriendo ${f.abandoned[0]}?`,
      `After leaving ${m.from}, who still covers ${f.abandoned[0]}?`,
    );
  return t(
    `Vuelve a la posición anterior. ¿Cómo influye ${es(m.san)} en ${anchor}?`,
    `Return to the previous position. How does ${m.san} affect ${anchor}?`,
  );
}
function printable(
  a: Analysis,
  lang: Lang,
  ideas: Idea[],
  entry: ReturnType<typeof editorial>,
  elo: number,
): LessonText {
  const t = (s: string, e: string) => (lang === "es" ? s : e);
  const san = (s: string) => (lang === "es" ? es(s) : s);
  const { m, f, after, enemy } = a;
  const first = ideas[0];
  const brief = entry?.[lang] ?? first[lang];
  const next = entry ? first : ideas[1];
  const watch = f.recaptures[0];
  let strategy =
    next?.[lang] ??
    t(
      `Desde ${m.to} la pieza cubre ${f.now.join(", ")}. Compara con su alcance desde ${m.from}.`,
      `From ${m.to} the piece covers ${f.now.join(", ")}. Compare its reach from ${m.from}.`,
    );
  if (f.mate || f.stalemate)
    strategy = t(
      `Vuelve al turno anterior. Desde ${m.from} a ${m.to} cambia el acceso al rey en ${after[enemy].king}. Comprueba si hay casillas libres y seguras.`,
      `Go back one turn. Moving from ${m.from} to ${m.to} changes access to the king on ${after[enemy].king}. Check for free, safe squares.`,
    );
  if (!next && !f.now.length)
    strategy = t(
      `Tras ${es(m.san)} la pieza no cubre casillas desde ${m.to}. Comprueba si puede quedar bloqueada.`,
      `After ${m.san} the piece controls no squares from ${m.to}. Check if it may become blocked.`,
    );
  const reply =
    f.matingReplies[0] ??
    watch ??
    after.legal.find((s) => s.includes("+")) ??
    after.captures[0] ??
    after.legal[0];
  const line = f.line.length ? f.line : entry?.example?.length ? entry.example : reply ? [reply] : [];
  const moves = line
    .slice(0, elo < 1000 ? 2 : elo < 1600 ? 4 : 6)
    .map(san)
    .join(" ");
  const detail = ideas[entry ? 1 : 2];
  const nuance =
    !f.mate && !f.stalemate && detail && detail.id !== "activity" && elo >= 1400 ? detail[lang] + " " : "";
  let deep = t(
    `Prueba desde la posición tras ${san(m.san)} la continuación legal ${moves}.`,
    `From the position after ${m.san}, try the legal continuation ${moves}.`,
  );
  if (f.mate)
    deep = t(
      `Tras ${es(m.san)}, el rey de ${after[enemy].king} está en jaque y su bando tiene cero respuestas legales.`,
      `After ${m.san}, the king on ${after[enemy].king} is in check and its side has no legal reply.`,
    );
  else if (f.stalemate)
    deep = t(
      `El rey de ${after[enemy].king} está fuera de jaque y no hay respuesta legal tras ${es(m.san)}.`,
      `The king on ${after[enemy].king} is not in check and there is no legal reply to ${m.san}.`,
    );
  else if (f.forced && f.matingReplies.length)
    deep = t(
      `Tras ${es(m.san)}, ${es(f.matingReplies[0])} da mate. Para buscar una defensa hay que retroceder hasta un turno en el que aún hubiera varias opciones.`,
      `After ${m.san}, ${f.matingReplies[0]} delivers mate. Look for a defense at an earlier turn when there was still a choice.`,
    );
  else if (f.matingReplies.length)
    deep = t(
      `La réplica ${es(f.matingReplies[0])} da mate. Antes de ${es(m.san)}, comprueba si alguna otra jugada evitaría ese remate.`,
      `${f.matingReplies[0]} delivers mate. Before ${m.san}, check whether another move could prevent that finish.`,
    );
  else if (f.matingAlternatives.length)
    deep = t(
      `En el tablero anterior a ${es(m.san)}, prueba ${es(f.matingAlternatives[0])}. Esa alternativa da mate en una.`,
      `On the board before ${m.san}, try ${f.matingAlternatives[0]}. That alternative mates in one.`,
    );
  else if (after.legal.length === 1)
    deep = t(
      `La única respuesta legal a ${es(m.san)} es ${es(after.legal[0])}.`,
      `The only legal reply to ${m.san} is ${after.legal[0]}.`,
    );
  else if (!f.line.length && !entry?.example)
    deep = t(
      `Tras ${es(m.san)}, una de las ${after.legal.length} respuestas legales es ${san(reply)}. Comprueba su efecto en ${m.to} antes de valorarla.`,
      `After ${m.san}, one of the ${after.legal.length} legal replies is ${reply}. Check its effect on ${m.to} before judging it.`,
    );
  const forced = f.forced ? t("Es la única jugada legal. ", "This is the only legal move. ") : "";
  const plan =
    elo >= 1400 && a.path[0] && !f.matingReplies.length && !f.matingAlternatives.length
      ? a.path[0]
      : undefined;
  if (plan?.captured && plan.to === m.to)
    deep += t(
      ` La pieza de ${plan.from} captura en ${m.to}.`,
      ` The piece from ${plan.from} takes on ${m.to}.`,
    );
  if (f.drawnMaterial || f.drawnClock) {
    const draw = f.drawnMaterial
      ? t(
          `Tras ${es(m.san)} no queda material para dar mate.`,
          `After ${m.san} there is insufficient material to mate.`,
        )
      : t(
          `Con ${es(m.san)} se llega al límite de cincuenta jugadas sin avance de peón ni captura.`,
          `With ${m.san} the fifty-move threshold without a pawn move or capture is reached.`,
        );
    return {
      brief: draw,
      strategy: f.forced
        ? t(
            `${es(m.san)} era la única jugada legal. Revisa una decisión anterior a esta posición.`,
            `${m.san} was the only legal move. Review an earlier decision.`,
          )
        : t(
            `Revisa la posición antes de mover de ${m.from} a ${m.to}. ¿Qué otra decisión podría cambiar el resultado?`,
            `Return to the position before moving from ${m.from} to ${m.to}. Could a different decision change the result?`,
          ),
      deep: t(
        `Los reyes quedan en ${f.result.king} y ${f.result.enemyKing}. Comprueba qué material sigue en juego.`,
        `The kings stand on ${f.result.king} and ${f.result.enemyKing}. Check the material still on the board.`,
      ),
      remember: t(
        "Ten en cuenta las reglas de tablas antes de simplificar.",
        "Check the drawing rules before simplifying.",
      ),
    };
  }
  return { brief, strategy, deep: forced + nuance + deep, remember: reminder(a, lang, first) };
}
export function explainMove(input: Inquiry): Explanation {
  const a = analyze(input),
    f = a.f;
  const note = f.drawnMaterial || f.drawnClock ? undefined : editorial(a.m);
  const tactics = tactical(a);
  const ideas = f.mate || f.stalemate ? [tactics[0]] : [...tactics, ...strategic(a)];
  const elo = input.elo ?? 1200;
  const concepts = [...new Set(ideas.map((i) => i.id))];
  if (f.forced) concepts.push("forced");
  if (f.check) concepts.push("initiative");
  if (f.result.developed.length > a.after[a.enemy].developed.length) concepts.push("development-lead");
  if (f.piece === "n" && f.now.length >= 6) concepts.push("knight-placement");
  if (f.result.advantage < 0 && f.result.developed.length > a.after[a.enemy].developed.length)
    concepts.push("compensation-question");
  const { pawns: w } = a.after.w.shape,
    { pawns: b } = a.after.b.shape;
  if (w.includes("d4") && w.includes("e5") && b.includes("d5") && b.includes("e6"))
    concepts.push("french-chain");
  if (w.includes("d4") && b.includes("d5") && b.includes("c6") && w.includes("e4"))
    concepts.push("caro-center");
  if (w.includes("e4") && b.includes("c5")) concepts.push("sicilian-tension");
  if (
    w.includes("c4") &&
    w.includes("d5") &&
    w.includes("e4") &&
    b.includes("d6") &&
    b.includes("e5") &&
    b.includes("g6")
  )
    concepts.push("kings-indian-center");
  if (
    w.includes("d4") &&
    w.includes("e3") &&
    b.includes("c6") &&
    b.includes("d5") &&
    !w.some((s) => s[0] === "c") &&
    !b.some((s) => s[0] === "e")
  )
    concepts.push("carlsbad");
  if (f.gained.some((s) => centerSquares.has(s) && a.after[a.c].rays[s].length >= 2))
    concepts.push("strong-square");
  const highlight = [...new Set([a.m.to, ...ideas[0].marks, ...f.attacked, ...f.gained])].slice(0, 3);
  return {
    version: reasoningVersion,
    es: printable(a, "es", ideas, note, elo),
    en: printable(a, "en", ideas, note, elo),
    concepts,
    source: note?.source ?? reasoningVersion,
    editorial: !!note,
    highlight,
    facts: f,
  };
}
export { validateExplanation } from "./validate";
