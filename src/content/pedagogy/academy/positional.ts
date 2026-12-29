import type { AcademyModule } from "../../../domain/pedagogy/curriculum.ts";
import bishopPair from "./positional/bishop-pair.ts";
import coordination from "./positional/coordination.ts";
import development from "./positional/development.ts";
import exchangeDecisions from "./positional/exchange-decisions.ts";
import goodBadBishops from "./positional/good-bad-bishops.ts";
import initiative from "./positional/initiative.ts";
import kingSafety from "./positional/king-safety.ts";
import openFiles from "./positional/open-files.ts";
import outposts from "./positional/outposts.ts";
import pieceActivity from "./positional/piece-activity.ts";
import prophylaxis from "./positional/prophylaxis.ts";
import space from "./positional/space.ts";
import strategicPlanning from "./positional/strategic-planning.ts";
import weakSquares from "./positional/weak-squares.ts";

const positional: AcademyModule = {
  id: "positional",
  title: {
    en: "Positional play",
    es: "Juego posicional",
  },
  summary: {
    en: "How to improve a position when there is no immediate tactic.",
    es: "Cómo mejorar una posición cuando no hay una táctica inmediata.",
  },
  // Ordered by prerequisites.
  lessons: [
    weakSquares,
    outposts,
    openFiles,
    pieceActivity,
    development,
    kingSafety,
    space,
    initiative,
    coordination,
    bishopPair,
    goodBadBishops,
    exchangeDecisions,
    prophylaxis,
    strategicPlanning,
  ],
};
export default positional;
