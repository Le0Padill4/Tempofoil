import { exportBranches, makeLine, type PersonalLine } from "../domain/repertoire";
import {
  type PublicAnnotation,
  type SharedStudy,
  type SharedLine,
  sharedStudy,
  shareBytes,
} from "../domain/share";

export function publicBranch(line: PersonalLine): SharedLine {
  return { color: line.color, moves: line.moves.slice(), annotations: [] };
}
export function editPublicAnnotation(line: SharedLine, mark: PublicAnnotation): SharedLine {
  const annotations = line.annotations.filter((m) => m.ply !== mark.ply);
  if (mark.arrows.length || mark.comment.trim()) annotations.push(mark);
  return { ...line, annotations: annotations.sort((a, b) => a.ply - b.ply) };
}
export function prepareShare(title: string, lines: SharedLine[]) {
  const data = sharedStudy.parse({ title, lines, format: 1 });
  if (new TextEncoder().encode(JSON.stringify(data)).length > shareBytes - 512) throw Error("tooLarge");
  return data;
}
export function sharedCopies(data: SharedStudy): PersonalLine[] {
  return data.lines.map((line, i) => ({
    ...makeLine(
      data.lines.length === 1 ? data.title : data.title + " · " + (i + 1),
      line.color,
      line.moves.slice(),
    ),
    marks: line.annotations.map(({ ply, comment, arrows }) => ({
      ply,
      note: comment,
      arrows: arrows.slice(),
    })),
  }));
}
export function sharedPgn(data: SharedStudy, version = 1) {
  return exportBranches(sharedCopies(data).map((line) => ({ ...line, version })));
}
