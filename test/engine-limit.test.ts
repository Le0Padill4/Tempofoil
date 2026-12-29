import { Chess } from "chess.js";
import { test, expect, vi, afterEach } from "vitest";
import { Engine } from "../src/infrastructure/engine";
import { PRESETS } from "../src/domain/analysis";

afterEach(() => {
  vi.unstubAllGlobals();
});
for (const [device, limit] of [
  [{ hardwareConcurrency: 2 }, 1],
  [{ hardwareConcurrency: 8, deviceMemory: 4 }, 1],
  [{ hardwareConcurrency: 8, connection: { saveData: true } }, 1],
  [{}, 1],
  [{ hardwareConcurrency: 8, deviceMemory: 8 }, 2],
] as const) {
  test(
    "limits concurrent UCI work, cancels queued search and transfers capacity: " + JSON.stringify(device),
    async () => {
      vi.stubGlobal("navigator", device);
      const workers: number[] = [];
      // Hold each worker in its first UCI handshake. No synthetic chess scores.
      const tasks = [0, 1, 2, 3].map((n) => {
        const engine = new Engine(() => {
          workers.push(n);
          return { terminate() {}, postMessage() {} } as unknown as Worker;
        });
        const job = engine.position(new Chess().fen(), PRESETS.quick).catch((e: Error) => e.name);
        return { engine, job };
      });
      try {
        expect(workers).toEqual(limit === 1 ? [0] : [0, 1]);
        tasks[2].engine.dispose();
        expect(await tasks[2].job).toBe("AbortError");
        tasks[0].engine.dispose();
        expect(await tasks[0].job).toBe("AbortError");
        if (limit === 1) {
          expect(workers).toEqual([0, 1]);
          tasks[1].engine.dispose();
          await tasks[1].job;
        }
        expect(workers).toEqual([0, 1, 3]);
      } finally {
        for (const { engine } of tasks) engine.dispose();
        await Promise.all(tasks.map(({ job }) => job));
      }
    },
  );
}
