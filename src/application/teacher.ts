import type { LearningContext, LearningEngine, Feedback } from "./integrations/learning-engine";
import { explainMove } from "../domain/understanding";
import { plans } from "../domain/middlegame";
import { notation, notationText } from "../domain/notation";

function explain(ctx: LearningContext, san?: string) {
  if (!ctx.fen || !san) throw Error("Missing move");
  const line = ctx.evaluation?.lines.find((l) => l.san === san);
  return explainMove({
    fen: ctx.fen,
    san,
    history: ctx.history,
    continuation: line?.pv.slice(1),
    elo: ctx.elo,
  });
}
function reasoning(ctx: LearningContext): Feedback {
  const { move, lang, alternative } = ctx;
  const note = explain(ctx, alternative ?? move);
  const message = note[lang];
  const original =
    alternative && move ? notation(move, lang) + " · " + explain(ctx, move)[lang].brief + " " : "";
  return {
    summary: original + (alternative ? notation(alternative, lang) + " · " : "") + message.brief,
    detail: message.strategy + " " + message.deep,
    squares: note.highlight,
  };
}
export const teacherMethods = {
  explainMove: reasoning,
  compareMoves: reasoning,
  explainPosition(ctx) {
    if (!ctx.fen) throw Error("position");
    const [summary, detail] = plans(ctx.fen, ctx.lang);
    if (!summary) throw Error("terminal");
    return { summary: notationText(summary, ctx.lang), detail: detail && notationText(detail, ctx.lang) };
  },
  identifyConcepts(ctx) {
    if (!ctx.move || !ctx.fen) return { concepts: [] };
    const lesson = explain(ctx, ctx.move);
    return { concepts: [{ id: lesson.concepts[0] ?? "position", summary: lesson[ctx.lang].remember }] };
  },
} satisfies LearningEngine["methods"];
