import { sessionChanged } from "./session-events";
import { z } from "zod";

const snapshot = z.object({
  username: z.string().regex(/^[a-z0-9_-]{3,32}$/),
  revision: z.number().int().nonnegative(),
  data: z.unknown(),
});
export type AccountSnapshot = z.infer<typeof snapshot>;

async function request(route: string, method: string, data?: object, actingAs?: string) {
  try {
    const res = await fetch(`/api/${route}`, {
      method,
      headers: {
        ...(actingAs ? { "X-Tempofoil-Account": actingAs } : {}),
        "X-Tempofoil": "1",
        "Content-Type": "application/json",
      },
      credentials: "same-origin",
      cache: "no-store",
      redirect: "error",
      body: data ? JSON.stringify(data) : undefined,
      signal: AbortSignal.timeout(20000),
    });
    const body = await res.json();
    if (!res.ok) throw Error(body.error);
    if (["login", "register", "logout", "recover", "account/revoke"].includes(route) || method === "DELETE")
      sessionChanged();
    return body;
  } catch (e) {
    if (
      e instanceof Error &&
      [
        "invalid",
        "credentials",
        "taken",
        "expired",
        "conflict",
        "tooLarge",
        "rate",
        "missing",
        "forbidden",
        "duplicate",
        "closed",
        "disabled",
      ].includes(e.message)
    )
      throw e;
    throw Error("unavailable");
  }
}
export const account = {
  async social(
    group: "friends" | "community" | "contests",
    op: string,
    body: object,
    username?: string,
  ): Promise<unknown> {
    if (!/^[a-z][a-z0-9-]{0,39}$/.test(op)) throw Error("invalid");
    return request(`social/${group}/${op}`, "POST", body, username);
  },
  async archive(username: string) {
    const result = await request("account/export", "GET", undefined, username);
    if (result?.format !== "tempofoil-account-v2" || result.username !== username) throw Error("conflict");
    return result;
  },
  async code(username: string, password: string) {
    return z
      .object({ code: z.string().length(32) })
      .parse(await request("account/code", "POST", { username, password }));
  },
  async recover(username: string, password: string, code: string) {
    return z
      .object({ ok: z.literal(true) })
      .parse(await request("recover", "POST", { username, password, code }));
  },
  async register(username: string, password: string) {
    return snapshot.parse(await request("register", "POST", { username, password }));
  },
  async login(username: string, password: string) {
    return snapshot.parse(await request("login", "POST", { username, password }));
  },
  async revision() {
    return snapshot.omit({ data: true }).parse(await request("account/revision", "GET"));
  },
  async get() {
    return snapshot.parse(await request("account", "GET"));
  },
  async save(revision: number, data: unknown, username: string) {
    return snapshot.parse(await request("account", "PUT", { revision, data, username }));
  },
  async patch(revision: number, patch: SyncResult["patch"], username: string) {
    const result = snapshot
      .omit({ data: true })
      .parse(await request("account", "PATCH", { username, revision, patch }));
    if (result.username !== username || result.revision !== revision + 1) throw Error("conflict");
    return result;
  },
  async revoke(username: string) {
    return z
      .object({ revoked: z.int().nonnegative() })
      .parse(await request("account/revoke", "POST", { username }));
  },
  async remove(password: string, username: string) {
    await request("account", "DELETE", { password, username });
  },
  async logout(username: string) {
    await request("logout", "POST", undefined, username);
  },
};

import type { SyncJob, SyncResult } from "./sync.worker";

export function prepareSync(job: SyncJob, signal: AbortSignal) {
  const worker = new Worker(new URL("./sync.worker.ts", import.meta.url), { type: "module" });
  return new Promise<SyncResult>((resolve, reject) => {
    if (signal.aborted) return reject(signal.reason);
    signal.addEventListener("abort", () => reject(signal.reason), { once: true });
    worker.onmessage = ({ data }) => (data.error ? reject(Error(data.error)) : resolve(data));
    worker.onerror = () => reject(Error("unavailable"));
    worker.postMessage(job);
  }).finally(() => worker.terminate());
}
