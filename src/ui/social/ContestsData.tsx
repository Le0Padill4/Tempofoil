import { z } from "zod";
import { responses } from "../../application/integrations/learning-engine/validation";
const audience = z.enum(["private", "friends", "public"]);
const offer = z.object({
  id: z.string(),
  version: z.string(),
  scope: z.enum(["daily", "opening", "exercise", "friend"]),
  difficulty: z.int(),
  title: z.object({ es: z.string(), en: z.string() }),
  startsAt: z.int(),
  expiresAt: z.int(),
  seconds: z.int().optional(),
});
const match = z.object({
  event: z.uuid(),
  offering: offer,
  until: z.int(),
  started: z.int().nullable(),
  supported: z.boolean(),
  result: z.object({ score: z.number(), valid: z.boolean(), submitted: z.int() }).nullable(),
  rival: z.string().optional(),
  incoming: z.boolean(),
  comparison: z.array(z.object({ username: z.string(), score: z.number() })),
  review: z.boolean(),
  rematch: z.boolean(),
});
export const list = z.discriminatedUnion("available", [
  z.object({ available: z.literal(false), audience }),
  z.object({
    available: z.literal(true),
    audience,
    ranking: z.boolean(),
    events: z.array(match),
    offerings: z.array(offer),
    friends: z.array(z.object({ id: z.int(), username: z.string() })),
    now: z.int(),
  }),
]);
export const game = z.object({ exercise: responses.generatePersonalExercise, now: z.int(), until: z.int() });
export const ranking = z.object({
  start: z.int(),
  end: z.int(),
  rows: z.array(z.object({ rank: z.int(), username: z.string(), score: z.number() })),
});
export const review = z.object({ review: z.object({ summary: z.string() }).nullable() });
export type ContestGame = z.infer<typeof game>;
export type Match = z.infer<typeof match>;
export type Offering = z.infer<typeof offer>;
