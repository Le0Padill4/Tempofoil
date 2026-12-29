import { it, expect } from "vitest";
import { once } from "node:events";
import { createApp } from "../server/index.mjs";
it("the personal server excludes social and public sharing even on direct API access", async () => {
  const app = createApp({ dataDir: ":memory:" });
  try {
    app.listen(0, "127.0.0.1");
    await once(app, "listening");
    const origin = "http://127.0.0.1:" + app.address().port;
    for (const path of [
      "social/friends/list",
      "social/contests",
      "social/community",
      "shares",
      "shares/example",
    ]) {
      const r = await fetch(origin + "/api/" + path, { method: "POST", headers: { origin } });
      expect(r.status).toBe(404);
      expect(await r.json()).toEqual({ error: "unavailable" });
    }
  } finally {
    app.close();
  }
});
