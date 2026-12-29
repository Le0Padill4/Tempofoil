import { Chess } from "chess.js";
import { z } from "zod";
import { responses } from "../src/application/integrations/learning-engine/validation.ts";
import { AccountError } from "./http-error.mjs";

export function reject(status = 409, code = "conflict") {
  throw new AccountError(status, code);
}
export const id = z.string().regex(/^[a-zA-Z0-9_:./-]{1,150}$/);
const time = z.int().positive().max(8640000000000000);
const title = z.string().trim().min(1).max(130);
const offer = z
  .strictObject({
    id,
    version: id,
    category: z.enum([
      "puzzle",
      "opening",
      "tactics",
      "calculation",
      "recognition",
      "continuation",
      "recall",
    ]),
    scope: z.enum(["daily", "opening", "exercise", "friend"]),
    title: z.strictObject({ es: title, en: title }),
    difficulty: z.int().min(1).max(5),
    startsAt: time,
    expiresAt: time,
    seconds: z.int().min(5).max(86400).optional(),
  })
  .refine((x) => x.startsAt < x.expiresAt);
const catalog = z
  .array(offer)
  .max(128)
  .refine((a) => new Set(a.map((x) => x.id)).size === a.length);
const review = z.strictObject({ summary: z.string().trim().min(1).max(2400) });
const rankings = z.array(
  z.strictObject({ member: z.int().positive(), score: z.number(), rank: z.int().positive() }),
);
const answer = z.union([z.array(z.string().min(2).max(12)).min(1).max(128), z.string().min(1).max(1200)]);
const event = z.strictObject({ event: z.uuid() });
const actions = {
  list: z.strictObject({}),
  register: z.strictObject({ id, version: id }),
  create: z.strictObject({ id, version: id, friend: z.int().positive() }),
  rematch: event,
  start: event,
  submit: event.extend({ answer }),
  privacy: z.strictObject({ audience: z.enum(["private", "friends", "public"]) }),
  ranking: z.strictObject({
    board: z.enum(["weekly", "challenges", "independent", "openings", "friends"]),
    event: z.uuid().optional(),
  }),
  review: event.extend({ lang: z.enum(["es", "en"]) }),
};
export function parse(op, body) {
  if (!Object.hasOwn(actions, op)) reject(404, "unavailable");
  const result = actions[op].safeParse(body);
  if (!result.success) reject(400, "invalid");
  return result.data;
}
export function compatible(p) {
  return (
    p?.version === 1 &&
    id.safeParse(p.policy).success &&
    ["listChallenges", "generateChallenge", "validateChallengeAnswer", "calculateChallengeScore"].every(
      (k) => typeof p[k] === "function",
    )
  );
}
function call(p, method, input, schema) {
  try {
    const response = p[method](structuredClone(input));
    // Transactions cannot remain open over an asynchronous callback.
    if (typeof response?.then === "function") {
      void Promise.resolve(response).catch(() => {});
      reject(503, "unavailable");
    }
    return schema.parse(response);
  } catch {
    reject(503, "unavailable");
  }
}
export function available(p, now) {
  return call(p, "listChallenges", { now, policy: p.policy }, catalog).filter((x) => x.expiresAt > now);
}
export function assign(p, offering, event) {
  const result = call(
    p,
    "generateChallenge",
    { offering, event, policy: p.policy },
    responses.generateChallenge,
  );
  if (
    result.policy !== p.policy ||
    result.version !== offering.version ||
    result.expiresAt !== offering.expiresAt ||
    result.exercise.demonstration ||
    (result.exercise.choices && new Set(result.exercise.choices).size !== result.exercise.choices.length) ||
    !["single", "sequence", "recall", "choice", "identify", "candidate", "calculate"].includes(
      result.exercise.kind,
    )
  )
    reject(503, "unavailable");
  return result;
}
export function adjudicate(p, definition, answer, elapsedMs) {
  const { exercise, id, version, policy } = definition;
  if (exercise.choices) {
    if (typeof answer !== "string" || !exercise.choices.includes(answer)) reject(400, "invalid");
  } else {
    if (!Array.isArray(answer) || (exercise.kind === "single" && answer.length !== 1)) reject(400, "invalid");
    try {
      const board = new Chess(exercise.fen);
      for (const san of answer) {
        if (san.startsWith("-") || board.isGameOver() || board.move(san, { strict: true }).san !== san)
          reject(400, "invalid");
      }
    } catch {
      reject(400, "invalid");
    }
  }
  const validation = call(
    p,
    "validateChallengeAnswer",
    { definition, answer },
    responses.validateChallengeAnswer,
  );
  if (validation.id !== id || validation.version !== version) reject(503, "unavailable");
  const result = call(
    p,
    "calculateChallengeScore",
    { definition, answer, validation, elapsedMs },
    responses.calculateChallengeScore,
  );
  if (result.id !== id || result.version !== version || result.policy !== policy) reject(503, "unavailable");
  return { valid: validation.valid, score: result.score };
}
export function reviewAfter(p, context) {
  return typeof p.reviewChallenge === "function" ? call(p, "reviewChallenge", context, review) : null;
}
export function rank(p, context, names) {
  const scores = call(p, "rankChallenges", context, rankings);
  if (
    scores.length !== names.size ||
    new Set(scores.map((x) => x.member)).size !== names.size ||
    scores.some((x) => !names.has(x.member) || x.rank > names.size)
  )
    reject(503, "unavailable");
  return scores
    .sort((a, b) => a.rank - b.rank)
    .slice(0, 100)
    .map(({ member, score, rank }) => ({ username: names.get(member), score, rank }));
}
