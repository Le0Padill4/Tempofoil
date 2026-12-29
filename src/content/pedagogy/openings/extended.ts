import type { OpeningProfile } from "../../../domain/pedagogy/opening.ts";
import { extendedA } from "./extended-a.ts";
import { extendedB } from "./extended-b.ts";

/** Family profiles for every catalog family outside the core list. */
export const extended: OpeningProfile[] = [...extendedA, ...extendedB];
