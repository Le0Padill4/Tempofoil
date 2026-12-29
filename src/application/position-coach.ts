import type { Square } from "chess.js";
import type { Lang } from "../domain/courses";
import { planFor } from "../domain/understanding";
import {
  branchEvidence,
  coachEvidence,
  type CoachEvidence,
  type BranchEvidence,
} from "../domain/review/review-evidence";
import { equivalent, expectedLoss } from "../domain/classification";
import type { DecisionInput } from "../domain/review/review-lines";
import { type CoachLevel, levelFor, coachLanguage } from "./coach-language";

export { type CoachLevel, levelFor, learningLevels } from "./coach-language";
export type { CoachEvidence };
export type CoachArrow = {
  from: Square;
  to: Square;
  kind: "best" | "played" | "threat" | "defense" | "strategy" | "alternative";
  label: string;
};
export type CoachQuestion = {
  id: string;
  question: string;
  answer: string;
  arrows: CoachArrow[];
  squares: Square[];
  /** Initial board for arrows. The replay line always starts at move.fen. */
  fen: string;
  line: string[];
};
export interface CoachInput extends DecisionInput {
  lang: Lang;
  notationLang?: Lang;
  elo?: number;
  level?: CoachLevel;
  opening?: string;
  deviation?: string;
}
export type PositionCoach = {
  level: CoachLevel;
  brief: string;
  why: string;
  deep: string;
  takeaway: string;
  questions: CoachQuestion[];
  played: string[];
  best: string[];
  alternative: string[];
  evidence?: CoachEvidence;
};

const sentence = (...phrases: (string | undefined)[]) => [...new Set(phrases.filter(Boolean))].join(" ");

