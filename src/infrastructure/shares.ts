import { z } from "zod";
import {
  published,
  readOnly,
  shareIndex,
  shareToken,
  type SharedStudy,
  type ShareMeta,
} from "../domain/share";

async function request(path: string, method: string, data?: unknown) {
  if (import.meta.env.VITE_DEVICE_DEMO === "1") throw Error("unavailable");
  const response = await fetch("/api/shares" + path, {
    method,
    headers: { "X-Tempofoil": "1", "Content-Type": "application/json" },
    body: data ? JSON.stringify(data) : undefined,
    credentials: path === "/read" ? "omit" : "same-origin",
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(12000),
  });
  if (!response.ok)
    throw Error(
      (
        { 401: "expired", 404: "missing", 409: "conflict", 413: "tooLarge", 429: "rate" } as Record<
          number,
          string
        >
      )[response.status] ?? "unavailable",
    );
  return response.json();
}
const owner = (username: string, { id, version }: ShareMeta) => ({ username, id, version });
export const shares = {
  async list() {
    return shareIndex.parse(await request("", "GET"));
  },
  async read(token: string) {
    return readOnly.parse(await request("/read", "POST", { token: shareToken.parse(token) }));
  },
  async save(username: string, data: SharedStudy, old?: ShareMeta) {
    return published.parse(
      await request("", old ? "PUT" : "POST", old ? { ...owner(username, old), data } : { username, data }),
    );
  },
  async rotate(username: string, old: ShareMeta) {
    return published.parse(await request("/rotate", "POST", owner(username, old)));
  },
  async revoke(username: string, old: ShareMeta) {
    return z.strictObject({ ok: z.literal(true) }).parse(await request("", "DELETE", owner(username, old)));
  },
};
