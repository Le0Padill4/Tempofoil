import type { OpeningProfile } from "../../../domain/pedagogy/opening.ts";
import { coreClosed } from "./core-closed.ts";
import { coreOpen } from "./core-open.ts";
import { extended } from "./extended.ts";

export const openingProfiles: OpeningProfile[] = [...coreOpen, ...coreClosed, ...extended];
