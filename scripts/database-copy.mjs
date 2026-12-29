import { backup, DatabaseSync } from "node:sqlite";
import { mkdir, open, chmod, lstat } from "node:fs/promises";
import { dirname, resolve } from "node:path";

function verify(db) {
  if (
    !["1", "2"].includes(String(db.prepare("PRAGMA user_version").get().user_version)) ||
    db.prepare("PRAGMA integrity_check").get().integrity_check !== "ok" ||
    db.prepare("PRAGMA foreign_key_check").get()
  )
    throw Error("Incompatible database");
  db.prepare("SELECT username,salt,verifier,revision,snapshot FROM users LIMIT 0").get();
}

export async function copy(mode, dir, archive) {
  if (!["backup", "restore"].includes(mode) || !dir || dir === ":memory:" || !archive)
    throw Error("Expected backup|restore, DATA_DIR and an archive file");
  const primary = resolve(dir, "tempofoil.sqlite");
  const [source, destination] = mode === "backup" ? [primary, resolve(archive)] : [resolve(archive), primary];
  if (!(await lstat(source)).isFile()) throw Error("Expected a regular file");
  const input = new DatabaseSync(source, { readOnly: true });
  try {
    verify(input);
    await mkdir(dirname(destination), { recursive: true, mode: 0o700 });
    // Exclusive creation, including on restore. No live database is replaced.
    await (await open(destination, "wx", 0o600)).close();
    await backup(input, destination);
    await chmod(destination, 0o600);
    const output = new DatabaseSync(destination);
    try {
      verify(output);
      if (mode === "restore") {
        output.exec("DELETE FROM sessions");
        if (output.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='recovery'").get())
          output.exec("DELETE FROM recovery");
      }
    } finally {
      output.close();
    }
  } finally {
    input.close();
  }
}
if (import.meta.main) {
  process.umask(0o077);
  await copy(process.argv[2], process.env.DATA_DIR, process.argv[3]);
  console.log("Verified isolated database copy.");
}
