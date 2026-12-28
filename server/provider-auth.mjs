// Provider endpoints and scopes must come from an approved application.
// Server-only PKCE boundary. A public username never creates an OAuth grant.
import { createHash, randomBytes } from "node:crypto";

const opaque = () => randomBytes(32).toString("base64url");
function trusted(value) {
  const url = new URL(value);
  if (url.protocol !== "https:" || url.username || url.password || url.hash) throw Error("configuration");
  return url.href;
}
export function authorization(adapter, clock = Date.now) {
  const pending = new Map();
  const grants = new Map();
  // Failed DELETE requests stay quarantined in memory. They must never
  // authorize a request, even when the browser retries concurrently.
  const revocations = new Map();
  async function retire(session, token) {
    let jobs = revocations.get(session);
    if (!jobs) {
      jobs = new Map();
      revocations.set(session, jobs);
    }
    let job = jobs.get(token);
    if (!job) {
      job = { until: clock() + 3600000 };
      jobs.set(token, job);
    }
    job.running ??= Promise.resolve()
      .then(() => adapter.revoke(token))
      .then(() => {
        jobs.delete(token);
        if (!jobs.size) revocations.delete(session);
      })
      .finally(() => {
        job.running = undefined;
      });
    await job.running;
  }
  function clearGrants(session) {
    const current = grants.get(session);
    grants.delete(session);
    const tokens = new Set(revocations.get(session)?.keys());
    if (current) tokens.add(current.token);
    return Promise.all([...tokens].map((token) => retire(session, token)));
  }
  const grant = (session) => {
    const item = grants.get(session);
    return item && item.expires > clock() ? item : undefined;
  };
  const status = (session) => (grant(session) ? "connected" : adapter ? "disconnected" : "unavailable");
  const forget = async (session) => {
    pending.delete(session);
    await clearGrants(session);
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
    if (!item || item.used || !adapter || callback.state !== item.state) throw Error("state");
    // A callback is single use, but remains cancellable during exchange.
    item.used = true;
    const active = () => pending.get(session) === item && item.expires > clock();
    try {
      if (!active() || callback.error || !callback.code) throw Error("expired");
      if (grants.has(session) || revocations.has(session)) await clearGrants(session);
      if (!active()) throw Error("expired");
      const grant = await adapter.exchange({
        code: callback.code,
        verifier: item.verifier,
        redirect: item.redirect,
        discard: (token) => retire(session, token),
      });
      if (!active() || !grant.token || !grant.subject || !(grant.expires > clock())) {
        if (grant.token) await retire(session, grant.token);
        throw Error("invalid");
      }
      grants.set(session, grant);
      return { subject: grant.subject };
    } finally {
      if (pending.get(session) === item) pending.delete(session);
    }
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
  function prune(all = false) {
    for (const [key, item] of pending) if (all || item.expires <= clock()) pending.delete(key);
    for (const [key, jobs] of revocations) {
      for (const [token, job] of jobs) {
        if (!job.running && job.until <= clock()) jobs.delete(token);
        else void retire(key, token).catch(() => {});
      }
      if (!jobs.size) revocations.delete(key);
    }
    for (const [key, item] of grants) if (all || item.expires <= clock()) void forget(key).catch(() => {});
  }
  return { status, begin, finish, forget, importCompleted, grant, prune };
}
