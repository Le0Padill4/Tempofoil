import { describe, expect, it } from "vitest";
import { DEFAULT_POSITION } from "chess.js";
import { newLesson } from "../src/application/academy";
import { frame, readLine, applied, type Exercise, type Feedback } from "../src/ui/learning/player-position";
const q: Exercise = { id: "one", kind: "sequence", fen: DEFAULT_POSITION, objective: "Test" };
const initial = newLesson({ id: "demo", title: "Test", version: "v1", concepts: [] }, 100);
const accepted: Feedback = { verdict: "correct", summary: "Test" };

describe("Exercise player", () => {
  it("accepts localized SAN and UCI while storing canonical SAN", () => {
    const expected = ["e4", "e5", "Nf3"];
    expect(readLine(q.fen, "e4 e5 Cf3", "es", true)).toEqual(expected);
    expect(readLine(q.fen, "e4 e7e5 g1f3", "en", true)).toEqual(expected);
    expect(readLine(q.fen, "e4 e5", "es", false)).toBeUndefined();
    expect(readLine(q.fen, "e4 e5 Cg5", "es", true)).toBeUndefined();
    expect(readLine(q.fen, "--", "en", false)).toBeUndefined();
  });
  it("rejects bad snapshots and impossible replies without mutating the session", () => {
    expect(frame("invalid", [])).toBeUndefined();
    expect(frame(q.fen, ["e4", "--"])).toBeUndefined();
    expect(frame(q.fen, ["e4", "e4"])).toBeUndefined();
    expect(applied(initial, q, { ...accepted, replies: ["e4"] }, "e4", ["e4"], 110)).toBeUndefined();
    expect(initial.attempts).toEqual([]);
  });
  it("keeps the exact decision position for all unaccepted answers", () => {
    const opened = applied(initial, q, { ...accepted, replies: ["e5"] }, "e4", ["e4"], 110);
    if (!opened) throw Error("missing opening");
    expect(opened.solved).toBe(false);
    expect(opened.completed).toEqual([]);
    expect(frame(q.fen, opened.moves)).toMatchObject({ last: "e7e5", color: "w" });
    for (const verdict of ["alternative", "retry"] as const) {
      const next = applied({ ...opened, hints: 1 }, q, { ...accepted, verdict }, "d4", ["d4"], 120);
      expect(next?.moves).toEqual(["e4", "e5"]);
      expect(next?.attempts.at(-1)).toEqual({ answer: "d4", hints: 1, at: 120 });
      expect(next?.completed).toEqual([]);
      expect(next?.mastery).toBeUndefined();
      expect(next?.dueAt).toBeUndefined();
    }
  });
  it("waits for explicit completion, takes provider metadata and ignores duplicate resolutions", () => {
    const complete = { ...accepted, complete: true, mastery: 68, dueAt: 12345 };
    const next = applied(initial, q, complete, "e4", ["e4"], 110);
    if (!next) throw Error("missing resolution");
    expect(next).toMatchObject({ completed: ["one"], solved: true, mastery: 68, dueAt: 12345 });
    expect(next.done).toBeFalsy();
    expect(applied(next, q, complete, "e5", ["e5"], 120)).toBeUndefined();
    expect(applied({ ...initial, completed: ["one"] }, q, complete, "e4", ["e4"], 120)?.completed).toEqual([
      "one",
    ]);
  });
});
