import { expect, it } from "vitest";
import { initial, migrate } from "../src/application/profile";
import { backupFile, readBackup } from "../src/infrastructure/storage";

it("normal export remains a JSON profile. New and legacy recovery copies restore", async () => {
  const p = initial("es");
  const wrapper = { revision: 8, data: p };
  for (const input of [p, wrapper]) {
    const result = await backupFile(input);
    expect(result.suffix).toBe(".json");
    expect(JSON.parse(await result.blob.text())).toEqual(p);
    expect(migrate(await readBackup(result.blob))).toEqual(p);
  }
  expect(migrate(await readBackup(new Blob([JSON.stringify(wrapper)])))).toEqual(p);
});

it("compresses large profiles and aborts decompression once the expanded budget is exceeded", async () => {
  const p = initial("en");
  p.study.history = Array.from({ length: 100 }, (_, at) => ({
    at,
    key: "p",
    correct: false,
    assisted: true,
    xp: 0,
    due: true,
  }));
  const cap = { file: 1024, expanded: 16000 };
  const result = await backupFile(p, cap);
  expect(result.suffix).toBe(".json.gz");
  expect(migrate(await readBackup(result.blob, cap))).toEqual(p);
  await expect(readBackup(result.blob, { ...cap, expanded: 1200 })).rejects.toThrow("backupLimit");
  const rescue = await backupFile(p, { ...cap, expanded: 1200 });
  expect(rescue.suffix).toBe(".recovery.json");
  expect(JSON.parse(await rescue.blob.text())).toEqual(p);
  await expect(readBackup(rescue.blob, cap)).rejects.toThrow("backupLimit");
});
it("rejects malformed JSON and truncated gzip files", async () => {
  await expect(readBackup(new Blob(["{}broken"]))).rejects.toThrow("corrupt");
  await expect(readBackup(new Blob([new Uint8Array([31, 139, 8])]))).rejects.toThrow("corrupt");
});
