import { z } from "zod";

const snapshot = z.object({
  username: z.string().regex(/^[a-z0-9_-]{3,32}$/),
  revision: z.number().int().nonnegative(),
  data: z.unknown(),
});
export type AccountSnapshot = z.infer<typeof snapshot>;

async function request(route: string, method: string, data?: object) {
  try {
    const res = await fetch(`/api/${route}`, {
      method,
      headers: { "X-Tempofoil": "1", "Content-Type": "application/json" },
      credentials: "same-origin",
      cache: "no-store",
      redirect: "error",
      body: data ? JSON.stringify(data) : undefined,
      signal: AbortSignal.timeout(20000),
    });
    const body = await res.json();
    if (!res.ok) throw Error(body.error);
    return body;
  } catch (e) {
    if (
      e instanceof Error &&
      ["invalid", "credentials", "taken", "expired", "conflict", "tooLarge", "rate"].includes(e.message)
    )
      throw e;
    throw Error("unavailable");
  }
}
export const account = {
  async register(username: string, password: string) {
    return snapshot.parse(await request("register", "POST", { username, password }));
  },
  async login(username: string, password: string) {
    return snapshot.parse(await request("login", "POST", { username, password }));
  },
  async get() {
    return snapshot.parse(await request("account", "GET"));
  },
  async save(revision: number, data: unknown, username: string) {
    return snapshot.parse(await request("account", "PUT", { revision, data, username }));
  },
  async remove(password: string, username: string) {
    await request("account", "DELETE", { password, username });
  },
  async logout() {
    await request("logout", "POST");
  },
};
