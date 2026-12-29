import { useEffect, useEffectEvent, useRef, useState } from "react";
import { activeDelta } from "../application/duration";

// No wall-clock restoration. Time spent in a suspended document is never charged.
export function useStudyClock(
  enabled: boolean,
  seed: number,
  initialPause: boolean,
  save?: (seconds: number, paused: boolean) => void,
) {
  const elapsed = useRef(seed * 1000);
  const last = useRef(seed);
  const [seconds, show] = useState(seed);
  const [paused, setPaused] = useState(initialPause);
  const sampleNow = useRef<(() => void) | undefined>(undefined);
  const persist = useEffectEvent(() => {
    // Answers, pauses and the final index are checkpointed synchronously.
    // Effect cleanup must not write into the next day's (or replay's) queue.
    if (!enabled || paused) return;
    const s = Math.floor(elapsed.current / 1000);
    if (last.current === s) return;
    last.current = s;
    save?.(s, false);
  });
  useEffect(() => {
    if (!enabled || paused) return;
    let tick = performance.now(),
      input = tick,
      visible = !document.hidden;
    function sample() {
      const now = performance.now();
      elapsed.current += activeDelta(tick, now, input, visible);
      tick = now;
      const n = Math.floor(elapsed.current / 1000);
      show(n);
      if (n - last.current >= 10) persist();
    }
    sampleNow.current = sample;
    function interact() {
      sample();
      input = tick;
    }
    function hide() {
      sample();
      visible = false;
      persist();
    }
    function reveal() {
      sample();
      visible = !document.hidden;
      input = tick;
    }
    function visibility() {
      if (document.hidden) hide();
      else reveal();
    }
    const timer = setInterval(sample, 1000);
    const abort = new AbortController();
    const opts = { signal: abort.signal };
    document.addEventListener("pointerdown", interact, opts);
    document.addEventListener("keydown", interact, opts);
    document.addEventListener("visibilitychange", visibility, opts);
    window.addEventListener("pagehide", hide, opts);
    window.addEventListener("pageshow", reveal, opts);
    const route = location.hash;
    window.addEventListener(
      "hashchange",
      () => {
        if (location.hash !== route) hide();
      },
      opts,
    );
    return () => {
      abort.abort();
      clearInterval(timer);
      sampleNow.current = undefined;
      persist();
    };
  }, [enabled, paused]);
  function pause(value: boolean) {
    sampleNow.current?.();
    last.current = Math.floor(elapsed.current / 1000);
    setPaused(value);
    save?.(last.current, value);
  }
  return { seconds, paused, pause };
}
