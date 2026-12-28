import { useEffect, useEffectEvent } from "react";

// Never play through a lesson while the phone is locked. On return, leave
// a full interval to read the move again and cancel on review or navigation.
export function useAutoReply(turn: number, enabled: boolean, delay: number, reply: () => void) {
  const advance = useEffectEvent((expected: number) => {
    if (enabled && expected === turn && !document.hidden) reply();
  });
  useEffect(() => {
    if (!enabled) return;
    let timer: number | undefined;
    const href = location.href;
    const schedule = () => {
      clearTimeout(timer);
      if (document.hidden) return;
      timer = window.setTimeout(() => {
        if (location.href === href) advance(turn);
      }, delay);
    };
    schedule();
    document.addEventListener("visibilitychange", schedule);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", schedule);
    };
  }, [turn, enabled, delay]);
}
