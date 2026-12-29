import { useState } from "react";
import { Copy, GitMerge, Star, Check } from "lucide-react";
import type { PersonalLine } from "../domain/repertoire";
import { copyCollection, togglePosition } from "../application/collections";
import { tr } from "./Practice";

export default function Collections({
  draft,
  update,
  ply,
  book,
  lang,
  dirty,
  select,
  transfer,
  download,
}: {
  draft: PersonalLine;
  ply: number;
  book: PersonalLine[];
  lang: "en" | "es";
  dirty: boolean;
  select: (line: PersonalLine, ply: number) => void;
  update: (line: PersonalLine) => void;
  transfer: (incoming: PersonalLine[]) => void;
  download: (book: PersonalLine[]) => void;
}) {
  const t = tr(lang);
  const [name, set] = useState("");
  const [filter, view] = useState("");
  const groups = [...new Set(book.flatMap((l) => l.collection ?? []))];
  const lines = book.filter((l) => (l.collection ?? "") === filter);
  const copies = name.trim() !== filter && name.trim() !== "" && lines.length > 0;
  const saved = book.some((l) => l.id === draft.id);
  const starred = book.flatMap((l) => l.stars?.map((index) => ({ l, index })) ?? []);
  const empty = t("Default repertoire", "Repertorio principal");
  return (
    <details className="rep-collections">
      <summary>{t("Repertoires and favorites", "Repertorios y favoritas")}</summary>
      <div className="stack">
        <label>
          {t("Repertoire for this branch", "Repertorio de esta variante")}
          <input
            type="text"
            maxLength={60}
            value={draft.collection ?? ""}
            placeholder={empty}
            list="books"
            onChange={(e) => update({ ...draft, collection: e.target.value || undefined })}
          />
        </label>
        <datalist id="books">
          {groups.map((g) => (
            <option value={g} key={g} />
          ))}
        </datalist>
        <div className="row">
          <button
            aria-pressed={!!draft.stars?.includes(ply)}
            onClick={() => update(togglePosition(draft, "stars", ply))}
          >
            <Star size={16} />
            {t("Favorite position", "Posición favorita")}
          </button>
          {ply < draft.moves.length && (
            <button
              aria-pressed={!!draft.preferred?.includes(ply)}
              onClick={() => update(togglePosition(draft, "preferred", ply))}
            >
              <Check size={16} />
              {t("Prefer", "Preferir")} {draft.moves[ply]}
            </button>
          )}
        </div>
        {dirty && (
          <small>
            {t("Save the branch to keep these changes.", "Guarda la variante para conservar los cambios.")}
          </small>
        )}
        {saved && !dirty && (
          <button
            onClick={() =>
              update({
                ...draft,
                id: crypto.randomUUID(),
                version: 1,
                name: (t("Copy of ", "Copia de ") + draft.name).slice(0, 120),
              })
            }
          >
            <Copy size={17} /> {t("Duplicate branch", "Duplicar variante")}
          </button>
        )}
        {starred.length > 0 && (
          <label>
            {t("Favorite positions", "Posiciones favoritas")}
            <select
              value=""
              onChange={(e) => {
                const s = starred[Number(e.target.value)];
                if (s) select(s.l, s.index);
              }}
            >
              <option disabled value="">
                {t("Go to position", "Ir a la posición")}
              </option>
              {starred.map(({ l, index }, i) => (
                <option key={l.id + "/" + index} value={i}>
                  {l.name} · {index ? index + " · " + l.moves[index - 1] : t("Start", "Inicio")}
                </option>
              ))}
            </select>
          </label>
        )}
        <label>
          {t("View repertoire", "Ver repertorio")}
          <select value={filter} onChange={(e) => view(e.target.value)}>
            <option value="">{empty}</option>
            {groups.map((g) => (
              <option key={g}>{g}</option>
            ))}
          </select>
        </label>
        {lines.length > 0 ? (
          <>
            <label>
              {t("Open branch", "Abrir variante")} · {lines.length}
              <select value="" onChange={(e) => select(lines[Number(e.target.value)], 0)}>
                <option disabled value="">
                  {t("Choose a branch", "Elegir variante")}
                </option>
                {lines.map((l, i) => (
                  <option key={l.id} value={i}>
                    {l.name}
                  </option>
                ))}
              </select>
            </label>
            <button onClick={() => download(lines)}>{t("Export repertoire", "Exportar repertorio")}</button>
            <label>
              {t("Copy all branches to", "Copiar todas las variantes a")}
              <input maxLength={60} list="books" value={name} onChange={(e) => set(e.target.value)} />
            </label>
            <button disabled={!copies || dirty} onClick={() => transfer(copyCollection(lines, name.trim()))}>
              {groups.includes(name.trim()) ? (
                <>
                  <GitMerge size={17} />
                  {t("Merge repertoires", "Combinar repertorios")}
                </>
              ) : (
                <>
                  <Copy size={17} />
                  {t("Duplicate repertoire", "Duplicar repertorio")}
                </>
              )}
            </button>
            <small>
              {t(
                "The source stays intact. Matching routes with different notes are kept.",
                "Se conserva el original y las rutas con notas diferentes.",
              )}
            </small>
          </>
        ) : (
          <small>{t("No saved branches in this repertoire.", "No hay variantes en este repertorio.")}</small>
        )}
      </div>
    </details>
  );
}
