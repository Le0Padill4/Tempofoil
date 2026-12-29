import { lichessConnection } from "./lichess.mjs";
import { explorer } from "./explorer.mjs";
import { createServer } from "node:http";
import { createReadStream, mkdirSync, realpathSync, statSync } from "node:fs";
import { resolve, extname, sep } from "node:path";
import { pipeline } from "node:stream/promises";
import { fileURLToPath } from "node:url";
import { archives } from "./archives.mjs";
import { AccountError, accounts } from "./account.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const mime = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".webp": "image/webp",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".json": "application/json",
  ".webmanifest": "application/manifest+json",
  ".wasm": "application/wasm",
  ".txt": "text/plain; charset=utf-8",
  ".md": "text/plain; charset=utf-8",
  ".zip": "application/zip",
  ".gz": "application/gzip",
  ".br": "application/octet-stream",
  ".ico": "image/x-icon",
};
const csp = [
  "default-src 'self'",
  "script-src 'self' 'wasm-unsafe-eval'",
  "style-src 'self' 'unsafe-inline'",
  "worker-src 'self' blob:",
  "img-src 'self' data: blob:",
  "connect-src 'self' https://api.chess.com https://lichess.org",
  "frame-ancestors 'none'",
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'self'",
].join("; ");

function json(res, status, body) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
  res.end(JSON.stringify(body));
}

async function serve(req, res, dist, path) {
  if (req.method !== "GET" && req.method !== "HEAD") return json(res, 405, { error: "invalid" });
  if (!extname(path)) path = "/index.html";
  const type = mime[extname(path).toLowerCase()];
  if (!type || path.split("/").some((part) => part.startsWith(".")))
    return json(res, 404, { error: "unavailable" });
  let file;
  try {
    dist = realpathSync(dist);
    file = realpathSync(resolve(dist, `.${path}`));
    if (!file.startsWith(dist + sep) || !statSync(file).isFile()) throw Error();
  } catch {
    return json(res, 404, { error: "unavailable" });
  }
  res.writeHead(200, {
    "Content-Type": type,
    "Cache-Control": path.startsWith("/assets/") ? "public, max-age=31536000, immutable" : "no-cache",
  });
  if (req.method === "HEAD") return res.end();
  await pipeline(createReadStream(file), res);
}

export function createApp({
  dataDir = resolve(root, "data"),
  dist = resolve(root, "dist"),
  origin,
  archiveFetch,
  competitionPolicy,
  archiveServices = false,
  providerFetch,
  lichessClient = process.env.LICHESS_CLIENT_ID,
} = {}) {
  if (origin && (!origin.startsWith("https://") || new URL(origin).origin !== origin))
    throw Error("PUBLIC_ORIGIN must be a canonical HTTPS origin");
  let file = ":memory:";
  if (dataDir !== ":memory:") {
    mkdirSync(dataDir, { recursive: true, mode: 0o700 });
    file = resolve(dataDir, "tempofoil.sqlite");
  }
  const relay = archives(archiveFetch);
  const provider = lichessConnection(origin, lichessClient, providerFetch);
  const aggregate = explorer(providerFetch);
  const account = accounts(file, Boolean(origin), competitionPolicy);
  const server = createServer({ requestTimeout: 30000, headersTimeout: 10000 }, async (req, res) => {
    res.setHeader("Content-Security-Policy", csp);
    res.setHeader("X-Frame-Options", "DENY");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Referrer-Policy", "no-referrer");
    res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
    res.setHeader("Cross-Origin-Resource-Policy", "same-origin");
    try {
      const host = req.headers.host || "";
      const source = origin || `http://${host}`;
      if (origin ? host !== new URL(origin).host : !/^(localhost|127\.0\.0\.1)(:\d{1,5})?$/.test(host))
        return json(res, 403, { error: "invalid" });
      if (!req.url.startsWith("/") || req.url.startsWith("//")) return json(res, 400, { error: "invalid" });
      const url = new URL(req.url, source);
      const path = url.pathname;
      if (path.startsWith("/api/")) {
        if (!archiveServices && /^\/api\/(?:social|shares)(?:\/|$)/.test(path))
          return json(res, 404, { error: "unavailable" });
        if ((req.method !== "GET" || req.headers.origin) && req.headers.origin !== source)
          return json(res, 403, { error: "invalid" });
        if (path.startsWith("/api/lichess/")) {
          const result = await provider.route(req, res, url);
          if (!res.headersSent) json(res, 200, result);
          return;
        }
        if (path === "/api/explorer") return json(res, 200, await aggregate(req, url, provider.token(req)));
        if (path.startsWith("/api/public/")) return await relay(req, res, url);
        return json(res, 200, await account.route(req, res, path));
      }
      await serve(req, res, dist, path);
    } catch (error) {
      if (res.headersSent || res.destroyed) return;
      if (error instanceof AccountError) {
        if (error.status === 429 && !res.hasHeader("Retry-After")) res.setHeader("Retry-After", 60);
        return json(res, error.status, { error: error.message });
      }
      json(res, 500, { error: "unavailable" });
    }
  });
  server.on("close", account.close);
  server.on("close", provider.close);
  return server;
}

if (import.meta.main) {
  process.umask(0o077);
  const port = Number(process.env.PORT || 4173);
  const app = createApp({ dataDir: process.env.DATA_DIR, origin: process.env.PUBLIC_ORIGIN });
  app.listen(port, "127.0.0.1", () => console.log(`Tempofoil at http://127.0.0.1:${port}`));
}