/** Pure, immutable projection for a single decision. Never mount in blind retry. */
export function positionCoach(input: CoachInput): PositionCoach {
  const { lang, notationLang = lang, move, opening, deviation } = input;
  const level = input.level ?? levelFor(input.elo);
  const { t, detail, pressure, core, takeaway, san, compact, advanced, materialChange, continuation, line } =
    coachLanguage(lang, notationLang, level);
  const evidence = coachEvidence(input);
  const uncertain = t(
    "Faltan datos comparables para recomendar una jugada. Profundiza en esta posición.",
    "There is not enough comparable evidence to recommend a move. Search this position more deeply.",
  );
  if (!evidence)
    return {
      level,
      brief: uncertain,
      why: uncertain,
      deep: uncertain,
      takeaway: "",
      played: [],
      best: [],
      alternative: [],
      questions: [],
    };
  const { played, best, trial, lines } = evidence;
  const { fen } = move;
  const questions: CoachQuestion[] = [];
  const arrow = (kind: CoachArrow["kind"], from: Square, to: Square, label: string): CoachArrow => ({
    kind,
    from,
    to,
    label,
  });
  const action = (b: BranchEvidence, kind: CoachArrow["kind"]) =>
    arrow(kind, b.facts.from, b.facts.to, `${san(b.facts.san)} · ${b.facts.from} → ${b.facts.to}`);
  function ask(
    id: string,
    question: string,
    answer: string,
    scene = fen,
    arrows: CoachArrow[] = [],
    squares: Square[] = [],
    path?: BranchEvidence,
  ) {
    questions.push({
      id,
      question,
      answer,
      fen: scene,
      arrows: arrows.slice(0, 2),
      squares: [...new Set(squares)].slice(0, 4),
      line: path?.branch.moves.slice() ?? [],
    });
  }
  const suggestion = best ?? played;
  const changed = best && best.facts.san !== move.san;
  const pressureHere = played.facts.inCheck
    ? played.attackedBy[0]
    : (played.losingContact ?? played.attackedBy[0]);
  const threat = pressureHere && pressure(pressureHere);
  const tied = changed && move.solutions.includes(move.san);
  const urgent = best?.facts.mate && !played.facts.mate && changed;
  const warning = !best
    ? uncertain
    : lines.confidence === "preliminary"
      ? t(
          "Lectura preliminar. La valoración puede cambiar.",
          "Preliminary reading. The evaluation may change.",
        )
      : "";
  const candidate = changed && best ? san(best.facts.san) : "";
  const loss = !!best && (lines.loss ?? 0) >= 0.05 && move.grade !== "forced";
  const moveName = san(move.san);
  const focus = pressureHere && urgent ? threat : undefined;
  const explanation = core(played);
  const brief = sentence(
    focus,
    urgent
      ? t(
          `${moveName} deja pasar un mate inmediato con ${candidate}.`,
          `${moveName} misses an immediate mate with ${candidate}.`,
        )
      : explanation,
    move.grade === "forced" && played.facts.forced
      ? t("Era la única jugada legal.", "It was the only legal move.")
      : "",
    warning,
  );
  const strongest = best && core(best);
  const otherPlan = played.strategy.find((s) => detail(s) !== explanation);
  const why = sentence(
    changed
      ? tied
        ? t(`${candidate} también funciona.`, `${candidate} also works.`)
        : t(`Stockfish propone ${candidate}.`, `Stockfish suggests ${candidate}.`)
      : "",
    changed
      ? strongest
      : otherPlan && !played.facts.check && !played.facts.matingReplies.length
        ? detail(otherPlan)
        : explanation,
    best && !urgent ? continuation(suggestion) : "",
  );
  const reminder = takeaway(suggestion);
  const evidenceNote =
    lines.loss !== undefined
      ? t(
          `A profundidad ${lines.depth}, la diferencia estimada para ${move.color === "w" ? "blancas" : "negras"} es de ${(lines.loss * 100).toFixed(1).replace(".", ",")} puntos porcentuales de puntuación esperada.`,
          `At depth ${lines.depth}, the estimated difference for ${move.color === "w" ? "White" : "Black"} is ${(lines.loss * 100).toFixed(1)} percentage points of expected score.`,
        )
      : "";
  const other = lines.options.filter((x) => x.equivalent).map((x) => san(x.moves[0]));
  const equivalentList = other.length
    ? t(
        `Opciones comparables en este análisis incluyen ${other.join(", ")}.`,
        `Comparable options in this search include ${other.join(", ")}.`,
      )
    : "";
  const deep = sentence(
    warning,
    level === "expert" && best
      ? t(
          `Variante principal a D${lines.depth} · ${line(best)}.`,
          `Main line at D${lines.depth} · ${line(best)}.`,
        )
      : "",
    urgent ? explanation : continuation(played),
    materialChange(played),
    changed ? continuation(suggestion) : "",
    changed ? materialChange(suggestion) : "",
    equivalentList,
    evidenceNote,
  );

  if (pressureHere && threat) {
    const target = pressureHere.to;
    const defenders = pressureHere.defenders;
    const reply =
      played.facts.from === target && played.facts.to !== target
        ? t(
            `En la partida, ${moveName} apartó la pieza de ${target}.`,
            `In the game, ${moveName} moved it away from ${target}.`,
          )
        : "";
    const support = defenders.length
      ? t(`Hay apoyo desde ${defenders.join(", ")}.`, `There is support from ${defenders.join(", ")}.`)
      : t("Ninguna pieza del mismo bando cubre esa casilla.", "No friendly piece covers that square.");
    const caution = played.facts.matingReplies.length
      ? t(
          `Tras ${moveName}, hay mate con ${san(played.facts.matingReplies[0])}.`,
          `After ${moveName}, ${san(played.facts.matingReplies[0])} delivers checkmate.`,
        )
      : pressureHere.type === "k"
        ? t("El jaque exige una respuesta legal.", "The check needs a legal reply.")
        : t(
            "Antes de retroceder, comprueba tus jaques y capturas.",
            "Check your own checks and captures before retreating.",
          );
    ask(
      "threat",
      t("¿Qué amenaza mi rival?", "What is my opponent threatening?"),
      sentence(threat, pressureHere.type !== "k" ? support : "", reply, caution),
      fen,
      [arrow("threat", pressureHere.from, target, threat)],
      [target],
    );
  }
  ask(
    "played",
    loss
      ? t("¿Por qué falla mi jugada?", "Why does my move fall short?")
      : t(`¿Qué cambia con ${moveName}?`, `What changes with ${moveName}?`),
    sentence(explanation, loss ? continuation(played) : "", loss ? materialChange(played) : "", warning),
    fen,
    [action(played, "played")],
    [played.facts.from, played.facts.to],
    played,
  );
  if (best) {
    ask(
      "best",
      changed
        ? t(`¿Por qué propone ${candidate}?`, `Why suggest ${candidate}?`)
        : t(`¿Por qué funciona ${moveName}?`, `Why does ${moveName} work?`),
      sentence(strongest, continuation(best), materialChange(best), advanced ? equivalentList : "", warning),
      fen,
      [action(best, "best")],
      [best.facts.to],
      best,
    );
    const check = best.checkers.find((x) => x.guards.length && x.from === best.facts.to);
    if (check) {
      const guard = check.guards[0];
      const shield = t(
        `La pieza de ${guard} protege ${check.from}.`,
        `The piece on ${guard} guards ${check.from}.`,
      );
      const attack = t(`Jaque al rey de ${check.to}.`, `Check to the king on ${check.to}.`);
      ask(
        "defense",
        t(`¿Qué protege la pieza de ${check.from}?`, `What protects the piece on ${check.from}?`),
        best.facts.mate ? (strongest ?? shield) : sentence(shield, attack, continuation(best)),
        best.facts.after,
        [arrow("defense", guard, check.from, shield), arrow("threat", check.from, check.to, attack)],
        [guard, check.from, check.to],
        best,
      );
    } else if (best.defense) {
      const s = best.defense;
      const cover = t(
        `Al llegar a ${best.facts.to}, la pieza cubre ${s}, que está bajo presión.`,
        `Landing on ${best.facts.to}, the piece covers ${s}, a square under pressure.`,
      );
      ask(
        "defense",
        t("¿Cómo se coordinan las piezas?", "How do these pieces work together?"),
        cover,
        best.facts.after,
        [arrow("defense", best.facts.to, s, cover)],
        [s],
        best,
      );
    }
  }
  const loose = played.loose;
  if (loose) {
    const answer = sentence(
      pressure(loose),
      t(
        `Nadie de su bando protege ${loose.to}. Calcula la respuesta antes de contar una ganancia.`,
        `No friendly piece guards ${loose.to}. Calculate the reply before counting a gain.`,
      ),
    );
    ask(
      "loose",
      t("¿Qué pieza está indefensa?", "Which piece is undefended?"),
      answer,
      fen,
      [arrow("threat", loose.from, loose.to, pressure(loose))],
      [loose.to],
    );
  }
  const reply = played.branch.steps[1];
  const actual = lines.record.moves[1];
  if (reply) {
    const recorded = actual
      ? t(`En la partida se respondió ${san(actual)}.`, `The recorded reply was ${san(actual)}.`)
      : t("La partida no registra respuesta.", "There is no recorded reply.");
    ask(
      "reply",
      t("¿Qué respuesta calcula Stockfish?", "Which reply does Stockfish calculate?"),
      sentence(recorded, continuation(played), materialChange(played)),
      played.facts.after,
      [arrow("threat", reply.from, reply.to, san(reply.san))],
      [reply.to],
      played,
    );
  }
  const recapture = played.capture?.recapture;
  if (recapture && reply) {
    const answer = t(
      `Si sigue ${san(reply.san)}, es legal recapturar con ${san(recapture.san)}. Comprueba el resto del cambio antes de decidir.`,
      `After ${san(reply.san)}, ${san(recapture.san)} is a legal recapture. Check the rest of the exchange before deciding.`,
    );
    ask(
      "capture",
      t(`¿Quién puede recapturar en ${reply.to}?`, `Who can recapture on ${reply.to}?`),
      answer,
      reply.after,
      [arrow("defense", recapture.from, recapture.to, san(recapture.san))],
      [reply.to],
      played,
    );
  }
  const option = input.alternative ? undefined : lines.options.find((x) => x.moves[0] !== move.san);
  const branch = trial ?? (option && branchEvidence(option, option.score));
  if (branch) {
    const proposed = san(branch.facts.san);
    const score = trial ? lines.trialScore : option?.score;
    const describe = (value: number) => (value * 100).toLocaleString(lang, { maximumFractionDigits: 1 });
    const compare =
      trial && lines.trialDepth !== lines.depth
        ? t(
            `La alternativa se analizó a profundidad ${lines.trialDepth} y la partida a ${lines.depth}. No se puede medir la diferencia de forma fiable.`,
            `The alternative was searched to depth ${lines.trialDepth} and the game to ${lines.depth}. They cannot be compared reliably.`,
          )
        : score && lines.source
          ? sentence(
              equivalent(lines.source, score, move.color)
                ? t(
                    `${proposed} resulta comparable a ${san(move.best)} en esta búsqueda.`,
                    `${proposed} is comparable to ${san(move.best)} in this search.`,
                  )
                : t(
                    `Frente a ${san(move.best)}, la pérdida estimada de ${proposed} es de ${describe(expectedLoss(lines.source, score, move.color))} puntos porcentuales.`,
                    `Compared with ${san(move.best)}, the estimated loss for ${proposed} is ${describe(expectedLoss(lines.source, score, move.color))} percentage points.`,
                  ),
              lines.loss !== undefined
                ? t(
                    `Con ${moveName} fue de ${describe(lines.loss)}.`,
                    `With ${moveName} it was ${describe(lines.loss)}.`,
                  )
                : "",
            )
          : uncertain;
    ask(
      "counterfactual",
      t(`¿Qué pasa si juego ${proposed}?`, `What if I play ${proposed}?`),
      sentence(core(branch), continuation(branch), materialChange(branch), compare),
      fen,
      [action(branch, "alternative")],
      [branch.facts.to],
      branch,
    );
  }
  const plan =
    suggestion.strategy.find(
      (idea) => !["activity", "weak-square", "reach", "exchange", "castle-option"].includes(idea.id),
    ) ?? suggestion.strategy[0];
  if (
    plan &&
    !suggestion.facts.check &&
    !suggestion.facts.matingReplies.length &&
    !suggestion.facts.matingAlternatives.length &&
    !suggestion.mateScore &&
    !loss
  ) {
    const target = plan.marks.find((s) => suggestion.facts.now.includes(s));
    ask(
      "plan",
      t("¿Qué plan puedo seguir?", "What plan can I follow?"),
      sentence(`${san(suggestion.facts.san)}.`, detail(plan), compact ? "" : reminder),
      suggestion.facts.after,
      target ? [arrow("strategy", suggestion.facts.to, target, detail(plan))] : [],
      plan.marks,
      suggestion,
    );
  }
  if (opening && move.phase === "opening") {
    const guide = planFor(opening);
    ask(
      "opening",
      t("¿Qué apertura estoy jugando?", "Which opening am I playing?"),
      sentence(`${opening}.`, guide ? detail(guide) : explanation),
    );
  }
  if (deviation)
    ask(
      "deviation",
      t("¿Cuándo salí de la línea?", "When did I depart from the line?"),
      sentence(
        deviation,
        t(
          "Apartarse de la teoría no demuestra que haya un error.",
          "Leaving theory alone does not establish an error.",
        ),
      ),
    );
  if (loss || urgent)
    ask(
      "practice",
      t("¿Cómo puedo evitar este error?", "How can I avoid this error?"),
      sentence(
        reminder,
        t(
          `Vuelve al turno anterior a ${moveName} y calcula sin mirar la solución.`,
          `Return to the decision before ${moveName} and calculate without looking at the solution.`,
        ),
      ),
      fen,
      [],
      [suggestion.facts.from],
    );
  return {
    level,
    brief,
    why,
    deep,
    takeaway: reminder,
    questions,
    evidence,
    played: played.branch.moves.slice(),
    best: best?.branch.moves.slice() ?? [],
    alternative: trial?.branch.moves.slice() ?? [],
  };
}
