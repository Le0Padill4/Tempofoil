import { lazy, Suspense, useState } from "react";
import type { AtlasLine } from "../domain/eco";
import type { Lang } from "../domain/courses";
import "./Dossier.css";

export type DossierProps = { line: AtlasLine; lang: Lang; elo: number; onExplore?: (id: string) => void };
export type StepProps = Omit<DossierProps, "onExplore"> & {
  ply: number;
  onReading?: (details: HTMLDetailsElement) => void;
};
const Lesson = lazy(() => import("./DossierContent"));

function Disclosure(props: DossierProps | StepProps) {
  const [open, setOpen] = useState(false);
  const es = props.lang === "es";
  const title =
    "ply" in props
      ? es
        ? "¿Qué cambia ahora?"
        : "What changes now?"
      : es
        ? "Guía de la familia"
        : "Opening family guide";
  return (
    <details
      className="dossier"
      onToggle={(event) => {
        setOpen(event.currentTarget.open);
        if ("ply" in props) props.onReading?.(event.currentTarget);
      }}
    >
      <summary>{title}</summary>
      {open && (
        <Suspense fallback={<span role="status">{es ? "Abriendo la guía…" : "Opening guide…"}</span>}>
          <Lesson {...props} />
        </Suspense>
      )}
    </details>
  );
}

export function Dossier(props: DossierProps) {
  return <Disclosure key={props.line.id} {...props} />;
}
export function DossierStep(props: StepProps) {
  return <Disclosure key={props.line.id + "-" + props.ply} {...props} />;
}
