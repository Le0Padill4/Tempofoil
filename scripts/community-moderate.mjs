import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { moderate } from "../server/community-moderation.mjs";

process.umask(0o077);
const file = resolve(process.env.DATA_DIR || "data", "tempofoil.sqlite");
if (!existsSync(file)) throw Error("Set DATA_DIR to an initialized Tempofoil database directory.");
const db = new DatabaseSync(file);
try {
  db.exec("PRAGMA foreign_keys=ON; PRAGMA busy_timeout=3000;");
  const [, , action = "queue", id] = process.argv;
  console.log(JSON.stringify(moderate(db, action, id), null, 2));
} finally {
  db.close();
}
