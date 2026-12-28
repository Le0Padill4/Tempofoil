import { z } from "zod";

export const gameSchema = z.object({
  id: z.string().regex(/^[A-Za-z0-9_:-]{1,128}$/),
  provider: z.enum(["pgn", "chess.com", "lichess", "demo"]),
  white: z.string().min(1).max(128),
  black: z.string().min(1).max(128),
  whiteRating: z.number().int().min(0).max(9999).optional(),
  blackRating: z.number().int().min(0).max(9999).optional(),
  color: z.enum(["w", "b"]),
  result: z.enum(["1-0", "0-1", "1/2-1/2"]),
  date: z.number().int().min(0).max(8640000000000000),
  completedAt: z.int().positive().max(8640000000000000).optional(),
  rated: z.boolean().optional(),
  timeControl: z.string().min(1).max(64),
  fen: z.string().min(1).max(128),
  moves: z.array(z.string().min(1).max(16)).min(1).max(1000),
  pgn: z.string().max(131072),
  url: z
    .string()
    .regex(
      /^https:\/\/(?:www\.chess\.com\/game\/(?:live|daily)\/[a-zA-Z0-9-]{1,64}|lichess\.org\/(?:game\/)?[a-zA-Z0-9]{8})$/,
    )
    .optional(),
});

export type Game = z.infer<typeof gameSchema>;
export type Provider = Game["provider"];
