import { ArrowLeft, ArrowRight, Minus, Plus, Network } from "lucide-react";
import { useRef, useState } from "react";
import { positionKey } from "../domain/eco";
import { notation } from "../domain/notation";
import type { BranchGraph, PersonalLine } from "../domain/repertoire";
import "./branch-map.css";

type Props = {
  graph: BranchGraph;
  fen: string;
  lang: "en" | "es";
  notationLang?: "en" | "es";
  select: (line: PersonalLine, ply: number) => void;
};
const pageSize = 8;

// One legal position, one occurrence per saved path. Expanding the entire
// reachable graph here would loop on Nf3 Nf6 Ng1 Ng8 and lose route identity.
export default function BranchMap({ graph, fen, lang, notationLang = lang, select }: Props) {
  const es = lang === "es";
  const key = positionKey(fen);
  const routes = graph.get(key);
  const [cursor, setCursor] = useState({ key, page: 0 });
  const [zoom, scale] = useState(100);
  const viewport = useRef<HTMLDivElement>(null);
  const drag = useRef<{ id: number; x: number; y: number; left: number; top: number } | undefined>(undefined);
  const moved = useRef(false);
  if (!routes?.length) return null;
  const pages = Math.ceil(routes.length / pageSize);
  const page = cursor.key === key ? Math.min(cursor.page, pages - 1) : 0;
  const center = () => viewport.current?.scrollTo({ top: 0, left: 0 });
  const jump = (line: PersonalLine, ply: number) => {
    select(line, ply);
    center();
  };
  const previous = es ? "Anterior" : "Previous";
  const next = es ? "Siguiente" : "Next";
  const label = es ? "Mapa de variantes" : "Branch map";
  const san = (s: string) => notation(s, notationLang);
  return (
    <details className="branch-map">
      <summary>
        <Network size={17} aria-hidden />
        {label} · {routes.length}
      </summary>
      <div className="branch-zoom">
        <button
          type="button"
          aria-label={es ? "Alejar" : "Zoom out"}
          disabled={zoom === 80}
          onClick={() => scale(zoom - 20)}
        >
          <Minus size={16} />
        </button>
        <button
          type="button"
          aria-label={es ? "Restablecer vista" : "Reset view"}
          onClick={() => {
            scale(100);
            center();
          }}
        >
          {zoom}%
        </button>
        <button
          type="button"
          aria-label={es ? "Acercar" : "Zoom in"}
          disabled={zoom === 180}
          onClick={() => scale(zoom + 20)}
        >
          <Plus size={16} />
        </button>
      </div>
      <div
        className="branch-window"
        ref={viewport}
        onPointerDown={(e) => {
          moved.current = false;
          if (e.pointerType === "mouse" && e.button === 0)
            drag.current = {
              id: e.pointerId,
              x: e.clientX,
              y: e.clientY,
              left: e.currentTarget.scrollLeft,
              top: e.currentTarget.scrollTop,
            };
        }}
        onPointerMove={(e) => {
          const start = drag.current;
          if (!start || start.id !== e.pointerId || !(e.buttons & 1)) return;
          const dx = e.clientX - start.x,
            dy = e.clientY - start.y;
          if (!moved.current && Math.hypot(dx, dy) < 5) return;
          if (!moved.current) e.currentTarget.setPointerCapture(e.pointerId);
          moved.current = true;
          e.currentTarget.scrollTo(start.left - dx, start.top - dy);
        }}
        onPointerUp={() => {
          drag.current = undefined;
        }}
        onPointerCancel={() => {
          drag.current = undefined;
        }}
        onClickCapture={(e) => {
          if (moved.current && e.detail) {
            e.preventDefault();
            e.stopPropagation();
          }
        }}
      >
        <div className="branch-network" style={{ fontSize: zoom + "%" }}>
          <div className="branch-columns" aria-hidden>
            <span>{previous}</span>
            <span>{es ? "Posición actual" : "Current position"}</span>
            <span>{next}</span>
          </div>
          {routes.slice(page * pageSize, (page + 1) * pageSize).map(({ line, ply }) => {
            const path = line.moves.slice(0, ply).map(san).join(" ");
            const arrival = ply > 0 ? san(line.moves[ply - 1]) : "";
            const reply = ply < line.moves.length ? san(line.moves[ply]) : "";
            const caption = line.name + " · " + (path || (es ? "Inicio" : "Start"));
            return (
              <div className="branch-route" key={line.id + "/" + ply}>
                {arrival ? (
                  <button
                    type="button"
                    aria-label={previous + " · " + caption}
                    onClick={() => jump(line, ply - 1)}
                  >
                    <ArrowLeft size={15} aria-hidden />
                    {arrival}
                  </button>
                ) : (
                  <span />
                )}
                <button
                  type="button"
                  className="branch-node"
                  aria-label={caption}
                  title={caption}
                  onClick={() => jump(line, ply)}
                >
                  {line.name}
                  <small>
                    {ply === 0
                      ? es
                        ? "Inicio"
                        : "Start"
                      : (ply > 3 ? "… " : "") +
                        line.moves
                          .slice(Math.max(0, ply - 3), ply)
                          .map(san)
                          .join(" ")}
                  </small>
                </button>
                {reply ? (
                  <button
                    type="button"
                    aria-label={next + " · " + reply + " · " + caption}
                    onClick={() => jump(line, ply + 1)}
                  >
                    {reply}
                    <ArrowRight size={15} aria-hidden />
                  </button>
                ) : (
                  <span />
                )}
              </div>
            );
          })}
        </div>
      </div>
      {pages > 1 && (
        <div className="branch-pages">
          <button
            disabled={page === 0}
            type="button"
            onClick={() => {
              setCursor({ key, page: page - 1 });
              center();
            }}
          >
            {previous}
          </button>
          <span aria-live="polite">
            {page + 1} / {pages}
          </span>
          <button
            disabled={page === pages - 1}
            type="button"
            onClick={() => {
              setCursor({ key, page: page + 1 });
              center();
            }}
          >
            {next}
          </button>
        </div>
      )}
    </details>
  );
}
