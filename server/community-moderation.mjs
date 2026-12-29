import { shareId } from "../src/domain/share.ts";

// Accessible only to an operator with access to the SQLite file. Never exposed via HTTP.
export function moderate(db, action, id) {
  if (action === "queue")
    return db
      .prepare(`SELECT p.id, json_extract(p.payload,'$.title') AS title, p.hidden,
      r.reason, count(*) AS reports, min(r.created) AS firstReport
      FROM community_reports r JOIN community_posts p ON p.id=r.post
      WHERE r.handled=0 AND p.payload IS NOT NULL GROUP BY p.id,r.reason ORDER BY firstReport`)
      .all();
  if (!["view", "dismiss", "hide", "restore"].includes(action) || !shareId.safeParse(id).success)
    throw Error("Use queue, view ID, dismiss ID, hide ID or restore ID.");
  db.exec("BEGIN IMMEDIATE");
  try {
    const row = db
      .prepare("SELECT hidden,payload FROM community_posts WHERE id=? AND payload IS NOT NULL")
      .get(id);
    if (!row) throw Error("Unknown or revoked study.");
    if (action === "hide" || action === "restore")
      db.prepare("UPDATE community_posts SET hidden=? WHERE id=?").run(Number(action === "hide"), id);
    if (action === "hide" || action === "dismiss")
      db.prepare("UPDATE community_reports SET handled=1 WHERE post=?").run(id);
    db.exec("COMMIT");
    return action === "view" ? { hidden: !!row.hidden, study: JSON.parse(row.payload) } : { id, action };
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}
