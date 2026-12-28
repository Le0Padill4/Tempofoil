import { mergeProfiles, syncPatch, type SettingsSource } from "../application/sync";
import { automaticPlan, type Baseline } from "../application/automatic-sync";
import type { Profile } from "../application/profile";

export type SyncJob = {
  device: Profile;
  server: Profile | null;
  prefer: SettingsSource;
  automatic?: { baseline?: Baseline };
};
export type SyncResult = {
  merged: Profile;
  patch: ReturnType<typeof syncPatch>;
  automatic?: Awaited<ReturnType<typeof automaticPlan>>["automatic"];
};
self.onmessage = async ({ data: { device, server, prefer, automatic } }: MessageEvent<SyncJob>) => {
  try {
    if (automatic) {
      self.postMessage(await automaticPlan(device, server, automatic.baseline));
      return;
    }
    if (!server) throw Error("corrupt");
    const merged = mergeProfiles(device, server, prefer);
    const result: SyncResult = { merged, patch: syncPatch(server, merged) };
    self.postMessage(result);
  } catch (e) {
    self.postMessage({
      error:
        e instanceof Error && ["lineConflict", "reviewConflict", "diverged"].includes(e.message)
          ? e.message
          : "corrupt",
    });
  }
};
