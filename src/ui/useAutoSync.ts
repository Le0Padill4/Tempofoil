import { useCallback, useEffectEvent, useEffect, useRef, useState, type RefObject } from "react";
import type { Profile } from "../application/profile";
import type { SyncCheckpoint } from "../application/automatic-sync";
import { account, prepareSync } from "../infrastructure/account";
import type { localStore } from "../infrastructure/storage";

export type AutoStatus =
  | "off"
  | "pending"
  | "running"
  | "offline"
  | "retry"
  | "conflict"
  | "synced"
  | "expired"
  | "storage"
  | "tooLarge";
type Local = Awaited<ReturnType<typeof localStore>>;
const accounts = import.meta.env.VITE_DEVICE_DEMO !== "1";
const eventName = "tempofoil:sync-link";
type Info = Omit<SyncCheckpoint, "baseline">;
function info(link?: SyncCheckpoint): Info | undefined {
  if (!link) return;
  return {
    version: 1,
    token: link.token,
    username: link.username,
    last: link.last,
    local: link.local,
    remote: link.remote,
  };
}
export function useAutoSync(
  p: Profile,
  current: RefObject<Profile>,
  replace: (next: Profile) => void,
  blocked: boolean,
  store: Partial<Local>,
) {
  const [link, setLink] = useState<Info>();
  const [status, setStatus] = useState<AutoStatus>("off");
  const [pulse, bump] = useState(0);
  const epoch = useRef(0);
  const modern = accounts && !!store.automatic && !!globalThis.crypto?.subtle;
  const slot = store.automatic;
  const refresh = useCallback(() => bump(Date.now()), []);
  const apply = useEffectEvent(replace);
  async function toggle(username?: string) {
    if (!slot || !modern) return;
    ++epoch.current;
    const next = await slot.link(username);
    setLink(info(next));
    setStatus(next ? "pending" : "off");
    window.dispatchEvent(new Event(eventName));
  }
  useEffect(() => {
    if (!modern || !slot) return;
    let active = true;
    const reload = () => {
      void slot
        .read()
        .then((next) => {
          if (!active) return;
          setLink(info(next));
          setStatus(next ? "pending" : "off");
        })
        .catch(() => {
          if (active) setStatus("storage");
        });
    };
    reload();
    window.addEventListener(eventName, reload);
    return () => {
      active = false;
      window.removeEventListener(eventName, reload);
    };
  }, [slot, modern]);
  useEffect(() => {
    if (!link || !modern || !slot) return;
    const token = ++epoch.current;
    if (blocked) {
      if (link.local !== slot.revision) setStatus("pending");
      return;
    }
    const controller = new AbortController();
    const valid = () => epoch.current === token && !controller.signal.aborted && current.current === p;
    let timer: number;
    const schedule = (delay: number) => {
      if (!valid()) return;
      window.clearTimeout(timer);
      timer = window.setTimeout(refresh, delay);
    };
    const run = async () => {
      if (!valid()) return;
      if (!navigator.onLine) {
        setStatus("offline");
        return;
      }
      if (document.visibilityState === "hidden") {
        setStatus("pending");
        return;
      }
      setStatus("running");
      try {
        const meta = await slot.read();
        if (!valid()) return;
        if (meta?.token !== link?.token || !meta) {
          setLink(info(meta));
          setStatus(meta ? "pending" : "off");
          return;
        }
        const local = slot.revision;
        const check = async () => {
          if (!valid()) throw Error("changed");
          await slot.checkpoint({ ...meta, local }, false);
          if (!valid()) throw Error("changed");
        };
        if (meta.local === local && meta.remote !== undefined) {
          const head = await account.revision();
          if (head.username !== meta.username) throw Error("expired");
          if (head.revision === meta.remote) {
            if (valid()) {
              setStatus("synced");
              schedule(45000);
            }
            return;
          }
        }
        const latest = await account.get();
        if (latest.username !== meta.username) throw Error("expired");
        if (latest.revision < (meta.remote ?? 0)) throw Error("diverged");
        await check();
        const result = await prepareSync(
          {
            device: p,
            server: latest.data as Profile | null,
            prefer: "server",
            automatic: { baseline: meta.baseline },
          },
          controller.signal,
        );
        await check();
        const plan = result.automatic;
        if (!plan) throw Error("diverged");
        let remote = latest.revision;
        if (plan.serverChanged) {
          const saved = latest.data
            ? await account.patch(remote, result.patch, meta.username)
            : await account.save(remote, result.merged, meta.username);
          if (saved.revision !== remote + 1 || saved.username !== meta.username) throw Error("conflict");
          remote = saved.revision;
        }
        await check();
        // Local replacement already uses the app's serialized IndexedDB writer.
        // Acknowledge only on the next pass after that write succeeds. A crash
        // during either leg leaves the old checkpoint intact for safe retry.
        if (plan.deviceChanged) {
          setStatus("pending");
          apply(result.merged);
          return;
        }
        const next = { ...meta, local, remote, last: Date.now(), baseline: plan.baseline };
        await slot.checkpoint(next, true);
        if (!valid()) return;
        setLink(info(next));
        setStatus("synced");
        schedule(45000);
      } catch (err) {
        if (!valid()) return;
        const message = err instanceof Error ? err.message : "";
        if (message === "expired") {
          setStatus("expired");
          return;
        }
        if (message === "tooLarge") {
          setStatus("tooLarge");
          return;
        }
        if (["reviewConflict", "lineConflict", "diverged", "corrupt", "invalid"].includes(message)) {
          setStatus("conflict");
          return;
        }
        if (err instanceof DOMException) {
          setStatus("storage");
          return;
        }
        setStatus(navigator.onLine ? "retry" : "offline");
        schedule(message === "rate" ? 65000 : message === "conflict" ? 2500 : 15000);
      }
    };
    const wake = () => {
      if (document.visibilityState !== "hidden") refresh();
    };
    window.addEventListener("online", wake);
    window.addEventListener("offline", wake);
    document.addEventListener("visibilitychange", wake);
    timer = window.setTimeout(
      () => void run(),
      Date.now() - pulse < 150 || link.local === slot.revision ? 250 : 1250,
    );
    return () => {
      controller.abort();
      window.clearTimeout(timer);
      window.removeEventListener("online", wake);
      window.removeEventListener("offline", wake);
      document.removeEventListener("visibilitychange", wake);
    };
  }, [link, p, blocked, slot, modern, pulse, current, refresh]);
  return {
    enabled: !!link,
    status,
    modern,
    last: link?.last,
    revision: link?.remote,
    username: link?.username,
    toggle,
    refresh,
  };
}
export type AutoSync = ReturnType<typeof useAutoSync>;
