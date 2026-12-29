import { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import {
  capability,
  type BrowserCapability,
  type LearningEngine,
  type LearningInput,
  type LearningResult,
} from "../../application/integrations/learning-engine";
import {
  askLearning,
  installedEngine,
  localTeacher,
} from "../../infrastructure/integrations/learning-engine";

const Engine = createContext<LearningEngine | undefined>(installedEngine);
export const LearningProvider = Engine.Provider;

export function useLearning<K extends BrowserCapability>(name: K, input?: LearningInput) {
  const engine = useContext(Engine);
  const support = capability(engine, name);
  const available = support === "available";
  // Inline objects from board renders must not restart an outstanding request.
  // The personal academy only grades its own positions. FSRS, games and exact
  // repertoire recall already have independent validated rules in Practice.
  const card =
    engine === localTeacher &&
    (name === "evaluateStudentMove" || name === "generateHint") &&
    !input?.exerciseId?.startsWith("subject-");
  const key = available && input && !card ? JSON.stringify(input) : undefined;
  const request = useMemo(
    () => (key && engine ? { name, engine, input: JSON.parse(key) as LearningInput } : undefined),
    [name, engine, key],
  );
  const [latest, setLatest] = useState<{ request: typeof request; result: LearningResult<K> }>();
  const active = useRef<AbortController | undefined>(undefined);
  useEffect(() => {
    if (!request) return;
    const controller = new AbortController();
    active.current = controller;
    let current = true;
    void askLearning(request.engine, request.name, request.input, controller.signal).then((result) => {
      if (current) setLatest({ request, result });
    });
    return () => {
      current = false;
      controller.abort();
      active.current = undefined;
    };
  }, [request]);
  // Never commit even a single frame from another position, lesson, language or profile.
  const result =
    request && latest?.request === request
      ? latest.result
      : {
          status: !input ? ("idle" as const) : support === "available" ? ("loading" as const) : support,
          data: undefined,
        };
  return { ...result, available, cancel: () => active.current?.abort() };
}
