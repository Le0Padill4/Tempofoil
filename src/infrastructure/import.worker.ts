import { parsePgn } from "./import";
self.onmessage = ({ data }: MessageEvent<{ pgn: string }>) => {
  try {
    self.postMessage({ report: parsePgn(data.pgn) });
  } catch (e) {
    self.postMessage({ error: e instanceof Error ? e.message : "malformed" });
  }
};
