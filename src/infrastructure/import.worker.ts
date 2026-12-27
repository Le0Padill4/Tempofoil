import { parsePgn } from "./import";
self.onmessage = ({ data }: MessageEvent<{ pgn: string; color: "w" | "b"; username?: string }>) => {
  try {
    self.postMessage({ report: parsePgn(data.pgn, data.color, data.username) });
  } catch (e) {
    self.postMessage({ error: e instanceof Error ? e.message : "malformed" });
  }
};
