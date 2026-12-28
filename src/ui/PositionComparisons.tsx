import { ArrowRight, Check, RotateCcw } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { comparisons, concepts, example } from "../domain/position-comparisons";
import type { Lang } from "../domain/courses";
import { notation } from "../domain/notation";
import { Diagram } from "./Board";
import "./position-comparisons.css";

// First encounter and reverse question are separated by the other families.
const deck = [0, 1].flatMap((round) =>
  comparisons.map((pair, i) => ({ pair, answer: (round + (i % 3 === 1 ? 1 : 0)) % 2 })),
);

export default function PositionComparisons({ lang }: { lang: Lang }) {
  const t = (en: string, es: string) => (lang === "es" ? es : en);
  const [index, step] = useState(0);
  const [picked, pick] = useState<number>();
  const [score, count] = useState(0);
  const [focus, inspect] = useState(0);
  const [cursor, jump] = useState(0);
  const title = useRef<HTMLHeadingElement>(null);
  const { pair, answer } = deck[index % deck.length];
  const examples = useMemo(() => pair.branches.map((b) => example(pair, b)), [pair]);
  const current = examples[focus],
    lesson = pair.branches[focus];
  const san = (s: string) => notation(s, lang);
  const letter = (i: number) => (i === 0 ? "A" : "B");
  const move = (m: typeof current.strike) =>
    m.before.split(" ")[5] + (m.color === "w" ? "." : "…") + san(m.san);
  const select = (n: number) => {
    if (picked === undefined) {
      pick(n);
      if (n === answer) count(score + 1);
      inspect(answer);
      jump(examples[answer].stop);
    } else {
      inspect(n);
      jump(examples[n].stop);
    }
  };
  const done = index === deck.length;
  const next = () => {
    step(done ? 0 : index + 1);
    pick(undefined);
    inspect(0);
    jump(0);
    if (done) count(0);
    requestAnimationFrame(() => title.current?.focus());
  };
  if (done)
    return (
      <div className="panel stack">
        <h1 tabIndex={-1} ref={title}>
          {t("Plans compared", "Planes comparados")}
        </h1>
        <p>
          {score} / {deck.length} · {t("First try", "Al primer intento")}
        </p>
        <button className="primary" onClick={next}>
          <RotateCcw />
          {t("Play again", "Repetir")}
        </button>
      </div>
    );
  return (
    <section className="stack compare-quiz">
      <div className="row spread">
        <h1 tabIndex={-1} ref={title}>
          {t("Which position fits this plan?", "¿En qué posición encaja el plan?")}
        </h1>
        <span>
          {index + 1} / {deck.length}
        </span>
      </div>
      <strong>{pair.branches[answer].plan[lang]}</strong>
      <small>
        {t("Common moves", "Jugadas comunes")} · {pair.prefix.split(" ").map(san).join(" ")}
      </small>
      <div className="comparison-pair">
        {pair.branches.map((branch, i) => {
          const view = examples[i],
            active = picked !== undefined && focus === i;
          const at = active ? cursor : view.stop;
          const label = view.path.slice(0, at).map(move).join(" ");
          return (
            <button
              key={branch.moves}
              type="button"
              onClick={() => select(i)}
              aria-pressed={active}
              className="position-choice"
              data-choice={letter(i)}
            >
              <span>
                <b>{letter(i)}</b>
                {picked !== undefined && (
                  <>
                    {branch.name[lang]}
                    {i === answer && <Check aria-label={t("Correct position", "Posición correcta")} />}
                  </>
                )}
              </span>
              <Diagram fen={view.path[at - 1]?.after ?? view.start} color="w" />
              <small>{label || t("Common start", "Posición común")}</small>
            </button>
          );
        })}
      </div>
      {picked !== undefined && (
        <section className="stack panel comparison-answer">
          <div role="status">
            <strong>
              {picked === answer ? t("Correct", "Correcto") : t("Look at position", "Observa la posición")} ·{" "}
              {letter(answer)}
            </strong>
            <p>
              {move(examples[0].path[0])} / {move(examples[1].path[0])} ·{" "}
              {t("Choose either board to explore its plan.", "Toca un tablero para explorar su plan.")}
            </p>
          </div>
          <div>
            <small>
              {letter(focus)} · {concepts[lesson.concept][lang]}
            </small>
            <p>{lesson.idea[lang]}</p>
            <p>
              <b>{move(current.strike)}</b> · {lesson.breakIdea[lang]}
            </p>
          </div>
          <div className="row comparison-path">
            <button aria-pressed={!cursor} onClick={() => jump(0)}>
              {t("Start", "Inicio")}
            </button>
            {current.path.map((m, i) => (
              <button key={m.before} aria-pressed={cursor === i + 1} onClick={() => jump(i + 1)}>
                {move(m)}
              </button>
            ))}
          </div>
          <small>
            {t(
              "Illustrative continuation. Other legal plans may also work.",
              "Continuación de ejemplo. También pueden funcionar otros planes legales.",
            )}
          </small>
          <button className="primary" onClick={next}>
            {index === deck.length - 1
              ? t("Results", "Resultados")
              : t("Next comparison", "Siguiente comparación")}
            <ArrowRight />
          </button>
        </section>
      )}
    </section>
  );
}
