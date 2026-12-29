import { Chess, DEFAULT_POSITION } from "chess.js";
import { type Game, gameSchema, normalizeGameUrl, providerIdentity } from "./game";

function timestamp(date: string, time: string) {
  if (!/^\d{4}\.\d\d\.\d\d$/.test(date)) return 0;
  const iso = date.replaceAll(".", "-");
  const value = Date.parse(`${iso}T${/^\d\d:\d\d:\d\d$/.test(time) ? time : "00:00:00"}Z`);
  return value > 0 && new Date(value).toISOString().startsWith(iso) ? value : 0;
}

// Only explicit UTC or numeric offsets unambiguously identify an instant.
// A bare date, locale abbreviation or DST-sensitive zone cannot prove order.
function instant(date: string, time: string, zone: string) {
  if (!/^([01]\d|2[0-3]):[0-5]\d:[0-5]\d$/.test(time)) return;
  const base = timestamp(date, time);
  if (!base) return;
  if (/^(?:UTC|GMT|Z|[+]00:?00)$/i.test(zone)) return { at: base, source: "pgn-utc" as const };
  const match = /^(?:UTC|GMT)?([+-])(\d\d):?([0-5]\d)$/i.exec(zone);
  if (!match || Number(match[2]) > 14 || (match[2] === "14" && match[3] !== "00")) return;
  const minutes = Number(match[2]) * 60 + Number(match[3]);
  if (minutes === 0) return;
  const at = base - (match[1] === "+" ? 1 : -1) * minutes * 60000;
  return at > 0 ? { at, source: "pgn-offset" as const } : undefined;
}

// Use explicit recorded changes only. Never estimate them from adjacent games.
function ratingDiff(input?: string) {
  return input && /^[+-]?\d{1,4}$/.test(input) ? Number(input) : undefined;
}
function rating(input?: string) {
  return input && /^\d{1,4}$/.test(input) ? Number(input) : undefined;
}

// Stable import identity over canonical game content, independent of comments,
// source, time zone of the host, viewing side and order in the archive.
function gameId(key: string) {
  let a = 0x811c9dc5;
  let b = 0x4eb2d875;
  for (let i = 0; i < key.length; i++) {
    a = Math.imul(a ^ key.charCodeAt(i), 0x01000193);
    b = Math.imul(b ^ key.charCodeAt(i), 0x5bd1e995);
  }
  return `g-${(a >>> 0).toString(36)}-${(b >>> 0).toString(36)}`;
}

