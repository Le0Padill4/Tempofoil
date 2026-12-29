import type { PointerEvent as ReactPointerEvent } from "react";
import { useCallback, useLayoutEffect, useRef, useState } from "react";
import type { Square, PieceSymbol } from "chess.js";
import { displacement, readMove } from "../domain/board";
import type { Color } from "../domain/courses";

type Flight = {
  square: Square;
  color: Color;
  duration: number;
  after: string;
};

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
  demonstration = false,
) {
  const [capture, showCapture] = useState<Flight & { type: PieceSymbol }>();
  const [pawn, showPawn] = useState<Flight & { x: number; y: number }>();
  const boardRef = useRef<HTMLFieldSetElement>(null);
  const drag = useRef<Drag | undefined>(undefined);
  const suppressClick = useRef(false);
  const previous = useRef({ fen, color });
  const submitted = useRef<string | undefined>(undefined);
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
    previous.current = { fen, color };
    const ownMove = submitted.current === fen;
    submitted.current = undefined;
    const dropped = landed.current;
    landed.current = undefined;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!root || document.hidden || reduced.matches) return;
    if (old.color !== color) {
      // Never rotate touch targets under the user’s hand. The new orientation
      // is authoritative immediately, with a single, interruptible crossfade.
      const flip = root.animate?.([{ opacity: 0.72 }, { opacity: 1 }], { duration: 180, easing: "ease-out" });
      const stop = () => flip?.cancel();
      reduced.addEventListener("change", stop);
      return () => {
        reduced.removeEventListener("change", stop);
        stop();
      };
    }
    if (old.fen === fen) return;
    // Backward navigation and unrelated analysis branches snap to the authoritative FEN.
    const paths = displacement(old.fen, fen, last);
    if (!paths.length) return;

    // The destination already owns the SVG. Move its image from the old square
    // without changing hit targets or blocking the next tap. One board read
    // also keeps both paths of a castle on the same pixel grid in WebKit.
    const unit = (root.getBoundingClientRect().width / 8) * (color === "w" ? 1 : -1);
    const cancelFlights: (() => void)[] = [];
    const duration = demonstration ? 410 : ownMove ? 195 : 230;
    const retireAfterLanding = (retire: () => void) => {
      const end = window.setTimeout(retire, duration);
      cancelFlights.push(() => {
        clearTimeout(end);
        retire();
      });
    };
    // Fade the captured piece on the square it occupied. An en passant victim
    // is on the attacker's original rank. Keep this overlay outside all cells.
    const move = last ? readMove(old.fen, last) : undefined;
    if (move?.captured) {
      const square = move.isEnPassant() ? ((move.to[0] + move.from[1]) as Square) : move.to;
      showCapture({
        square,
        type: move.captured,
        color: move.color === "w" ? "b" : "w",
        after: fen,
        duration,
      });
      retireAfterLanding(() => showCapture(undefined));
    }
    for (const { from, to } of paths) {
      const placed = dropped === from + to;
      if (placed && !move?.promotion) continue;
      const piece = root.querySelector<SVGSVGElement>(`[data-square="${to}"] .piece`);
      if (!piece?.animate) continue;
      const x = placed ? 0 : (from.charCodeAt(0) - to.charCodeAt(0)) * unit;
      const y = placed ? 0 : (Number(to[1]) - Number(from[1])) * unit;
      piece.style.zIndex = move?.piece === "k" && move.to === to ? "5" : "4";
      // Keep the promoted piece at the landing square, invisible until the
      // pawn arrives. Both overlays are visual only and vanish on interruption.
      if (move?.promotion) {
        showPawn({ square: to, color: move.color, duration, after: fen, x, y });
        retireAfterLanding(() => showPawn(undefined));
      }
      const travel = [{ transform: `translate3d(${x}px, ${y}px, 0)` }, { transform: "translate3d(0, 0, 0)" }];
      const crown = [
        { transform: "scale(.85)", opacity: 0 },
        { transform: "scale(.85)", opacity: 0, offset: 0.5 },
        { transform: "scale(1)", opacity: 1 },
      ];
      const flight = piece.animate(move?.promotion ? crown : travel, {
        duration,
        easing: move?.promotion ? "linear" : "cubic-bezier(.22,.68,.28,1)",
      });
      const restore = () => piece.style.removeProperty("z-index");
      flight.onfinish = restore;
      cancelFlights.push(() => {
        flight.onfinish = null;
        flight.cancel();
        restore();
      });
    }
    const stopAll = () => {
      for (const stop of cancelFlights.splice(0)) stop();
    };
    document.addEventListener("visibilitychange", stopAll);
    window.addEventListener("resize", stopAll);
    reduced.addEventListener("change", stopAll);
    return () => {
      document.removeEventListener("visibilitychange", stopAll);
      window.removeEventListener("resize", stopAll);
      reduced.removeEventListener("change", stopAll);
      stopAll();
    };
  }, [fen, color, last, demonstration]);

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
    capture: capture?.after === fen ? capture : undefined,
    pawn: pawn?.after === fen ? pawn : undefined,
    submitted,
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
