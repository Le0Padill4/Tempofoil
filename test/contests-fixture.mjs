// Fixed contract replies for HTTP and browser tests only. Nothing here ships in the app.
import { DEFAULT_POSITION } from "chess.js";
export function fixture(now = Date.now()) {
  const offerings = [
    ["daily", "puzzle", "Reto de prueba", "Practice fixture"],
    ["opening", "continuation", "Italiana de prueba", "Italian fixture"],
    ["exercise", "recognition", "Reconocimiento de prueba", "Identify fixture"],
    ["friend", "recall", "Siciliana de prueba", "Sicilian fixture"],
    ["daily", "calculation", "Cálculo de prueba", "Calculation fixture"],
    ["opening", "opening", "Caro-Kann de prueba", "Caro-Kann fixture"],
    ["daily", "tactics", "Táctica de prueba", "Tactics fixture"],
  ].map(([scope, category, es, en], i) => ({
    scope,
    category,
    title: { es, en },
    difficulty: (i % 5) + 1,
    id: category,
    version: "test-1",
    startsAt: now - 1000,
    expiresAt: now + 600000,
    ...(i === 3 ? { seconds: 60 } : {}),
  }));
  return {
    version: 1,
    policy: "contract-1",
    listChallenges: () => offerings,
    generateChallenge: ({ offering, event, policy }) => ({
      id: event,
      policy,
      version: offering.version,
      expiresAt: offering.expiresAt,
      exercise: {
        id: "sample",
        kind: offering.category === "recognition" ? "choice" : "single",
        fen: DEFAULT_POSITION,
        objective: "Prueba · Fixture",
        ...(offering.category === "recognition" ? { choices: ["A", "B"] } : {}),
      },
    }),
    validateChallengeAnswer: ({ definition: { id, version }, answer }) => ({
      id,
      version,
      valid: answer === "A" || answer[0] === "e4",
    }),
    calculateChallengeScore: ({ definition: { id, version, policy } }) => ({
      id,
      version,
      policy,
      score: 28,
    }),
    rankChallenges: ({ verified }) =>
      [...new Set(verified.map((x) => x.member))].map((member) => ({ member, rank: 1, score: 28 })),
    reviewChallenge: () => ({ summary: "e4 · fixture review" }),
  };
}
