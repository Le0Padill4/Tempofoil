import assert from "node:assert/strict";
import { zstdDecompressSync } from "node:zlib";
export function* records(input, offset = 0) {
  // Lichess uses a size-prefixed independent zstd frame. A final incomplete
  // frame or truncated game is never consumed.
  let carry = "";
  let start = 0;
  if (offset) {
    start = input.indexOf(Buffer.from([0x50, 0x2a, 0x4d, 0x18, 4, 0, 0, 0]));
    assert.ok(start >= 0);
  }
  let partial = offset !== 0;
  for (let i = start; i + 12 < input.length; ) {
    assert.equal(input.readUInt32LE(i), 0x184d2a50);
    const end = i + 12 + input.readUInt32LE(i + 8);
    if (end > input.length) break;
    const text =
      carry + zstdDecompressSync(input.subarray(i + 12, end), { maxOutputLength: 33554432 }).toString();
    const games = text.split(/\n(?=\[Event ")/);
    carry = games.pop();
    if (partial && games.length) {
      games.shift();
      partial = false;
    }
    yield* games;
    i = end;
  }
}
