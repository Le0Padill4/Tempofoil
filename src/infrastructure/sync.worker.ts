import { mergeProfiles, syncPatch, type SettingsSource } from "../application/sync";
import type { Profile } from "../application/profile";

export type SyncJob = { device: Profile; server: Profile; prefer: SettingsSource };
export type SyncResult = { merged: Profile; patch: ReturnType<typeof syncPatch> };
self.onmessage = ({ data: { device, server, prefer } }: MessageEvent<SyncJob>) => {
  try {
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
