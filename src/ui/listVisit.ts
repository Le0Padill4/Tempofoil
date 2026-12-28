import { useLayoutEffect, useRef, useState } from "react";
import { type Filters, initialFilters } from "../domain/insights";

// Kept in the app shell, never in a profile or URL. A new tab starts with its own filters.
export type HistoryOrder = "recent" | "earliest" | "pending" | "accuracy";
export interface Visit {
  order?: HistoryOrder;
  filters?: Filters;
  visible?: number;
  pgn?: boolean;
  historyFirst?: boolean;
  offset?: number;
  open?: number[];
  trigger?: number;
}

export function useVisit(visit: Visit) {
  const [filters, setFilters] = useState(visit.filters ?? initialFilters);
  const root = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = root.current;
    if (!el || visit.offset === undefined) return;
    const details = el.querySelectorAll("details");
    for (const i of visit.open ?? []) if (details[i]) details[i].open = true;
    const target = visit.offset;
    let second = 0;
    const id = requestAnimationFrame(() => {
      window.scrollTo(0, target);
      second = requestAnimationFrame(() => {
        if (visit.trigger !== undefined)
          el.querySelectorAll("button")[visit.trigger]?.focus({ preventScroll: true });
        window.scrollTo(0, target);
        visit.offset = undefined;
      });
    });
    return () => {
      cancelAnimationFrame(id);
      cancelAnimationFrame(second);
    };
  }, [visit]);
  function remember(extra?: Pick<Visit, "visible" | "pgn" | "order">) {
    const el = root.current;
    if (!el) return;
    Object.assign(visit, extra, {
      filters,
      offset: window.scrollY,
      open: [...el.querySelectorAll("details")].flatMap((item, i) => (item.open ? [i] : [])),
      trigger: [...el.querySelectorAll("button")].findIndex((node) => node === document.activeElement),
    });
  }
  return { root, filters, setFilters, remember };
}
