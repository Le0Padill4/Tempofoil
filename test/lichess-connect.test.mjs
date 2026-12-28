import { createHash } from "node:crypto";
import { once } from "node:events";
import { expect, test, vi } from "vitest";
import { createApp } from "../server/index.mjs";
import { lichessConnection } from "../server/lichess.mjs";

const origin = "https://example.invalid";
test("HTTPS only Lichess PKCE validates a callback, requests no extra scope and keeps the grant on the server", async () => {
  let now = 10000;
  const call = vi.fn(async (url, options) => {
    expect(options.redirect).toBe("error");
    if (url.endsWith("/api/account")) return Response.json({ id: "sample_42" });
    if (options.method === "DELETE") return new Response(null, { status: 204 });
    return Response.json({ token_type: "Bearer", access_token: "temporary-example", expires_in: 3600 });
  });
  const auth = lichessConnection(origin, "tempofoil-test", call, () => now);
  const headers = { "x-tempofoil": "1" };
  const location = vi.fn();
  const res = {
    writeHead: location,
    end() {},
    setHeader(name, cookie) {
      expect(name).toBe("Set-Cookie");
      expect(cookie).toMatch(/HttpOnly; Secure; SameSite=Lax/);
      headers.cookie = cookie.split(";")[0];
    },
  };
  const run = (name, method = "POST", h = headers) =>
    auth.route({ method, headers: h }, res, new URL("/api/lichess/" + name, origin));
  try {
    await expect(run("begin", "POST", {})).rejects.toMatchObject({ status: 403 });
    const a = new URL((await run("begin")).url).searchParams;
    expect(a.get("scope")).toBe("");
    expect(a.get("code_challenge_method")).toBe("S256");
    const callback = "callback?code=single&state=" + a.get("state");
    await run(callback, "GET", {});
    expect(call).not.toHaveBeenCalled();
    await run(callback + "&state=extra", "GET");
    expect(call).not.toHaveBeenCalled();
    await run(callback, "GET");
    expect(location).toHaveBeenLastCalledWith(
      303,
      expect.objectContaining({ Location: "/#games/connected" }),
    );
    expect(
      createHash("sha256").update(call.mock.calls[0][1].body.get("code_verifier")).digest("base64url"),
    ).toBe(a.get("code_challenge"));
    expect(await run("status", "GET")).toEqual({ subject: "sample_42", status: "connected" });
    expect(auth.token({ headers })).toBe("temporary-example");
    await run(callback, "GET");
    expect(call).toHaveBeenCalledTimes(2);
    await run("disconnect");
    expect(call.mock.calls.at(-1)[1].method).toBe("DELETE");
    expect(auth.token({ headers })).toBeUndefined();
    const again = new URL((await run("begin")).url);
    await run("callback?code=two&state=" + again.searchParams.get("state"), "GET");
    now += 3600001;
    expect(auth.token({ headers })).toBeUndefined();
  } finally {
    auth.close();
  }
});
test("no OAuth credentials or provider call required for public import", async () => {
  const server = createApp({ dataDir: ":memory:" });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  try {
    const base = "http://127.0.0.1:" + server.address().port;
    const status = await fetch(base + "/api/lichess/status");
    expect(await status.json()).toEqual({ status: "unavailable" });
    const start = await fetch(base + "/api/lichess/begin", {
      method: "POST",
      headers: { Origin: "https://foreign.invalid", "X-Tempofoil": "1" },
    });
    expect(start.status).toBe(403);
  } finally {
    server.close();
  }
});

function fakeProvider(remove, identify = async () => Response.json({ id: "example_player" })) {
  const fetcher = vi.fn(async (url, options) => {
    if (options.method === "DELETE") return remove(options.headers.Authorization);
    if (url.endsWith("/api/account")) return identify();
    return Response.json({ token_type: "Bearer", access_token: "test-only", expires_in: 3600 });
  });
  const api = lichessConnection(origin, "tempofoil-test", fetcher);
  const headers = { "x-tempofoil": "1" };
  const response = {
    writeHead: vi.fn(),
    end() {},
    setHeader(_, value) {
      headers.cookie = value.split(";")[0];
    },
  };
  const run = (path, method = "POST") =>
    api.route({ method, headers: { ...headers } }, response, new URL("/api/lichess/" + path, origin));
  const start = async () => {
    const state = new URL((await run("begin")).url).searchParams.get("state");
    const original = { headers: { ...headers } };
    return {
      token: () => api.token(original),
      finish: () => run("callback?code=example&state=" + state, "GET"),
    };
  };
  return { start, run, close: api.close, redirect: response.writeHead };
}

test("a failed revocation disables the grant immediately and retries the provider before success", async () => {
  const remove = vi
    .fn()
    .mockResolvedValueOnce(new Response(null, { status: 503 }))
    .mockResolvedValueOnce(new Response(null, { status: 204 }));
  const provider = fakeProvider(remove);
  try {
    const flow = await provider.start();
    await flow.finish();
    expect(flow.token()).toBe("test-only");
    await expect(provider.run("disconnect")).rejects.toMatchObject({ status: 502 });
    expect(flow.token()).toBeUndefined();
    expect(await provider.run("disconnect")).toEqual({ status: "disconnected" });
    expect(remove.mock.calls).toEqual([["Bearer test-only"], ["Bearer test-only"]]);
    expect(flow.token()).toBeUndefined();
  } finally {
    provider.close();
  }
});

test("disconnect while the identity lookup is in flight revokes the late grant and denies replay", async () => {
  const lookup = Promise.withResolvers();
  const started = Promise.withResolvers();
  const remove = vi.fn(async () => new Response(null, { status: 204 }));
  const provider = fakeProvider(remove, () => {
    started.resolve();
    return lookup.promise;
  });
  try {
    const flow = await provider.start();
    const callback = flow.finish();
    await started.promise;
    await flow.finish();
    await provider.run("disconnect");
    lookup.resolve(Response.json({ id: "example_player" }));
    await callback;
    expect(flow.token()).toBeUndefined();
    expect(remove.mock.calls).toEqual([["Bearer test-only"]]);
    expect(provider.redirect).toHaveBeenLastCalledWith(
      303,
      expect.objectContaining({ Location: "/#games/denied" }),
    );
  } finally {
    provider.close();
  }
});

test("retries quarantined tokens even after a failed identity lookup and a closed browser", async () => {
  vi.useFakeTimers();
  const remove = vi
    .fn()
    .mockResolvedValueOnce(new Response(null, { status: 503 }))
    .mockResolvedValueOnce(new Response(null, { status: 401 }));
  const provider = fakeProvider(remove, async () => new Response(null, { status: 403 }));
  try {
    const flow = await provider.start();
    await flow.finish();
    expect(flow.token()).toBeUndefined();
    expect(remove).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(180000);
    expect(remove.mock.calls).toEqual([["Bearer test-only"], ["Bearer test-only"]]);
    expect(flow.token()).toBeUndefined();
  } finally {
    provider.close();
    vi.useRealTimers();
  }
});

test("parallel disconnects wait for the same provider confirmation", async () => {
  const deleting = Promise.withResolvers();
  const remove = vi.fn(() => deleting.promise);
  const provider = fakeProvider(remove);
  try {
    const flow = await provider.start();
    await flow.finish();
    const requests = [provider.run("disconnect"), provider.run("disconnect")];
    expect(flow.token()).toBeUndefined();
    deleting.resolve(new Response(null, { status: 503 }));
    for (const request of requests) await expect(request).rejects.toMatchObject({ status: 502 });
    expect(remove).toHaveBeenCalledTimes(1);
  } finally {
    provider.close();
  }
});
