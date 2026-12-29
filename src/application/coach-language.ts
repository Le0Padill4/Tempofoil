import type { PieceSymbol } from "chess.js";
import type { Lang } from "../domain/courses";
import { notation } from "../domain/notation";
import { mateClosure } from "../domain/retry-teacher";
import { formatLesson } from "../domain/understanding";
import { editorial } from "../domain/understanding/editorial";
import type { BranchEvidence } from "../domain/review/review-evidence";
import { pieces } from "../domain/understanding/tactics";

export const learningLevels = {
  beginner: { max: 800, span: 2 },
  developing: { max: 1200, span: 3 },
  intermediate: { max: 1600, span: 4 },
  advanced: { max: 2000, span: 5 },
  expert: { max: Infinity, span: 6 },
} as const;
export type CoachLevel = keyof typeof learningLevels;
export function levelFor(elo = 1200): CoachLevel {
  return (
    (Object.keys(learningLevels) as CoachLevel[]).find((k) => elo < learningLevels[k].max) ?? "intermediate"
  );
}

export function coachLanguage(lang: Lang, notationLang: Lang, level: CoachLevel) {
  const t = (es: string, en: string) => (lang === "es" ? es : en);
  const piece = (p: PieceSymbol) => pieces[p][lang === "es" ? 0 : 1];
  const san = (s: string) => notation(s, notationLang);
  const detail = (x: { es: string; en: string }) => formatLesson(x[lang], lang, notationLang);
  const line = (b: BranchEvidence) => b.branch.moves.slice(0, learningLevels[level].span).map(san).join(" ");
  const compact = level === "beginner" || level === "developing";
  const advanced = level === "advanced" || level === "expert";

  function pressure(target: BranchEvidence["attackedBy"][number]) {
    const a = piece(target.attacker),
      p = piece(target.type);
    return t(
      `Desde ${target.from}, ${a} ataca ${p.replace(/^el /, "al ").replace(/^la /, "a la ")} de ${target.to}.`,
      `From ${target.from}, ${a} attacks ${p} on ${target.to}.`,
    );
  }

  function core(b: BranchEvidence) {
    const {
      facts: f,
      tactics,
      strategy,
      branch,
      opposing,
      nearest,
      counter,
      promotion,
      sacrifice,
      perpetual,
    } = b;
    const first = branch.steps[0];
    const note = editorial(first);
    if (branch.moves.length === 1 && branch.end && branch.end !== "mate" && branch.end !== "stalemate") {
      if (branch.end === "repetition")
        return t(
          `Con ${san(f.san)} se repite por tercera vez esta posición.`,
          `${san(f.san)} reaches this position for the third time.`,
        );
      if (branch.end === "fifty")
        return t(
          `Tras ${san(f.san)} ya se pueden reclamar tablas por la regla de las 50 jugadas.`,
          `After ${san(f.san)} a draw can be claimed under the fifty-move rule.`,
        );
      return t(
        `Tras ${san(f.san)} ya no queda material para dar mate.`,
        `After ${san(f.san)} there is insufficient material to deliver mate.`,
      );
    }
    if (f.mate) {
      const explanation = note ?? tactics[0];
      return [detail(explanation), mateClosure(first, lang)].join(" ");
    }
    if (f.stalemate || f.matingReplies.length || f.matingAlternatives.length) return detail(tactics[0]);
    if (sacrifice)
      return t(
        `En esta línea, ${san(branch.moves[1])} acepta la entrega en ${f.to} y permite el mate ${san(branch.moves.at(-1) ?? "")}.`,
        `In this line, ${san(branch.moves[1])} accepts the sacrifice on ${f.to} and allows ${san(branch.moves.at(-1) ?? "")}, checkmate.`,
      );
    if (perpetual)
      return t(
        `En esta variante, ${perpetual === "w" ? "las blancas" : "las negras"} dan jaque en cada turno hasta la tercera repetición. Comprueba si el rey puede elegir otra ruta.`,
        `In this line, ${perpetual === "w" ? "White" : "Black"} gives check every turn until threefold repetition. Check whether the king has a different route.`,
      );
    if (counter)
      return t(
        `La pieza de ${f.from} estaba atacada. Con ${san(f.san)} responde con jaque al rey de ${b.opposingKing}.`,
        `The piece on ${f.from} was attacked. With ${san(f.san)} it answers by checking the king on ${b.opposingKing}.`,
      );
    if (note) return detail(note);
    if (b.absolute && !f.check)
      return t(
        `Desde ${f.to} hay una clavada. La pieza de ${b.absolute.near} no puede salir de la línea porque expondría al rey de ${b.absolute.far}.`,
        `There is a pin from ${f.to}. The piece on ${b.absolute.near} cannot move off the line because it would expose the king on ${b.absolute.far}.`,
      );
    if (tactics.length) {
      const idea =
        tactics.find((i) =>
          [
            "double-check",
            "fork",
            "double-attack",
            "overload",
            "deflection",
            "remove-defender",
            "zwischenzug",
            "decoy",
            "interference",
          ].includes(i.id),
        ) ?? tactics[0];
      if (compact && idea.id === "fork")
        return t(
          `Desde ${f.to}, el caballo ataca dos objetivos a la vez, ${idea.marks[1]} y ${idea.marks[2]}. ¿Puede el rival defender ambos?`,
          `From ${f.to}, the knight attacks two targets at once, ${idea.marks[1]} and ${idea.marks[2]}. Can the opponent defend both?`,
        );
      return detail(idea);
    }
    if (promotion)
      return t(
        `Tras ${san(f.san)} el peón de ${promotion.move.from} puede coronar con ${san(promotion.move.san)}. Calcula si puedes detener la nueva pieza.`,
        `After ${san(f.san)} the pawn on ${promotion.move.from} can promote with ${san(promotion.move.san)}. Calculate whether you can stop the new piece.`,
      );
    if (opposing)
      return t(
        `Los reyes de ${f.to} y ${opposing.king} se miran a través de ${opposing.middle}. Es oposición directa. Comprueba si el rival puede ganar un tiempo con un peón.`,
        `The kings on ${f.to} and ${opposing.king} face each other across ${opposing.middle}. This is direct opposition. Check whether the opponent has a spare pawn move.`,
      );
    if (nearest)
      return t(
        `Desde ${f.to} el rey queda más cerca del peón de ${nearest}. Cuenta cuántos pasos le faltan para ayudarlo o detenerlo.`,
        `From ${f.to} the king is closer to the pawn on ${nearest}. Count how many steps it needs to support or stop that pawn.`,
      );
    return detail(strategy[0]);
  }

  function takeaway(b: BranchEvidence) {
    const { facts: f, opposingKing, defense, absolute, relative, trapped } = b;
    if (f.mate || b.mateScore)
      return t(
        `Antes de responder a una amenaza, busca jaques y cuenta las salidas del rey de ${opposingKing}.`,
        `Before responding to a threat, look for checks and count the escapes of the king on ${opposingKing}.`,
      );
    if (f.stalemate)
      return t(
        `Si el rey de ${opposingKing} no está en jaque, asegúrate de que le quede alguna jugada a su bando si buscas ganar.`,
        `If the king on ${opposingKing} is not in check, leave its side a legal move when playing for a win.`,
      );
    if (absolute || relative) {
      const ray = absolute ?? relative;
      return t(
        `Mira detrás de la pieza de ${ray?.near}. ¿Qué queda expuesto en ${ray?.far} si se aparta?`,
        `Look behind the piece on ${ray?.near}. What becomes exposed on ${ray?.far} if it moves away?`,
      );
    }
    if (trapped)
      return t(
        `Revisa si otra pieza puede liberar a la de ${trapped} antes de darla por perdida.`,
        `Check whether another piece can free the one on ${trapped} before assuming it is lost.`,
      );
    if (defense)
      return t(
        `Cuenta quién defiende ${defense} antes y después de mover desde ${f.from}.`,
        `Count defenders of ${defense} before and after moving from ${f.from}.`,
      );
    if (f.check || f.inCheck)
      return t(
        `Al calcular ${san(f.san)}, comprueba las capturas, bloqueos y salidas del rey.`,
        `When calculating ${san(f.san)}, check captures, blocks and king escapes.`,
      );
    if (f.recaptures.length || f.captured)
      return t(
        `Cuenta también la última recaptura en ${f.to} y busca un jaque intermedio.`,
        `Count the final recapture on ${f.to} and look for an in-between check.`,
      );
    if (f.attacked.length)
      return t(
        `Tras ${san(f.san)}, ¿qué respuesta defiende ${f.attacked[0]} y crea otra amenaza?`,
        `After ${san(f.san)}, which response defends ${f.attacked[0]} and creates a counterthreat?`,
      );
    if (f.gained.length)
      return t(
        `Compara el control de ${f.gained[0]} antes y después de ${san(f.san)}.`,
        `Compare control of ${f.gained[0]} before and after ${san(f.san)}.`,
      );
    return t(
      `Al dejar ${f.from}, comprueba qué líneas se abren y quién puede ocupar ${f.to}.`,
      `When leaving ${f.from}, check which lines open and who can occupy ${f.to}.`,
    );
  }

  function materialChange(b: BranchEvidence) {
    const { delta, moves, end } = b.branch;
    if (end || moves.length < 2 || !delta) return "";
    return t(
      `Al llegar a ${san(moves[moves.length - 1])}, ${b.facts.color === "w" ? "las blancas" : "las negras"} llevan un cambio material de ${delta > 0 ? "+" : ""}${delta} respecto al inicio de la variante. El balance aún puede cambiar.`,
      `By ${san(moves[moves.length - 1])}, ${b.facts.color === "w" ? "White" : "Black"} has a material change of ${delta > 0 ? "+" : ""}${delta} from the start of this line. The balance can still change.`,
    );
  }

  function continuation(b: BranchEvidence) {
    const reply = b.branch.steps[1];
    if (!reply) return "";
    const option = reply.isEnPassant()
      ? t(" Es una captura al paso.", " This is an en passant capture.")
      : reply.captured
        ? t(
            ` Captura ${piece(reply.captured)} en ${reply.to}.`,
            ` It takes ${piece(reply.captured)} on ${reply.to}.`,
          )
        : "";
    const tail = b.branch.moves.slice(2, learningLevels[level].span).map(san).join(" ");
    return (
      t(
        `Tras ${san(b.facts.san)}, Stockfish propone ${san(reply.san)}.`,
        `After ${san(b.facts.san)}, Stockfish suggests ${san(reply.san)}.`,
      ) +
      option +
      (tail ? t(` Puede seguir ${tail}.`, ` One continuation is ${tail}.`) : "")
    );
  }
  return {
    t,
    piece,
    detail,
    pressure,
    core,
    takeaway,
    line,
    san,
    compact,
    advanced,
    materialChange,
    continuation,
  };
}