function readTags(pgn: string) {
  const tags = new Map<string, string>();
  const headers = /\s*\[(\w+)\s+"((?:[^"\\\r\n]|\\.)*)"\s*\]\s*/y;
  let index = 0;
  while (pgn.slice(index, index + 1) === "[") {
    headers.lastIndex = index;
    const m = headers.exec(pgn);
    if (!m || tags.has(m[1].toLowerCase())) throw Error("malformed");
    tags.set(m[1].toLowerCase(), m[2].replace(/\\(["\\])/g, "$1"));
    index = headers.lastIndex;
  }

  return { tags, index };
}

function mainMoves(text: string, includeClocks = false) {
  // Strip PGN commentary and RAVs before checking the terminal marker. A
  // Result header alone or a marker in a variation cannot complete a game.
  let depth = 0;
  let mainline = "";
  let brace = false;
  let line = false;
  let comment = "";
  for (const char of text) {
    if (brace) {
      if (char === "}") {
        if (includeClocks && !depth) mainline += clockMarkers(comment);
        comment = "";
        brace = false;
      } else if (includeClocks && !depth) comment += char;
    } else if (line) {
      if (char === "\n" || char === "\r") {
        if (includeClocks && !depth) mainline += clockMarkers(comment);
        comment = "";
        line = false;
      } else if (includeClocks && !depth) comment += char;
    } else if (char === "{" || char === ";") {
      brace = char === "{";
      line = !brace;
      mainline += " ";
    } else if (char === "(") {
      if (++depth > 32) throw Error("tooLarge");
      mainline += " ";
    } else if (char === ")") {
      if (--depth < 0) throw Error("malformed");
    } else if (!depth) mainline += char;
  }
  if (brace || depth) throw Error("malformed");

  return mainline;
}

// NUL is disallowed in PGN input. Internal markers are introduced only in the
// secondary clock pass and can never be mistaken for a played move.
function clockMarkers(comment: string) {
  const matches = comment.matchAll(/\[%clk\s+(\d{1,2}):([0-5]\d):([0-5]\d(?:\.\d{1,3})?)\]/gi);
  let markers = "";
  for (const [, hours, minutes, seconds] of matches) {
    const value = Number(hours) * 3600 + Number(minutes) * 60 + Number(seconds);
    if (value <= 86400) markers += " \0" + Math.round(value * 1000) + " ";
  }
  return markers;
}

// Keep time metadata separate from game identity. Old profiles already have
// the original PGN, so their clock comments do not need a storage migration.
export function postMoveSeconds(game: Game): (number | null)[] | undefined {
  if (game.sourcePgn) {
    try {
      const source = readClockComments({ ...game, pgn: game.sourcePgn });
      if (source) return source;
    } catch {
      // A malformed supplemental clock source cannot invalidate the original PGN.
    }
  }
  return readClockComments(game);
}
function readClockComments(game: Game): (number | null)[] | undefined {
  const { pgn, moves, clockCs } = game;
  if (game.provider === "lichess" && clockCs?.length === moves.length) return clockCs.map((t) => t / 100);
  if (!/\[%clk\s/i.test(pgn) || pgn.includes("\0")) return;
  const { index } = readTags(pgn);
  const body = mainMoves(pgn.slice(index), true)
    .replace(/\$\d{1,3}/g, " ")
    .replace(/\b\d+\.{1,3}/g, " # ")
    .trim()
    .split(/\s+/);
  const output = Array<number | null>(moves.length).fill(null);
  let ply = 0,
    attach = false;
  for (const word of body) {
    if (word === "#") {
      attach = false;
      continue;
    }
    if (word.startsWith("\0")) {
      if (!attach) continue;
      const at = ply - 1;
      if (output[at] !== null && output[at] !== Number(word.slice(1)) / 1000) return;
      output[at] = Number(word.slice(1)) / 1000;
      continue;
    }
    if (word === game.result) break;
    if (normalizeSan(word) !== moves[ply]) return;
    ply++;
    attach = true;
  }
  return ply === moves.length && output.some((t) => t !== null) ? output : undefined;
}

function normalizeSan(token: string) {
  return token.replace(/^0-0(-0)?/, (match) => match.replaceAll("0", "O")).replace(/[!?]+$/, "");
}

// Keep original PGN for text export. No header, comment, or annotation is ever
// interpreted as HTML. Only the canonical legal mainline enters the trainer.
export function parseOne(pgn: string, color: "w" | "b", username?: string): Game {
  return parse(pgn, color, username);
}
// A private, bounded validation cache lives for one import or migration only.
// Reuse only an identical legal transcript with the same starting FEN and result.
// Headers, ownership, input limits and identity are still checked per record.
export function batchParser() {
  const cache = new Map<string, string[]>();
  return (pgn: string, color: "w" | "b", username?: string) => parse(pgn, color, username, cache);
}
function parse(pgn: string, color: "w" | "b", username?: string, cache?: Map<string, string[]>): Game {
  if (pgn.length > 131072) throw Error("tooLarge");
  if (pgn.includes(String.fromCharCode(0))) throw Error("malformed");
  const { tags, index } = readTags(pgn);
  if (!/^(standard|chess|normal)$/i.test(tags.get("variant") || "Standard")) throw Error("variant");
  if (/^(unterminated|abandoned|aborted|in progress)$/i.test(tags.get("termination") || ""))
    throw Error("unfinished");
  if (tags.get("setup") === "1" && !tags.has("fen")) throw Error("malformed");

  const mainline = mainMoves(pgn.slice(index));
  const tokens = mainline
    .replace(/\$\d{1,3}/g, " ")
    .replace(/\b\d+\.{1,3}/g, " ")
    .trim()
    .split(/\s+/);
  const result = tokens.pop();
  if (result !== "1-0" && result !== "0-1" && result !== "1/2-1/2") throw Error("unfinished");
  if (tags.has("result") && tags.get("result") !== result) throw Error("unfinished");
  if (!tokens.length) throw Error("malformed");
  if (tokens.length > 1000) throw Error("tooLarge");
  const board = new Chess(tags.get("fen") ?? DEFAULT_POSITION);
  const fen = board.fen();
  const inactiveKing = board.findPiece({ type: "k", color: board.turn() === "w" ? "b" : "w" })[0];
  if (fen.length > 120 || !inactiveKing || board.isAttacked(inactiveKing, board.turn()))
    throw Error("malformed");
  for (const side of ["w", "b"] as const) {
    if (board.findPiece({ type: "p", color: side }).length > 8) throw Error("malformed");
    const rights = board.getCastlingRights(side);
    const home = side === "w" ? "1" : "8";
    for (const wing of ["k", "q"] as const) {
      if (!rights[wing]) continue;
      const king = board.get(`e${home}`);
      const rook = board.get(`${wing === "k" ? "h" : "a"}${home}`);
      if (king?.type !== "k" || king.color !== side || rook?.type !== "r" || rook.color !== side)
        throw Error("malformed");
    }
  }
  const transcript = cache ? JSON.stringify([fen, result, tokens]) : "";
  const saved = cache?.get(transcript);
  const moves =
    saved?.slice() ??
    tokens.map((token) => {
      if (token.length > 16 || token === "--") throw Error("malformed");
      const san = normalizeSan(token);
      if (san === "--") throw Error("malformed");
      return board.move(san, { strict: true }).san;
    });
  if (!saved && board.isCheckmate() && result !== (board.turn() === "w" ? "0-1" : "1-0"))
    throw Error("malformed");
  if (cache && !saved && cache.size < 128) cache.set(transcript, moves.slice());
  const white = tags.get("white")?.trim() || "?";
  const black = tags.get("black")?.trim() || "?";
  if (username) {
    const name = username.toLowerCase();
    if (black.toLowerCase() === name) color = "b";
    else if (white.toLowerCase() === name) color = "w";
    else throw Error("username");
  }
  const date = timestamp(
    tags.get("utcdate") || tags.get("date") || "",
    tags.get("utctime") || tags.get("starttime") || "",
  );
  const zone = tags.get("timezone") ?? "";
  const starts = [
    instant(tags.get("utcdate") ?? "", tags.get("utctime") ?? "", "UTC"),
    instant(tags.get("date") ?? "", tags.get("starttime") ?? "", zone),
    instant(tags.get("date") ?? "", tags.get("time") ?? "", zone),
  ].filter((item) => item !== undefined);
  const finishes = [
    instant(tags.get("utcenddate") ?? "", tags.get("utcendtime") ?? "", "UTC"),
    instant(tags.get("enddate") ?? "", tags.get("endtime") ?? "", zone),
  ].filter((item) => item !== undefined);
  const start = starts[0];
  const completed = finishes[0];
  const conflict =
    starts.some((t) => t.at !== start.at) ||
    finishes.some((t) => t.at !== completed.at) ||
    (start && completed && start.at > completed.at);
  // Keep the RC1 sort/identity field stable, including its date-only fallback.
  const id = gameId(
    JSON.stringify([
      white.toLowerCase(),
      black.toLowerCase(),
      date,
      tags.get("gameid") ?? tags.get("link"),
      result,
      fen,
      moves,
    ]),
  );
  const link = tags.get("link") || tags.get("site");
  const url = normalizeGameUrl(link);
  const bot = ["white", "black"].some(
    (side) =>
      /^(?:program|computer|bot)$/i.test(tags.get(side + "type") ?? "") ||
      /^bot$/i.test(tags.get(side + "title") ?? ""),
  );
  const event = tags.get("event")?.toLowerCase() || "";
  const rated = event.startsWith("rated ") ? true : /^(casual|unrated) /.test(event) ? false : undefined;
  return gameSchema.parse({
    id,
    provider: "pgn",
    startedAt: start?.at,
    startSource: start?.source,
    completedAt: completed?.at,
    finishSource: completed?.source,
    confidence: conflict ? "conflict" : start ? "declared" : "unknown",
    white,
    black,
    color,
    result,
    date,
    fen,
    moves,
    url,
    providerId: providerIdentity(url),
    bot: bot || undefined,
    eco: gameSchema.shape.eco.safeParse(tags.get("eco")?.toUpperCase()).data,
    opening: gameSchema.shape.opening.safeParse(tags.get("opening")).data,
    termination: gameSchema.shape.termination.safeParse(tags.get("termination")).data,
    rated,
    pgn,
    whiteRatingDiff: ratingDiff(tags.get("whiteratingdiff")),
    blackRatingDiff: ratingDiff(tags.get("blackratingdiff")),
    whiteRating: rating(tags.get("whiteelo")),
    blackRating: rating(tags.get("blackelo")),
    timeControl: tags.get("timecontrol") || "?",
  });
}
