import {
  capability,
  type BrowserCapability,
  type LearningEngine,
  type LearningInput,
  type LearningResult,
} from "../../../application/integrations/learning-engine";

// Only reviewed local TypeScript exports may be bound here. No remote loaders or test switches.
const courses = async () => (await import("../../../application/personal-academy")).academyMethods;
const teacher = async () => (await import("../../../application/teacher")).teacherMethods;
export const localTeacher: LearningEngine = {
  version: 1,
  methods: {
    listLessons: async (ctx) => (await courses()).listLessons(ctx),
    recommendNextLesson: async (ctx) =>
      (await import("../../../application/lesson-suggestion")).recommendNextLesson(ctx),
    generateLesson: async (ctx) => (await courses()).generateLesson(ctx),
    evaluateStudentMove: async (ctx) => (await courses()).evaluateStudentMove(ctx),
    generateHint: async (ctx) => (await courses()).generateHint(ctx),
    explainMove: async (ctx) => (await teacher()).explainMove(ctx),
    explainPosition: async (ctx) => (await teacher()).explainPosition(ctx),
    compareMoves: async (ctx) => (await teacher()).compareMoves(ctx),
    identifyConcepts: async (ctx) => (await teacher()).identifyConcepts(ctx),
  },
};

export const installedEngine: LearningEngine = localTeacher;
export async function askLearning<K extends BrowserCapability>(
  engine: LearningEngine | undefined,
  name: K,
  input: LearningInput,
  signal: AbortSignal,
  online = typeof navigator === "undefined" || navigator.onLine !== false,
): Promise<LearningResult<K>> {
  const available = capability(engine, name);
  if (available !== "available") return { status: available };
  const ask = engine?.methods[name];
  if (!ask) return { status: "unavailable" };
  if (signal.aborted) return { status: "cancelled" };
  if (!online && engine?.needsNetwork?.includes(name)) return { status: "offline" };
  const deadline = new AbortController();
  const timer = setTimeout(() => deadline.abort(), 20000);
  const stop = () => deadline.abort();
  signal.addEventListener("abort", stop, { once: true });
  try {
    const { contextFor, verified } = await import(
      "../../../application/integrations/learning-engine/validation"
    );
    if (deadline.signal.aborted) return { status: signal.aborted ? "cancelled" : "failed" };
    const request = structuredClone(input);
    const ctx = contextFor(request);
    // Ensure a provider ignoring AbortSignal cannot keep the UI in a loading state.
    const aborted = new Promise<never>((_, reject) => {
      deadline.signal.addEventListener("abort", () => reject(new Error("cancelled")), { once: true });
    });
    let raw: unknown;
    try {
      raw = await Promise.race([Promise.resolve().then(() => ask(ctx, deadline.signal)), aborted]);
    } catch {
      return { status: signal.aborted ? "cancelled" : "failed" };
    }
    if (deadline.signal.aborted) return { status: signal.aborted ? "cancelled" : "failed" };
    return { status: "ready", data: verified(name, raw, request) };
  } catch {
    return { status: signal.aborted ? "cancelled" : "invalid" };
  } finally {
    clearTimeout(timer);
    signal.removeEventListener("abort", stop);
  }
}
