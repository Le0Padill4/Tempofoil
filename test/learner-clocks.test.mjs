import { expect, test } from "vitest";
import { target } from "../server/archives.mjs";

test("the public proxy accepts both clock flags and still requires completed games", () => {
  const path = "/api/public/lichess/api/games/user/learner";
  const query = new URLSearchParams({
    max: "100",
    finished: "true",
    ongoing: "false",
    pgnInJson: "true",
    moves: "true",
    clocks: "true",
    evals: "false",
    perfType: "ultraBullet,bullet,blitz,rapid,classical,correspondence",
  });
  for (const allowed of ["true", "false"]) {
    query.set("clocks", allowed);
    expect(new URL(target(path, query).url).searchParams.get("clocks")).toBe(allowed);
  }
  query.set("clocks", "1");
  expect(() => target(path, query)).toThrow("invalid");
  query.set("clocks", "true");
  query.set("ongoing", "true");
  expect(() => target(path, query)).toThrow("invalid");
});
