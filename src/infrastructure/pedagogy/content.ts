import type { LearningContent } from "../../application/pedagogy/learning-engine.ts";
import { createLearningEngine, type LearningEngineDeps } from "../../application/pedagogy/learning-engine.ts";
import type { AcademyModule, AcademyModuleId, EvidenceIndex } from "../../domain/pedagogy/curriculum.ts";
import { academyModules } from "../../domain/pedagogy/curriculum.ts";

type Loaded = { academyModule: AcademyModule; evidence: EvidenceIndex };
// One literal import per file, so the bundler splits every module into its own chunk.
const loaders: Record<AcademyModuleId, () => Promise<Loaded>> = {
  fundamentals: async () => ({
    academyModule: (await import("../../content/pedagogy/academy/fundamentals.ts")).fundamentals,
    evidence: (
      await import("../../content/pedagogy/academy/evidence/fundamentals.json", { with: { type: "json" } })
    ).default as unknown as EvidenceIndex,
  }),
  tactics: async () => ({
    academyModule: (await import("../../content/pedagogy/academy/tactics.ts")).tactics,
    evidence: (
      await import("../../content/pedagogy/academy/evidence/tactics.json", { with: { type: "json" } })
    ).default as unknown as EvidenceIndex,
  }),
  endgames: async () => ({
    academyModule: (await import("../../content/pedagogy/academy/endgames.ts")).endgames,
    evidence: (
      await import("../../content/pedagogy/academy/evidence/endgames.json", { with: { type: "json" } })
    ).default as unknown as EvidenceIndex,
  }),
  positional: async () => ({
    academyModule: (await import("../../content/pedagogy/academy/positional.ts")).positional,
    evidence: (
      await import("../../content/pedagogy/academy/evidence/positional.json", { with: { type: "json" } })
    ).default as unknown as EvidenceIndex,
  }),
  structures: async () => ({
    academyModule: (await import("../../content/pedagogy/academy/structures.ts")).structures,
    evidence: (
      await import("../../content/pedagogy/academy/evidence/structures.json", { with: { type: "json" } })
    ).default as unknown as EvidenceIndex,
  }),
  sacrifices: async () => ({
    academyModule: (await import("../../content/pedagogy/academy/sacrifices.ts")).sacrifices,
    evidence: (
      await import("../../content/pedagogy/academy/evidence/sacrifices.json", { with: { type: "json" } })
    ).default as unknown as EvidenceIndex,
  }),
  calculation: async () => ({
    academyModule: (await import("../../content/pedagogy/academy/calculation.ts")).calculation,
    evidence: (
      await import("../../content/pedagogy/academy/evidence/calculation.json", { with: { type: "json" } })
    ).default as unknown as EvidenceIndex,
  }),
  visualization: async () => ({
    academyModule: (await import("../../content/pedagogy/academy/visualization.ts")).visualization,
    evidence: (
      await import("../../content/pedagogy/academy/evidence/visualization.json", { with: { type: "json" } })
    ).default as unknown as EvidenceIndex,
  }),
};
/** Loads concepts, opening profiles and the chosen academy modules. All of it ships with the app. */
export async function loadContent(
  modules: readonly AcademyModuleId[] = academyModules,
): Promise<LearningContent & { modules: AcademyModule[] }> {
  const [{ concepts }, { openingProfiles }, ...loaded] = await Promise.all([
    import("../../content/pedagogy/concepts/index.ts"),
    import("../../content/pedagogy/openings/index.ts"),
    ...modules.map((m) => loaders[m]()),
  ]);
  return {
    concepts,
    openings: openingProfiles,
    modules: loaded.map((l) => l.academyModule),
    lessons: loaded.flatMap((l) => l.academyModule.lessons),
    evidence: Object.assign({}, ...loaded.map((l) => l.evidence)),
  };
}
/** Engine with the shipped content and the existing catalog. */
export async function loadLearningEngine(
  options: Pick<LearningEngineDeps, "provider" | "providerTimeoutMs"> & {
    modules?: readonly AcademyModuleId[];
  } = {},
) {
  const [content, { catalogPort }] = await Promise.all([
    loadContent(options.modules),
    import("./catalog.ts"),
  ]);
  const { modules, ...rest } = options;
  void modules;
  return createLearningEngine({ content, catalog: catalogPort, ...rest });
}
