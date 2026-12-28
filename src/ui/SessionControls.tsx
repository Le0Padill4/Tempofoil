import type { Profile } from "../application/profile";
import { estimateSeconds, clock } from "../application/duration";
import { useState } from "react";
export function SessionControls({ p, change }: { p: Profile; change: (x: Partial<Profile>) => void }) {
  const es = p.lang === "es",
    n = p.decisions ?? 5;
  const [custom, set] = useState(![3, 5, 10, 15].includes(n));
  return (
    <fieldset className="session-settings">
      <legend>{es ? "Tu sesión" : "Your session"}</legend>
      <label>
        {es ? "Decisiones" : "Decisions"}
        <select
          value={custom ? "custom" : n}
          onChange={(e) => {
            const value = e.target.value;
            set(value === "custom");
            if (value !== "custom") change({ decisions: Number(value) });
          }}
        >
          {[3, 5, 10, 15].map((v) => (
            <option key={v}>{v}</option>
          ))}
          <option value="custom">{es ? "A medida" : "Custom"}</option>
        </select>
      </label>
      {custom && (
        <label>
          {es ? "Cantidad" : "Count"}
          <input
            type="number"
            min={1}
            max={100}
            defaultValue={n}
            onChange={(e) => {
              const v = e.target.valueAsNumber;
              if (Number.isInteger(v) && v >= 1 && v <= 100) change({ decisions: v });
            }}
            onBlur={(e) => {
              e.target.value = String(n);
            }}
          />
        </label>
      )}
      <label>
        {es ? "Tiempo activo" : "Active time"}
        <select
          value={p.sessionSeconds ?? 0}
          onChange={(e) => change({ sessionSeconds: Number(e.target.value) || undefined })}
        >
          <option value={0}>{es ? "Sin límite" : "No limit"}</option>
          {[1, 3, 5, 10, 15, 30].map((v) => (
            <option key={v} value={60 * v}>
              {v} min
            </option>
          ))}
        </select>
      </label>
      <small>
        {es ? "Estimación" : "Estimate"} · {clock(n * estimateSeconds(p))} ·{" "}
        {es
          ? "Hoy y repaso mixto. Termina la posición en curso al vencer el tiempo."
          : "Today and mixed review. Finish the current position when time runs out."}
      </small>
    </fieldset>
  );
}
