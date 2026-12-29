import type { Report } from "../domain/learning";
import type { Analysis } from "../domain/analysis";
import { issueAt, issueLabels } from "../domain/review-learning";
import { strongestLoss } from "./game-review";

export function latestReport(rows: Report[]) {
  const stamp = ({ game: g }: Report) => g.completedAt ?? (g.date || g.importedAt || 0);
  return rows.reduce<Report | undefined>((a, b) => (!a || stamp(b) > stamp(a) ? b : a), undefined);
}
export function lessonsFrom(report: Analysis, side: "w" | "b") {
  const missed = report.moves.filter(
    (m) =>
      m.color === side &&
      m.grade !== "uncertain" &&
      m.grade !== "forced" &&
      m.loss >= 5 &&
      m.solutions.length &&
      !m.solutions.includes(m.san),
  );
  const opportunities = missed.filter(
    (m) => m.classification === "miss" || report.positions[m.ply - 1]?.mate === (side === "w" ? 1 : -1),
  );
  const resource = report.moves
    .filter(
      (m) =>
        m.color === side && m.grade !== "uncertain" && m.grade !== "forced" && m.solutions.includes(m.san),
    )
    .sort((a, b) => prestige(b.classification) - prestige(a.classification))[0];
  const worst = strongestLoss(report, side);
  const issue = worst && issueAt(worst, report.positions[worst.ply - 1]);
  return { missed, opportunities, resource, worst, focus: issue && issueLabels[issue] };
}
function prestige(label?: string) {
  return ["book", "good", "excellent", "best", "tricky", "great", "brilliant"].indexOf(label ?? "");
}
