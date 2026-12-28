import { Chess } from "chess.js";
import { z } from "zod";

// Explicit transport format, shared by the browser and Node. Never serialize a
// profile or a saved line directly. Private names, source IDs and notes stay local.
export const shareToken = z.string().regex(/^[A-Za-z0-9_-]{43}$/);
export const shareId = z.string().uuid();
export const shareVersion = z.int().positive();
export const shareMax = 64;
export const sharePlies = 1024;
export const shareBytes = 96 * 1024;
const arrow = z
  .string()
  .regex(/^[a-h][1-8][a-h][1-8]$/)
  .refine((a) => a.slice(0, 2) !== a.slice(2));
const annotation = z.strictObject({
  ply: z.int().min(0).max(160),
  comment: z.string().trim().max(1000),
  arrows: z.array(arrow).max(8),
});
const branch = z.strictObject({
  color: z.enum(["w", "b"]),
  moves: z.array(z.string().min(2).max(12)).min(1).max(160),
  annotations: z.array(annotation).max(161),
});
export type SharedLine = z.infer<typeof branch>;
export type PublicAnnotation = z.infer<typeof annotation>;
export const sharedStudy = z
  .strictObject({
    format: z.literal(1),
    title: z.string().trim().min(1).max(100),
    lines: z.array(branch).min(1).max(shareMax),
  })
  .refine(({ lines }) => {
    if (lines.reduce((n, line) => n + line.moves.length, 0) > sharePlies) return false;
    return lines.every(({ moves, annotations }) => {
      if (
        annotations.some((m) => m.ply > moves.length) ||
        new Set(annotations.map((m) => m.ply)).size !== annotations.length
      )
        return false;
      try {
        const board = new Chess();
        // chess.js also permits a null move in strict mode. A shared game line never does.
        return moves.every((san) => !san.startsWith("-") && board.move(san, { strict: true }).san === san);
      } catch {
        return false;
      }
    });
  });
export type SharedStudy = z.infer<typeof sharedStudy>;
export const shareMeta = z.strictObject({
  id: shareId,
  version: shareVersion,
  updatedAt: z.int().positive(),
  title: z.string().max(100),
  count: z.int().positive(),
});
export type ShareMeta = z.infer<typeof shareMeta>;
export const shareIndex = z.strictObject({ username: z.string(), items: z.array(shareMeta) });
export const published = shareMeta.extend({ token: shareToken.optional() });
export const readOnly = z.strictObject({ version: shareVersion, data: sharedStudy });
