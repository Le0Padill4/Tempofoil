import { type CourseFamily, whitePlans, moveDifference } from "./whiteCurriculum";
import { londonChapter, londonEffect, notation, numbered } from "./whiteCourse";
import { blackReason } from "../domain/blackReason";
import { blackPlans } from "./blackCurriculum";
import { whiteReason } from "../domain/whiteReason";
import type { AtlasLine } from "../domain/eco";
import type { Color, Lang } from "../domain/courses";

export function explainWhite(line: AtlasLine, ply: number, lang: Lang, elo: number, after = false) {
  const chapter = londonChapter(line.id);
  if (chapter) {
    const visual = ply % 2 === 0 && after ? londonEffect(line.moves[ply], lang) : undefined;
    if (visual) return visual;
    return { why: chapter.notes[ply][lang], marks: [] as string[], arrows: undefined };
  }
  const info = whiteReason(line, ply, lang, elo);
  if (lang === "es" && line.warnings[ply])
    info.why = info.why.replace(/\b[KQRBN][a-h1-8]?x?[a-h][1-8]\b/g, (s) => notation(s, lang));
  // After the first pawn push, use the cleared bishop diagonal to explain
  // the plan. Prefer the actual development square when the line has one.
  if (after && ply === 0 && !line.warnings[ply] && (line.moves[0] === "e4" || line.moves[0] === "d4")) {
    const square = line.moves[0] === "e4" ? "f1" : "c1";
    const destination = line.uci
      .find(
        (uci, i) =>
          i % 2 === 0 && uci.startsWith(square) && line.moves[i].startsWith("B") && !line.warnings[i],
      )
      ?.slice(2, 4);
    const path = square === "f1" ? ["e2", "d3", "c4", "b5", "a6"] : ["d2", "e3", "f4", "g5", "h6"];
    if (destination && path.includes(destination)) {
      const target = square === "f1" ? "d5" : "e5";
      return {
        arrows: [square + destination],
        marks: [target],
        why:
          lang === "es"
            ? `El peón controla ${target}. Mira la diagonal que acaba de abrirse. En esta línea el alfil de ${square} saldrá a ${destination}.`
            : `The pawn controls ${target}. Look at the diagonal that just opened. In this line your bishop comes out from ${square} to ${destination}.`,
      };
    }
  }
  return info;
}

// Explain a variation by the move that changed the game. Its parent plan
// may depend on pieces or pawns that never reach those squares here.
export function introduction(
  group: CourseFamily,
  line: AtlasLine,
  lang: Lang,
  elo: number,
  color: Color = "w",
) {
  const chapter = color === "w" ? londonChapter(line.id) : undefined;
  const main = group.main;
  const delta = main.id === line.id ? undefined : moveDifference(line, main, lang);
  if (chapter) return { plan: chapter.plan[lang], delta };
  const model = color === "b" ? blackPlans[group.key] : whitePlans[line.family];
  if (model[0] === line.id || line.id === main.id) return { plan: model[lang === "es" ? 1 : 2], delta };
  const diff = line.moves.findIndex((move, i) => main.moves[i] !== move);
  // A shorter introduction is a prefix, not a changed move.
  const anchor = diff >= 0 ? diff : line.moves.length - 1;
  if (color === "b") {
    // When White branches, first make the threat legible, then teach our reply.
    const idea = blackReason(line, anchor, lang, elo).why;
    const reply = line.moves[anchor + 1];
    if (anchor % 2 !== 0 || !reply) return { plan: idea, delta };
    const answer = numbered(reply, anchor + 1, lang);
    const response = blackReason(line, anchor + 1, lang, elo).why;
    return { plan: idea + " " + answer + " · " + response, delta };
  }
  return { plan: explainWhite(line, anchor, lang, elo).why, delta };
}

export function courseStep(
  group: CourseFamily,
  line: AtlasLine,
  ply: number,
  lang: Lang,
  elo: number,
  color: Color = "w",
) {
  const chapter = color === "w" ? londonChapter(line.id) : undefined;
  const explain = color === "w" ? explainWhite : blackReason;
  return {
    context: ply
      ? explain(line, ply - 1, lang, elo, true).why
      : introduction(group, line, lang, elo, color).plan,
    before: line.warnings[ply] ? undefined : explain(line, ply, lang, elo).why,
    after: line.warnings[ply] ? undefined : explain(line, ply, lang, elo, true),
    finalReply:
      !line.warnings[ply] && line.moves.length === ply + 2
        ? {
            ...explain(line, ply + 1, lang, elo, true),
            fen: line.fen,
            uci: line.uci[ply + 1],
            san: line.moves[ply + 1],
          }
        : undefined,
    title:
      chapter?.title[lang] ??
      (group.main.id === line.id ? group[lang] : lang === "es" ? line.nameEs : line.name),
  };
}
export const whiteStep = courseStep;
export type CourseStep = ReturnType<typeof courseStep>;
