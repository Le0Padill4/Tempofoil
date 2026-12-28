// Device session, independent of the optional Tempofoil account. No provider
// token, verifier, or authorization code goes into a profile or client storage.
import { randomBytes } from "node:crypto";
import { AccountError } from "./http-error.mjs";
import { authorization } from "./provider-auth.mjs";

const endpoint = "https://lichess.org";
const cookie = "__Host-tempofoil-provider";
export function lichessAdapter(origin, client, fetcher = fetch, now = Date.now) {
  if (!origin || !client) return;
  if (!/^[a-zA-Z0-9_.-]{1,128}$/.test(client)) throw Error("Invalid Lichess client ID");
  const request = async (path, init) => {
    const result = await fetcher(endpoint + path, {
      ...init,
      redirect: "error",
      signal: AbortSignal.timeout(10000),
    });
    if (!result.ok) throw Object.assign(Error("Provider error"), { status: result.status });
    return result;
  };
  const bearer = (token) => ({ Authorization: "Bearer " + token });
  const revoke = async (token) => {
    try {
      await request("/api/token", { method: "DELETE", headers: bearer(token) });
    } catch (e) {
      // A previously successful DELETE may have lost its response.
      if (e.status !== 401) throw e;
    }
  };
  return {
    client,
    scope: "",
    authorize: endpoint + "/oauth",
    redirect: origin + "/api/lichess/callback",
    async exchange({ code, verifier, redirect, discard = revoke }) {
      const form = new URLSearchParams({
        client_id: client,
        grant_type: "authorization_code",
        code,
        code_verifier: verifier,
        redirect_uri: redirect,
      });
      const reply = await request("/api/token", { method: "POST", body: form });
      const { access_token: token, expires_in: seconds, token_type: kind } = await reply.json();
      if (!token || typeof token !== "string" || token.length > 2048) throw Error("Invalid token");
      try {
        if (!Number.isFinite(seconds) || seconds <= 0 || String(kind).toLowerCase() !== "bearer")
          throw Error("Invalid token");
        const user = await (await request("/api/account", { headers: bearer(token) })).json();
        if (!/^[a-zA-Z0-9_-]{2,30}$/.test(user.id ?? "")) throw Error("Invalid user");
        return { subject: user.id.toLowerCase(), token, expires: now() + Math.min(seconds, 3600) * 1000 };
      } catch (e) {
        await discard(token);
        throw e;
      }
    },
    revoke,
  };
}
export function lichessConnection(origin, client, fetcher = fetch, now = Date.now) {
  const adapter = lichessAdapter(origin, client, fetcher, now);
  const auth = authorization(adapter, now);
  const id = (req) =>
    req.headers.cookie
      ?.split(/;\s*/)
      .find((k) => k.startsWith(cookie + "="))
      ?.slice(cookie.length + 1);
  const set = (res, key) =>
    res.setHeader(
      "Set-Cookie",
      cookie + "=" + key + "; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=" + (key ? 3900 : 0),
    );
  const clear = async (key) => {
    if (key) await auth.forget(key);
  };
  const timer = adapter ? setInterval(() => auth.prune(), 60000) : undefined;
  timer?.unref();
  return {
    token: (req) => auth.grant(id(req))?.token,
    close() {
      clearInterval(timer);
      auth.prune(true);
    },
    async route(req, res, url) {
      const key = id(req);
      const action = url.pathname.slice("/api/lichess/".length);
      if (action === "status" && req.method === "GET")
        return { status: auth.status(key), subject: auth.grant(key)?.subject };
      if (!adapter) throw new AccountError(503, "unavailable");
      if (action === "callback" && req.method === "GET") {
        const params = url.searchParams;
        let ok = false;
        try {
          if (
            !key ||
            params.getAll("state").length !== 1 ||
            params.getAll("code").length !== 1 ||
            params.get("code").length > 2048 ||
            params.has("error")
          )
            throw Error();
          await auth.finish(key, Object.fromEntries(params));
          ok = true;
        } catch {
          /* No callback details in the URL or logs. */
        }
        res.writeHead(303, {
          "Cache-Control": "no-store",
          Location: ok ? "/#games/connected" : "/#games/denied",
        });
        res.end();
        return;
      }
      if (req.method !== "POST" || req.headers["x-tempofoil"] !== "1") throw new AccountError(403, "invalid");
      if (action !== "disconnect" && action !== "begin") throw new AccountError(404, "invalid");
      try {
        await clear(key);
      } catch {
        throw new AccountError(502, "revocation");
      }
      if (action === "disconnect") {
        set(res, "");
        return { status: "disconnected" };
      }
      const session = randomBytes(32).toString("base64url");
      try {
        const link = auth.begin(session, true);
        set(res, session);
        return { url: link, status: "pending" };
      } catch {
        throw new AccountError(429, "busy");
      }
    },
  };
}
