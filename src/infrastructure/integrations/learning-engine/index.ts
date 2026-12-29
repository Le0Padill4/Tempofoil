import {
  capability,
  type BrowserCapability,
  type LearningEngine,
  type LearningInput,
  type LearningResult,
} from "../../../application/integrations/learning-engine";

// Only reviewed local TypeScript exports may be bound here. No remote loaders or test switches.
export const installedEngine: LearningEngine | undefined = undefined;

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
