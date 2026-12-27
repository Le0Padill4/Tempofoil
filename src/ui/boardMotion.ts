import type { PointerEvent as ReactPointerEvent } from "react";
import { useCallback, useLayoutEffect, useRef } from "react";
import type { Square } from "chess.js";
import { displacement } from "../domain/board";
import type { Color } from "../domain/courses";

type Drag = {
  id: number;
  square: Square;
  source: HTMLButtonElement;
  piece: SVGSVGElement | null;
  box: DOMRect;
  startX: number;
  startY: number;
  active: boolean;
  over?: HTMLButtonElement;
};

function at(root: HTMLElement, drag: Drag, x: number, y: number) {
  const { left, top, width, height } = drag.box;
  const col = Math.floor((8 * (x - left)) / width);
  const row = Math.floor((8 * (y - top)) / height);
  if (col < 0 || col > 7 || row < 0 || row > 7) return;
  return root.children[row * 8 + col] as HTMLButtonElement;
}

function stopTransition(piece: SVGSVGElement) {
  for (const animation of piece.getAnimations()) animation.cancel();
  piece.style.removeProperty("transition");
  piece.style.removeProperty("z-index");
}

function release(drag: Drag) {
  drag.over?.removeAttribute("data-over");
  drag.source.removeAttribute("data-drag");
  drag.piece?.style.removeProperty("transform");
  if (drag.source.hasPointerCapture(drag.id)) drag.source.releasePointerCapture(drag.id);
}

type Handlers = {
  select: (square?: Square) => void;
  drop: (from: Square, to: Square) => void;
};

// Touch, mouse and pen share pointer capture. Taps, keyboard activation and
// screen-reader clicks all use the original button click path.
export function useBoardMotion(
  fen: string,
  color: Color,
  last: string | undefined,
  { select, drop }: Handlers,
) {
  const boardRef = useRef<HTMLFieldSetElement>(null);
  const drag = useRef<Drag | undefined>(undefined);
  const suppressClick = useRef(false);
  const previous = useRef({ fen, color, last });
  const landed = useRef<string | undefined>(undefined);

  const cancel = useCallback(() => {
    const d = drag.current;
    if (!d) return;
    drag.current = undefined;
    suppressClick.current = true;
    release(d);
    select(undefined);
  }, [select]);

  useLayoutEffect(() => {
    window.addEventListener("blur", cancel);
    window.addEventListener("resize", cancel);
    window.addEventListener("scroll", cancel);
    document.addEventListener("visibilitychange", cancel);
    return () => {
      window.removeEventListener("blur", cancel);
      window.removeEventListener("resize", cancel);
      window.removeEventListener("scroll", cancel);
      document.removeEventListener("visibilitychange", cancel);
      cancel();
    };
  }, [cancel]);

  useLayoutEffect(() => {
    const root = boardRef.current;
    const old = previous.current;
    previous.current = { fen, color, last };
    const dropped = landed.current;
    landed.current = undefined;
    if (
      !root ||
      old.fen === fen ||
      old.color !== color ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    let paths = displacement(old.fen, fen, last);
    if (!paths.length)
      paths = displacement(fen, old.fen, old.last).map(({ from, to }) => ({ from: to, to: from }));
    const pieces: SVGSVGElement[] = [];
    for (const { from, to } of paths) {
      if (dropped === from + to) continue;
      const piece = root.querySelector<SVGSVGElement>(`[data-square="${to}"] .piece`);
      if (!piece) continue;
      const sign = color === "w" ? 1 : -1;
      const dx = (from.charCodeAt(0) - to.charCodeAt(0)) * sign;
      const dy = (Number(to[1]) - Number(from[1])) * sign;
      piece.style.transform = `translate(${12.5 * dx}cqw, ${12.5 * dy}cqw)`;
      piece.style.zIndex = "4";
      pieces.push(piece);
    }
    // Commit the start style once. A new position or a new grab interrupts
    // the transition immediately, without a timeout on accepting input.
    if (!pieces.length) return;
    root.getBoundingClientRect();
    for (const piece of pieces) {
      piece.style.transition = "transform 130ms cubic-bezier(.17,.66,.3,1)";
      piece.style.removeProperty("transform");
    }
    function finish() {
      for (const piece of pieces) stopTransition(piece);
    }
    const timer = window.setTimeout(finish, 155);
    return () => {
      clearTimeout(timer);
      finish();
    };
  }, [fen, color, last]);

  function down(e: ReactPointerEvent<HTMLButtonElement>, square: Square, movable: boolean, drawing: boolean) {
    if (!e.isPrimary) {
      cancel();
      return;
    }
    if (e.button !== 0) return;
    suppressClick.current = false;
    landed.current = undefined;
    const source = e.currentTarget;
    if (!movable || !boardRef.current) return;
    const piece = drawing ? null : source.querySelector<SVGSVGElement>(".piece");
    if (piece) stopTransition(piece);
    source.setPointerCapture(e.pointerId);
    drag.current = {
      id: e.pointerId,
      square,
      source,
      piece,
      box: boardRef.current.getBoundingClientRect(),
      active: false,
      startX: e.clientX,
      startY: e.clientY,
    };
  }
  function track(e: ReactPointerEvent<HTMLFieldSetElement>) {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const x = e.clientX - d.startX,
      y = e.clientY - d.startY;
    if (!d.active) {
      if (Math.hypot(x, y) < 5) return;
      d.active = true;
      d.source.dataset.drag = "";
      select(d.square);
    }
    if (d.piece) d.piece.style.transform = `translate3d(${x}px,${y}px,0) scale(1.1)`;
    const over = at(e.currentTarget, d, e.clientX, e.clientY);
    if (over !== d.over) {
      d.over?.removeAttribute("data-over");
      d.over = over;
      if (over) over.dataset.over = "";
    }
  }
  function up(e: ReactPointerEvent<HTMLFieldSetElement>) {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = undefined;
    release(d);
    if (!d.active) return;
    suppressClick.current = true;
    const target = at(e.currentTarget, d, e.clientX, e.clientY)?.dataset.square as Square | undefined;
    if (!target || target === d.square) {
      select(undefined);
      return;
    }
    landed.current = d.square + target;
    drop(d.square, target);
  }
  return {
    boardRef,
    down,
    cancel,
    suppressClick,
    events: {
      onPointerMove: track,
      onPointerUp: up,
      onPointerCancel: cancel,
      onLostPointerCapture: (e: ReactPointerEvent) => {
        if (e.pointerId === drag.current?.id) cancel();
      },
    },
  };
}
