import { lazy, Suspense, useMemo, useState } from "react";
import { Bookmark, ChevronRight, Search, Check, ArrowLeft } from "lucide-react";
import { tr } from "../Practice";
import PersonalTopics from "./PersonalTopics";
import { Challenge } from "../Workshop";
import { useLearning } from "./contract";
import { categories, decode, link, localCatalog, type Entry } from "./catalog";
import { emptyAcademy, newLesson, storeLesson, type LessonState } from "../../application/academy";
import type { Exercise } from "../../domain/courses";
import type { Report } from "../../domain/learning";
import type { Base } from "../Setup";
import { learningFacts } from "../../application/integrations/learning-engine/facts";
import "./academy.css";

const Player = lazy(() => import("./ExercisePlayer"));
type Props = Base & { slug?: string; rows: Report[]; start: (items: Exercise[], mode: "recall") => void };
type CourseProps = Props & { id: string; local?: Entry };

function Course({ p, change, go, id, local, start }: CourseProps) {
  const t = tr(p.lang);
  const data = p.academy ?? emptyAcademy;
  const existing = data.sessions.find((s) => s.id === id);
  const result = useLearning(
    "generateLesson",
    local || existing?.personal
      ? undefined
      : { lang: p.lang, elo: p.elo, lessonId: id, version: existing?.version },
  );
  const playable = existing?.personal
    ? {
        id,
        title: existing.title,
        concepts: existing.concepts,
        version: existing.version,
        difficulty: existing.personal.difficulty,
        exercises: [existing.personal],
      }
    : result.data;
  const lesson = local ?? playable;
  const exit = () => go("academy");
  const back = (
    <button onClick={exit} className="plain">
      <ArrowLeft size={18} />
      {t("Academy", "Academia")}
    </button>
  );
  if (!lesson)
    return (
      <div className="stack academy">
        {back}
        {result.status === "loading" ? (
          <button onClick={result.cancel}>
            {t("Loading lesson · Cancel", "Cargando lección · Cancelar")}
          </button>
        ) : (
          <p role="status">
            {t(
              "Lesson unavailable. Your progress is saved.",
              "Lección no disponible. Se conserva tu progreso.",
            )}
          </p>
        )}
      </div>
    );
  const state = existing?.version === lesson.version ? existing : newLesson(lesson, Date.now());
  const save = (s: LessonState) =>
    change({ lastWorkout: "academy", academy: storeLesson(data, s, Date.now()) });
  const total = local?.count ?? playable?.exercises.length ?? 0;
  const jump = (index: number) =>
    save({
      ...state,
      index,
      attempts: [],
      hints: 0,
      moves: [],
      draft: undefined,
      local: undefined,
      feedback: undefined,
      solved: false,
      done: false,
    });
  const saved = playable?.exercises.flatMap((q, i) => (state.saved?.includes(q.id) ? [i] : [])) ?? [];
  if (state.done || state.index >= total)
    return (
      <div className="academy stack">
        {back}
        <h1>{lesson.title}</h1>
        <p>
          {t("Exercises solved", "Ejercicios resueltos")} · {state.completed.length}/{total}
        </p>
        <p>
          {t("Attempts", "Intentos")} · {state.totalAttempts ?? 0} · {t("Hints", "Pistas")} ·{" "}
          {state.totalHints ?? 0}
        </p>
        {state.mastery !== undefined && (
          <p>
            {t("Mastery", "Dominio")} · {state.mastery}%
          </p>
        )}
        {state.dueAt !== undefined && (
          <p>
            {t("Next review", "Próximo repaso")} · {new Date(state.dueAt).toLocaleString(p.lang)}
          </p>
        )}
        <button className="primary" onClick={exit}>
          {t("All topics", "Ver todos los temas")}
        </button>
        {saved.map((i) => (
          <button key={i} onClick={() => jump(i)}>
            {t("Saved exercise", "Ejercicio guardado")} · {i + 1}
          </button>
        ))}
        <button onClick={() => jump(0)}>{t("Replay lesson", "Repetir lección")}</button>
      </div>
    );
  if (local?.mode)
    return (
      <div className="workshop stack academy">
        <div className="row spread">
          {back}
          <span>
            {state.index + 1} / {total}
          </span>
        </div>
        <h1>{lesson.title}</h1>
        <Challenge
          key={state.index}
          mode={local.mode}
          index={state.index}
          lang={p.lang}
          snapshot={state}
          persist={save}
          start={start}
          next={() => (state.index + 1 >= total ? save({ ...state, done: true }) : jump(state.index + 1))}
        />
      </div>
    );
  if (local?.items)
    return (
      <div className="academy stack">
        {back}
        <h1>{local.title}</h1>
        <button className="primary" onClick={() => start(local.items ?? [], "recall")}>
          {t("Practice", "Practicar")}
        </button>
      </div>
    );
  return (
    playable && (
      <Suspense fallback={<progress aria-label={t("Loading", "Cargando")} />}>
        <Player
          key={id + ":" + state.index}
          lesson={playable}
          state={state}
          save={save}
          lang={p.lang}
          notationLang={p.notationLang}
          elo={p.elo}
          exit={exit}
        />
      </Suspense>
    )
  );
}

