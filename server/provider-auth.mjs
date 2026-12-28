// Provider endpoints and scopes must come from an approved application.
// Server-only boundary. It is intentionally not registered by the public-import server.
import { randomBytes, createHash } from "node:crypto";

const opaque = () => randomBytes(32).toString("base64url");
function trusted(value) {
  const url = new URL(value);
  if (url.protocol !== "https:" || url.username || url.password || url.hash) throw Error("configuration");
  return url.href;
}
export function authorization(adapter, clock = Date.now) {
  const pending = new Map();
  const grants = new Map();
  const status = (session) => (grants.has(session) ? "connected" : adapter ? "disconnected" : "unavailable");
  const forget = async (session) => {
    pending.delete(session);
    const grant = grants.get(session);
    grants.delete(session);
    if (grant) await adapter.revoke(grant.token);
  };
  const begin = (session, consent) => {
    if (!adapter) throw Error("unavailable");
    if (!consent || !session) throw Error("consent");
    for (const [key, item] of pending) if (item.expires <= clock()) pending.delete(key);
    if (pending.size >= 500) throw Error("busy");
    const state = opaque(),
      verifier = opaque();
    const url = new URL(trusted(adapter.authorize));
    const redirect = trusted(adapter.redirect);
    const params = {
      response_type: "code",
      client_id: adapter.client,
      redirect_uri: redirect,
      scope: adapter.scope,
      state,
      code_challenge_method: "S256",
      code_challenge: createHash("sha256").update(verifier).digest("base64url"),
    };
    for (const [key, value] of Object.entries(params)) url.searchParams.set(key, value);
    pending.set(session, { state, verifier, redirect, expires: clock() + 300000 });
    return url.href;
  };
  async function finish(session, callback) {
    const item = pending.get(session);
    if (!item || !adapter || callback.state !== item.state) throw Error("state");
    pending.delete(session);
    if (item.expires <= clock() || callback.error || !callback.code) throw Error("expired");
    const grant = await adapter.exchange({
      code: callback.code,
      verifier: item.verifier,
      redirect: item.redirect,
    });
    if (!grant.token || !grant.subject || !(grant.expires > clock())) throw Error("invalid");
    if (grants.has(session)) await forget(session);
    grants.set(session, grant);
    return { subject: grant.subject };
  }
  async function importCompleted(session, consent) {
    const grant = grants.get(session);
    if (!consent) throw Error("consent");
    if (!grant || grant.expires <= clock()) {
      grants.delete(session);
      throw Error("expired");
    }
    try {
      return await adapter.completed(grant.token);
    } catch (e) {
      if (e.status === 401 || e.status === 403) grants.delete(session);
      throw e;
    }
  }
  return { status, begin, finish, forget, importCompleted };
}
