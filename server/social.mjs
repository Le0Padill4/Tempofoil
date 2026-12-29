import { relations } from "./relations.mjs";
import { community } from "./community.mjs";
import { contests } from "./contests.mjs";
import { AccountError } from "./http-error.mjs";

// All handlers run synchronously inside the transaction. Authentication is
// checked after consuming the upload, including on long mobile connections.
export function atomic(db, work) {
  db.exec("BEGIN IMMEDIATE");
  try {
    const result = work();
    if (result?.then) throw Error("Async transaction");
    db.exec("COMMIT");
    return result;
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}

export function social(db, readJson, policy) {
  const services = atomic(db, () => {
    db.exec(`CREATE TABLE IF NOT EXISTS recovery (
      user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
      digest BLOB NOT NULL CHECK(length(digest)=32)
    ) STRICT;`);
    const routes = { friends: relations(db), community: community(db), contests: contests(db, policy) };
    db.exec("PRAGMA user_version=2");
    return routes;
  });
  return async (req, path, actor) => {
    const match = /^\/api\/social\/(friends|community|contests)\/([a-z][a-z0-9-]{0,39})$/.exec(path);
    if (req.method !== "POST" || !match) throw new AccountError(404, "missing");
    const [, section, operation] = match;
    const input = await readJson(req, section === "community" ? 128 * 1024 : 16 * 1024);
    return atomic(db, () => {
      const user = actor() ?? null;
      const expected = req.headers["x-tempofoil-account"];
      if (expected !== user?.username || (!user && section !== "community"))
        throw new AccountError(401, "expired");
      return services[section](operation, input, user);
    });
  };
}
