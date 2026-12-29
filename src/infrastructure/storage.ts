import type { SyncCheckpoint } from "../application/automatic-sync";
import { openDB } from "idb";
import { type Profile, initial, migrate } from "../application/profile";
import type { Lang } from "../domain/courses";

export async function localStore(lang: Lang) {
  const db = await openDB("tempofoil", 1, {
    upgrade(d) {
      d.createObjectStore("profiles");
    },
  });
  const entry = await db.get("profiles", "local");
  let revision: number = entry?.revision ?? 0;
  const profile = entry ? migrate(entry.data) : initial(lang);
  async function save(next: Profile) {
    const tx = db.transaction("profiles", "readwrite");
    const current = await tx.store.get("local");
    if ((current?.revision ?? 0) !== revision) throw Error("conflict");
    await tx.store.put({ data: next, revision: revision + 1 }, "local");
    await tx.done;
    revision++;
  }
  // The durable outbox is the existing local snapshot and its local revision.
  // When the acknowledged revision trails it, the next job must send a delta.
  // Keep consent out of portable backups and never persist a cookie or password.
  const autoKey = "sync-v1";
  const automatic = {
    get revision() {
      return revision;
    },
    async read(): Promise<SyncCheckpoint | undefined> {
      return db.get("profiles", autoKey);
    },
    async link(username?: string): Promise<SyncCheckpoint | undefined> {
      if (!username) {
        await db.delete("profiles", autoKey);
        return;
      }
      const fresh: SyncCheckpoint = { version: 1, username, token: crypto.randomUUID() };
      await db.put("profiles", fresh, autoKey);
      return fresh;
    },
    async checkpoint(next: SyncCheckpoint, write: boolean) {
      const tx = db.transaction("profiles", "readwrite");
      const [current, link] = await Promise.all([tx.store.get("local"), tx.store.get(autoKey)]);
      if (
        link?.token !== next.token ||
        link.username !== next.username ||
        (current?.revision ?? 0) !== next.local ||
        next.local !== revision
      )
        throw Error("changed");
      if (write) await tx.store.put(next, autoKey);
      await tx.done;
    },
  };
  let writes = Promise.resolve();
  return {
    profile,
    // Adopt a committed snapshot only in an idle tab. Never acknowledge a newer
    // revision while a local edit is in flight or a conflict awaits recovery.
    async follow(accept: (profile: Profile) => boolean) {
      const start = revision;
      const entry = await db.get("profiles", "local");
      if (!entry || entry.revision <= start || start !== revision) return;
      const next = migrate(entry.data);
      if (accept(next)) revision = entry.revision;
    },
    automatic,
    fresh: !entry,
    save: (p: Profile) => {
      writes = writes.catch(() => {}).then(() => save(p));
      return writes;
    },
    close: () => db.close(),
  };
}
// Serialized only on explicit transfer or destructive actions, never on save or render.
const limits = { file: 50 * 1024 * 1024, expanded: 128 * 1024 * 1024 };
export function profilePayload(data: unknown) {
  // Older recovery files contained the IndexedDB wrapper instead of the profile itself.
  if (
    data &&
    typeof data === "object" &&
    !("version" in data) &&
    "revision" in data &&
    "data" in data &&
    Number.isSafeInteger(data.revision)
  )
    return data.data;
  return data;
}
function jsonBlob(data: unknown) {
  const text = JSON.stringify(data);
  if (!text) throw Error("corrupt");
  return new Blob([text], { type: "application/json" });
}
export function largeProfile(profile: Profile) {
  try {
    return jsonBlob(profile).size > limits.file;
  } catch {
    return true;
  }
}
export async function backupFile(data: unknown, cap = limits) {
  const raw = jsonBlob(profilePayload(data));
  if (raw.size <= cap.file) return { blob: raw, suffix: ".json" };
  if (
    raw.size <= cap.expanded &&
    typeof CompressionStream !== "undefined" &&
    typeof DecompressionStream !== "undefined"
  ) {
    try {
      const zipped = await new Response(raw.stream().pipeThrough(new CompressionStream("gzip"))).blob();
      if (zipped.size <= cap.file) return { blob: zipped, suffix: ".json.gz" };
    } catch {
      /* Keep the lossless original if the device runs out of compression resources. */
    }
  }
  return { blob: raw, suffix: ".recovery.json" };
}
export async function readBackup(file: Blob, cap = limits) {
  if (file.size > cap.file) throw Error("backupLimit");
  try {
    const [a, b] = new Uint8Array(await file.slice(0, 2).arrayBuffer());
    let json = file;
    if (a === 31 && b === 139) {
      if (typeof DecompressionStream === "undefined") throw Error("gzip");
      let size = 0;
      const bounded = new TransformStream<Uint8Array, Uint8Array>({
        transform(chunk, controller) {
          size += chunk.byteLength;
          if (size > cap.expanded) throw Error("backupLimit");
          controller.enqueue(chunk);
        },
      });
      json = await new Response(
        file.stream().pipeThrough(new DecompressionStream("gzip")).pipeThrough(bounded),
      ).blob();
    }
    const text = new TextDecoder("utf-8", { fatal: true }).decode(await json.arrayBuffer());
    return profilePayload(JSON.parse(text));
  } catch (e) {
    if (e instanceof Error && ["backupLimit", "gzip"].includes(e.message)) throw e;
    throw Error("corrupt");
  }
}
export async function download(data: unknown) {
  const es =
    data && typeof data === "object" && "lang" in data
      ? data.lang === "es"
      : navigator.language.startsWith("es");
  try {
    const { blob, suffix } = await backupFile(data);
    if (suffix === ".recovery.json")
      alert(
        es
          ? "Solo se puede descargar una copia de rescate sin comprimir. El restaurador no admite este tamaño. Conserva tus datos locales hasta verificar la recuperación en otro equipo."
          : "Only a raw recovery copy is available. It exceeds the restore limit. Keep your local data until you verify recovery on another computer.",
      );
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `tempofoil-${new Date().toISOString().slice(0, 10)}${suffix}`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  } catch {
    alert(
      es
        ? "No se pudo exportar. Conserva tus datos locales y libera memoria antes de reintentar."
        : "Export failed. Keep your local data and free memory before retrying.",
    );
  }
}
export async function recovery() {
  try {
    const db = await openDB("tempofoil");
    try {
      await download(profilePayload(await db.get("profiles", "local")));
    } finally {
      db.close();
    }
  } catch {
    alert(
      navigator.language.startsWith("es")
        ? "No se pudo leer el almacenamiento local. No borres los datos del navegador."
        : "Could not read local storage. Keep your browser data intact.",
    );
  }
}
