import { Component, type ReactNode } from "react";
import type { Profile } from "../application/profile";
import { download } from "../infrastructure/storage";

type Props = { profile: Profile; children: ReactNode };
export class Recovery extends Component<Props, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (!this.state.failed) return this.props.children;
    const p = this.props.profile;
    const es = p.lang === "es";
    return (
      <section className="panel stack" role="alert">
        <h1>{es ? "No se pudo abrir esta pantalla" : "This screen could not load"}</h1>
        <p>
          {es
            ? "Guarda una copia de tu progreso antes de recargar. También puedes volver al inicio."
            : "Back up your progress before reloading. You can also return home."}
        </p>
        <button onClick={() => void download(p)}>{es ? "Exportar copia JSON" : "Export JSON backup"}</button>
        <button onClick={() => location.reload()}>{es ? "Recargar" : "Reload"}</button>
        <a href="#today">{es ? "Volver a hoy" : "Back to today"}</a>
      </section>
    );
  }
}
export function Screen({ draw }: { draw: () => ReactNode }) {
  return draw();
}
