import { it, expect, vi } from "vitest";
import { authorization } from "../server/provider-auth.mjs";
import { createHash } from "node:crypto";
const fixture = () => ({
  authorize: "https://provider.invalid/auth",
  redirect: "https://app.invalid/callback",
  client: "fixture",
  scope: "fixture",
  exchange: vi.fn(async () => ({ subject: "case-1", token: "ephemeral-fixture", expires: 999999 })),
  completed: vi.fn(async () => []),
  revoke: vi.fn(),
});
it("does not authenticate a public name, require or solicit an unapproved provider secret", () => {
  const auth = authorization();
  expect(auth.status("test")).toBe("unavailable");
  expect(() => auth.begin("test", true)).toThrow("unavailable");
  expect(() =>
    authorization({ ...fixture(), redirect: "http://app.invalid/callback" }).begin("test", true),
  ).toThrow("configuration");
});
it("binds PKCE to one consent, session and redirect and revokes switched accounts", async () => {
  const adapter = fixture(),
    auth = authorization(adapter, () => 100);
  expect(() => auth.begin("local", false)).toThrow("consent");
  const url = new URL(auth.begin("local", true)),
    state = url.searchParams.get("state");
  const payload = { state, code: "single-use-fixture" };
  await expect(auth.finish("other", payload)).rejects.toThrow("state");
  expect(await auth.finish("local", payload)).toEqual({ subject: "case-1" });
  expect(createHash("sha256").update(adapter.exchange.mock.calls[0][0].verifier).digest("base64url")).toBe(
    url.searchParams.get("code_challenge"),
  );
  await expect(auth.finish("local", payload)).rejects.toThrow("state");
  await expect(auth.importCompleted("local", false)).rejects.toThrow("consent");
  expect(await auth.importCompleted("local", true)).toEqual([]);
  await auth.forget("local");
  expect(adapter.revoke).toHaveBeenCalledTimes(1);
  expect(auth.status("local")).toBe("disconnected");
});
it("expires abandoned flows and drops revoked grants", async () => {
  let now = 0;
  const adapter = fixture(),
    auth = authorization(adapter, () => now);
  const callback = () => ({
    state: new URL(auth.begin("local", true)).searchParams.get("state"),
    code: "test",
  });
  const old = callback();
  now = 300001;
  await expect(auth.finish("local", old)).rejects.toThrow("expired");
  await auth.finish("local", callback());
  adapter.completed.mockRejectedValueOnce(Object.assign(Error("revoked"), { status: 401 }));
  await expect(auth.importCompleted("local", true)).rejects.toThrow("revoked");
  expect(auth.status("local")).toBe("disconnected");
});
