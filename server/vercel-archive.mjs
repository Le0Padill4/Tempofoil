import { archives } from "./archives.mjs";
import { AccountError } from "./http-error.mjs";

// A single same-origin function. No account service, SQLite, or forwarding of client credentials.
export function createArchiveHandler(fetcher) {
  const relay = archives(fetcher);
  return async (req, res) => {
    try {
      const origin = req.headers.origin;
      if (origin && origin !== "https://" + req.headers.host) throw new AccountError(403, "invalid");
      const params = new URL(req.url, "https://local.invalid").searchParams;
      const path = params.get("path");
      if (params.size !== 1 || !path?.startsWith("/api/public/") || path.length > 512 || /[#\\\s]/.test(path))
        throw new AccountError(400, "invalid");
      await relay(req, res, new URL(path, "https://local.invalid"));
    } catch (error) {
      if (res.headersSent || res.destroyed) return;
      const known = error instanceof AccountError;
      const status = known ? error.status : 502;
      if (status === 429 && !res.hasHeader("Retry-After")) res.setHeader("Retry-After", "60");
      res.writeHead(status, { "Content-Type": "application/json", "Cache-Control": "no-store" });
      res.end(JSON.stringify({ error: known ? error.message : "unavailable" }));
    }
  };
}
export default createArchiveHandler();