function Browser({ p, rows, change, go, start, items }: Props & { items: Entry[] }) {
  const t = tr(p.lang);
  const [query, search] = useState("");
  const [only, bookmarks] = useState(false);
  const [limit, more] = useState(18);
  const data = p.academy ?? emptyAcademy;
  const { filter, difficulty, saved, sessions } = data;
  const patch = (v: Partial<typeof data>) => {
    more(18);
    change({ academy: { ...data, ...v } });
  };
  const provider = useLearning("listLessons", { lang: p.lang, elo: p.elo });
  const canGenerate = useLearning("generateLesson").available;
  const canAssess = useLearning("evaluateStudentMove").available;
  const canPlay = canGenerate && canAssess;
  const list: Entry[] = [
    ...items,
    ...(canPlay ? (provider.data?.lessons.filter((l) => !l.id.startsWith("local-")) ?? []) : []),
  ];
  const byId = new Map(list.map((l) => [l.id, l]));
  const progress = new Map([...sessions].reverse().map((s) => [s.id, s]));
  const next = useLearning(
    "recommendNextLesson",
    provider.data && canPlay ? { lang: p.lang, elo: p.elo, facts: learningFacts(p, rows) } : undefined,
  );
  const suggestion = next.data?.lessonId && byId.has(next.data.lessonId) ? next.data : undefined;
  const previous = sessions.find((s) => !s.done && (byId.has(s.id) || !!s.personal));
  const target = previous?.id ?? suggestion?.lessonId;
  const fold = (s: string) =>
    s
      .toLowerCase()
      .normalize("NFD")
      .replace(/\p{Diacritic}/gu, "");
  const matches = list.filter(
    (l) =>
      (!only || saved.includes(l.id)) &&
      (!difficulty || l.difficulty === difficulty) &&
      (!filter || l.category === filter) &&
      fold([l.title, l.objective, categories[l.category][p.lang], ...l.concepts].join(" ")).includes(
        fold(query.trim()),
      ),
  );
  return (
    <div className="academy stack">
      <div className="row spread">
        <h1>{t("Chess academy", "Academia de ajedrez")}</h1>
        <button className="plain" onClick={() => go("learn")}>
          {t("Back", "Volver")}
        </button>
      </div>
      {target ? (
        <section className="academy-next">
          <span>
            {previous ? t("Continue learning", "Continuar aprendiendo") : t("Next lesson", "Próxima lección")}
          </span>
          <h2>{byId.get(target)?.title ?? previous?.title}</h2>
          {!previous && <p>{suggestion?.reason}</p>}
          <button className="primary" onClick={() => go(link(target))}>
            {t("Continue", "Continuar")} <ChevronRight />
          </button>
        </section>
      ) : (
        <a className="jump14" href="#path">
          <span>
            {t("Your learning path", "Tu ruta de aprendizaje")}
            <small>
              {t(
                "Study openings and review previous decisions.",
                "Estudia aperturas y repasa tus decisiones.",
              )}
            </small>
          </span>
          <ChevronRight />
        </a>
      )}
      <div className="academy-filters">
        <label className="academy-query">
          <Search size={18} />
          <input
            aria-label={t("Search lessons", "Buscar lecciones")}
            placeholder={t("Search lessons", "Buscar lecciones")}
            type="search"
            value={query}
            onChange={(e) => {
              search(e.target.value);
              more(18);
            }}
          />
        </label>
        <select
          aria-label={t("Topic", "Tema")}
          value={filter ?? ""}
          onChange={(e) => patch({ filter: e.target.value })}
        >
          <option value="">{t("All topics", "Todos los temas")}</option>
          {Object.entries(categories).map(([k, v]) => (
            <option value={k} key={k}>
              {v[p.lang]}
            </option>
          ))}
        </select>
        <select
          aria-label={t("Difficulty", "Dificultad")}
          value={difficulty ?? 0}
          onChange={(e) => patch({ difficulty: Number(e.target.value) })}
        >
          <option value={0}>{t("All levels", "Todo nivel")}</option>
          {[1, 2, 3, 4, 5].map((i) => (
            <option value={i} key={i}>
              {t("Level", "Nivel")} {i}
            </option>
          ))}
        </select>
        <button
          aria-pressed={only}
          aria-label={t("Saved lessons", "Lecciones guardadas")}
          onClick={() => bookmarks(!only)}
        >
          <Bookmark size={19} fill={only ? "currentColor" : "none"} />
        </button>
      </div>
      <PersonalTopics p={p} rows={rows} go={go} change={change} />
      {sessions.some((s) => byId.has(s.id)) && (
        <details>
          <summary>{t("Recently studied", "Estudiado recientemente")}</summary>
          {sessions
            .filter((s) => byId.has(s.id))
            .slice(0, 5)
            .map((s) => (
              <a className="jump14" key={s.id + "/" + s.version} href={"#" + link(s.id)}>
                {byId.get(s.id)?.title} · {new Date(s.at).toLocaleDateString(p.lang)}
              </a>
            ))}
        </details>
      )}
      {provider.status === "loading" && (
        <p role="status">{t("Loading more lessons…", "Cargando más lecciones…")}</p>
      )}
      {!matches.length && (
        <p role="status">
          {only
            ? t("No saved lessons here.", "No hay lecciones guardadas para este filtro.")
            : t(
                "No available lessons match. Local exercises do not have a difficulty rating.",
                "No hay lecciones disponibles para esta selección. Los ejercicios locales no tienen nivel asignado.",
              )}
        </p>
      )}
      <div className="academy-list">
        {matches.slice(0, limit).map((l) => {
          const s = progress.get(l.id);
          const kept = saved.includes(l.id);
          return (
            <section key={l.id} className="academy-item">
              <button
                className="plain academy-open"
                onClick={() => (l.items ? start(l.items, "recall") : go(link(l.id)))}
              >
                <small>
                  {categories[l.category][p.lang]}{" "}
                  {l.difficulty && " · " + t("Level ", "Nivel ") + l.difficulty}
                </small>
                <strong>
                  {l.title} {s?.done && <Check size={16} />}
                </strong>
                {l.objective && <span>{l.objective}</span>}
                {l.items ? (
                  <small>
                    {l.items.length} {t("exercises", "ejercicios")}
                  </small>
                ) : l.count ? (
                  <small>
                    {s?.completed.length ?? 0} / {l.count} {t("exercises solved", "ejercicios resueltos")}
                  </small>
                ) : (
                  s && (
                    <small>
                      {s.completed.length} {t("solved", "resueltos")}
                    </small>
                  )
                )}
                {s?.mastery !== undefined && (
                  <small>
                    {t("Mastery", "Dominio")} · {s.mastery}%
                  </small>
                )}
                {l.prerequisites?.length ? (
                  <small>
                    {t("First study", "Estudia primero")} ·{" "}
                    {l.prerequisites.map((x) => byId.get(x)?.title ?? x).join(", ")}
                  </small>
                ) : null}
              </button>
              <button
                className="plain"
                aria-label={t("Save", "Guardar") + " · " + l.title}
                aria-pressed={kept}
                onClick={() => patch({ saved: kept ? saved.filter((x) => x !== l.id) : [l.id, ...saved] })}
              >
                <Bookmark size={19} fill={kept ? "currentColor" : "none"} />
              </button>
            </section>
          );
        })}
      </div>
      {matches.length > limit && (
        <button onClick={() => more(limit + 18)}>{t("Show more", "Mostrar más")}</button>
      )}
    </div>
  );
}
export default function Academy(props: Props) {
  const items = useMemo(() => localCatalog(props.p.lang), [props.p.lang]);
  const id = decode(props.slug ?? "");
  if (!id) return <Browser {...props} items={items} />;
  return <Course {...props} id={id} local={items.find((l) => l.id === id)} />;
}
