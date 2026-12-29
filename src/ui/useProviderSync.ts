import { useEffect, useEffectEvent, useRef, useState, type RefObject } from "react";
import type { Profile } from "../application/profile";
import { pullFinished, updateLink, type RequestProfile } from "../application/provider-sync";
import { arrived, expectFinished, nextCheck } from "../application/post-game";
import { handle } from "../application/public-profiles";
import { mergeGames } from "../infrastructure/import";
import type { localStore } from "../infrastructure/storage";
type Result = Awaited<ReturnType<typeof pullFinished>>;
type State = {
  state: "idle" | "offline" | "checking" | "waiting" | "new" | "error" | "updated";
  count?: number;
  error?: string;
};
type Store = Awaited<ReturnType<typeof localStore>>;

export function useProviderSync(
  p: Profile,
  current: RefObject<Profile>,
  store: Partial<Store>,
  persist: (p: Profile) => Promise<void>,
  adopt: (p: Profile) => void,
  idle: () => boolean,
  enabled: boolean,
) {
  const [status, set] = useState<State>({ state: navigator.onLine ? "idle" : "offline" });
  const running = useRef<AbortController | null>(null);
  const channel = useRef<BroadcastChannel | null>(null);
  const retry = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const failures = useRef(0);
  const lastTrigger = useRef(0);
  const identity = p.sync && handle(p.sync);
  type Window = ReturnType<typeof expectFinished>;
  const intent = useRef<Window | undefined>(undefined);
  const [waiting, schedule] = useState<Window>();
  function watch(next?: Window) {
    intent.current = next;
    schedule(next);
  }
  function expectGame() {
    const profile = current.current;
    if (profile.sync?.provider !== "chess.com" || intent.current) return;
    clearTimeout(retry.current);
    if (navigator.onLine) set({ state: "checking" });
    watch(expectFinished(profile.games, profile.sync, Date.now()));
  }
  const follow = useEffectEvent(async () => {
    if (!idle()) return;
    try {
      await store.follow?.((next) => {
        if (!idle() || running.current) return false;
        adopt(next);
        return true;
      });
    } catch {
      set({ state: "error", error: "storage" });
    }
  });
  async function write(before: Profile, next: Profile) {
    if (current.current !== before) throw Error("changed");
    await persist(next);
    // Only publish a cursor after IndexedDB transaction completion. An intervening
    // edit has already queued its own snapshot. Retry against that fresh revision.
    if (current.current !== before) throw Error("changed");
    adopt(next);
    channel.current?.postMessage("saved");
  }
  const attempt = useEffectEvent(() => {
    void request().catch(() => {});
  });
  async function request(
    manual?: RequestProfile,
    signal?: AbortSignal,
    onProgress?: (n: number) => void,
  ): Promise<Result> {
    const sync = current.current.sync;
    const desired = manual ?? sync;
    if (
      !desired ||
      (!manual && (!enabled || !sync?.auto || sync.provider !== "chess.com" || document.hidden))
    )
      throw Error("cancelled");
    if (running.current) throw Error("busy");
    if (!navigator.onLine) {
      set({ state: "offline" });
      throw Error("offline");
    }
    if (!manual && (intent.current || Date.now() - lastTrigger.current < 1500)) throw Error("busy");
    clearTimeout(retry.current);
    const controller = new AbortController();
    const cancel = () => controller.abort();
    signal?.throwIfAborted();
    signal?.addEventListener("abort", cancel, { once: true });
    running.current = controller;
    lastTrigger.current = Date.now();
    set({ state: "checking" });
    const { provider, username, limit } = desired;
    const linked = sync?.provider === provider && sync.username === username;
    if (!linked && intent.current) watch();
    let refreshAt = 0;
    const data = { provider, username, limit, auto: provider === "chess.com" && !!desired.auto };
    async function work() {
      const { importGames, providerRetryAt, archiveRefreshAt } = await import("../infrastructure/providers");
      if (Math.max(linked ? (sync.retryAt ?? 0) : 0, providerRetryAt(provider)) > Date.now())
        throw Error("rate");
      const result = await pullFinished(data, {
        read: () => current.current,
        write,
        merge: mergeGames,
        signal: controller.signal,
        now: Date.now,
        fetch: (since, known) =>
          importGames(provider, username, {
            limit,
            since,
            historySince: linked ? sync.historySince : undefined,
            known,
            signal: controller.signal,
            onProgress,
          }),
      });
      failures.current = 0;
      if (intent.current && linked) {
        if (arrived(intent.current, current.current.games, sync)) watch();
        else refreshAt = archiveRefreshAt(username, Date.now());
      }
      set(
        result.incomplete
          ? { state: "error", error: result.issues[0] }
          : result.added
            ? { state: "new", count: result.added }
            : { state: result.updated ? "updated" : "waiting" },
      );
      return result;
    }
    try {
      if (navigator.locks)
        return await navigator.locks.request("tempofoil:provider-session", { ifAvailable: true }, (lock) => {
          if (!lock) throw Error("busy");
          return work();
        });
      return await work();
    } catch (error) {
      const code = controller.signal.aborted
        ? "cancelled"
        : error instanceof Error
          ? error.message
          : "unavailable";
      set({
        state: !navigator.onLine ? "offline" : code === "cancelled" || code === "busy" ? "idle" : "error",
        error: code,
      });
      const active = current.current;
      if (linked && sync === active.sync && ["unavailable", "rate", "timeout"].includes(code)) {
        const { providerRetryAt } = await import("../infrastructure/providers");
        const delay = Math.min(300000, 5000 * 2 ** Math.min(6, failures.current++));
        const retryAt = Math.max(
          providerRetryAt(provider),
          sync.retryAt ?? 0,
          code === "rate" ? Date.now() + 60000 : 0,
        );
        await write(active, {
          ...active,
          ...updateLink(active, { ...sync, checkedAt: Date.now(), retryAt }),
        });
        refreshAt = retryAt;
        if (!intent.current && sync.auto && failures.current < 5)
          retry.current = setTimeout(attempt, Math.max(delay, Math.min(2147483000, retryAt - Date.now())));
      }
      if (code === "cancelled" && navigator.onLine) watch();
      throw error;
    } finally {
      signal?.removeEventListener("abort", cancel);
      lastTrigger.current = Date.now();
      running.current = null;
      const pending = intent.current;
      if (pending && linked && pending.user === handle(sync))
        watch(nextCheck(pending, Date.now(), Math.max(refreshAt, current.current.sync?.retryAt ?? 0)));
    }
  }
  const recheck = useEffectEvent(async (pending: Window) => {
    if (intent.current !== pending) return;
    if (Date.now() >= pending.until) {
      if (!running.current) set((s) => (s.state === "checking" ? { state: "idle" } : s));
      watch();
      return;
    }
    if (document.hidden || !navigator.onLine || running.current) return;
    await follow();
    const { sync, games } = current.current;
    if (intent.current !== pending || document.hidden || running.current) return;
    if (!sync || handle(sync) !== pending.user) {
      watch();
      return;
    }
    if (arrived(pending, games, sync)) {
      watch();
      set({ state: "new", count: 1 });
      return;
    }
    await request(sync).catch(() => {});
  });
  useEffect(() => {
    if (!waiting) return;
    if (waiting.user !== identity) {
      intent.current = undefined;
      schedule(undefined);
      return;
    }
    let timer: ReturnType<typeof setTimeout>;
    const wake = () => {
      clearTimeout(timer);
      if (!document.hidden) {
        const at = navigator.onLine ? waiting.at : waiting.until;
        timer = setTimeout(() => void recheck(waiting), Math.max(0, at - Date.now()));
      }
    };
    wake();
    document.addEventListener("visibilitychange", wake);
    window.addEventListener("online", wake);
    window.addEventListener("pageshow", wake);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", wake);
      window.removeEventListener("online", wake);
      window.removeEventListener("pageshow", wake);
    };
  }, [waiting, identity]);
  const active = enabled && p.sync?.provider === "chess.com" && p.sync.auto;
  useEffect(() => {
    if (!enabled) return;
    const bus =
      typeof BroadcastChannel !== "undefined"
        ? new BroadcastChannel("tempofoil:provider-commits")
        : undefined;
    channel.current = bus ?? null;
    if (bus)
      bus.onmessage = () => {
        setTimeout(() => void follow(), 120);
      };
    return () => {
      bus?.close();
      channel.current = null;
      running.current?.abort();
      clearTimeout(retry.current);
    };
  }, [enabled]);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const wake = () => {
      clearTimeout(timer);
      if (!navigator.onLine) {
        set({ state: "offline" });
        running.current?.abort();
        return;
      }
      if (document.hidden) return;
      set((s) => (s.state === "offline" ? { state: "idle" } : s));
      if (!active) return;
      timer = setTimeout(async () => {
        await follow();
        attempt();
      }, 280);
    };
    const online = () => {
      lastTrigger.current = 0;
      wake();
    };
    if (active && identity) wake();
    document.addEventListener("visibilitychange", wake);
    window.addEventListener("pageshow", wake);
    window.addEventListener("focus", wake);
    window.addEventListener("online", online);
    window.addEventListener("offline", wake);
    return () => {
      clearTimeout(timer);
      clearTimeout(retry.current);
      document.removeEventListener("visibilitychange", wake);
      window.removeEventListener("pageshow", wake);
      window.removeEventListener("focus", wake);
      window.removeEventListener("online", online);
      window.removeEventListener("offline", wake);
    };
  }, [active, identity]);
  return {
    request,
    status: { ...status, expecting: !!waiting, nextCheckAt: waiting?.at },
    expectGame,
    stopWaiting: () => watch(),
    announce: () => channel.current?.postMessage("saved"),
    cancel: () => {
      watch();
      clearTimeout(retry.current);
      running.current?.abort();
    },
  };
}
export type ProviderController = ReturnType<typeof useProviderSync>;
