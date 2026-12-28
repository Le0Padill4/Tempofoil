import { useEffect, useRef, useState } from "react";
import { activeDelta } from "../application/duration";
export function useStudyClock(enabled: boolean, seed: number) {
  const elapsed = useRef(seed * 1000);
  const [seconds, show] = useState(seed);
  const [paused, pause] = useState(false);
  useEffect(() => {
    if (!enabled || paused) return;
    let tick = performance.now(),
      input = tick,
      visible = !document.hidden;
    function sample() {
      const now = performance.now();
      elapsed.current += activeDelta(tick, now, input, visible);
      tick = now;
      show(Math.floor(elapsed.current / 1000));
    }
    function interact() {
      sample();
      input = tick;
    }
    function visibility() {
      sample();
      visible = !document.hidden;
      input = tick;
    }
    const timer = setInterval(sample, 1000);
    document.addEventListener("pointerdown", interact);
    document.addEventListener("keydown", interact);
    document.addEventListener("visibilitychange", visibility);
    return () => {
      clearInterval(timer);
      document.removeEventListener("pointerdown", interact);
      document.removeEventListener("keydown", interact);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, [enabled, paused]);
  return { seconds, paused, pause };
}
