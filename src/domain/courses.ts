import { Chess, DEFAULT_POSITION } from "chess.js";
import { positionKey } from "./eco.ts";
export type Lang = "en" | "es";
export type Color = "w" | "b";
export type Text = { en: string; es: string };
export const copy = (en: string, es: string): Text => ({ en, es });
export type Line = {
  id: string;
  title: Text;
  branch: Text;
  idea: Text;
  trap: Text;
  color: Color;
  moves: string[];
};
type Unit = [Color, Text, Text, Text, [Text, string][]];
const t = copy;
const units: Unit[] = [
  [
    "w",
    t("Italian Game", "Apertura italiana"),
    t(
      "Develop the bishop toward f7. Behind e4, use c3 and d3 to build a base for d4. Castle before opening the center.",
      "Desarrolla el alfil hacia f7. Con el peón en e4, usa c3 y d3 para preparar d4. Enrócate antes de abrir el centro.",
    ),
    t(
      "An early raid on f7 can leave the knight trapped. Watch for a central counterattack with …d5.",
      "Un ataque prematuro a f7 puede dejar atrapado al caballo. Vigila el contragolpe central …d5.",
    ),
    [
      [t("Giuoco Piano", "Giuoco Piano"), "e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3 d6 O-O O-O Re1"],
      [t("Two Knights", "Dos caballos"), "e4 e5 Nf3 Nc6 Bc4 Nf6 d3 Bc5 O-O d6 c3 O-O Re1"],
      [t("Hungarian Defense", "Defensa húngara"), "e4 e5 Nf3 Nc6 Bc4 Be7 d4 d6 Nc3 Nf6 O-O"],
      [t("Early …d6", "…d6 temprana"), "e4 e5 Nf3 Nc6 Bc4 d6 d4 exd4 Nxd4 Nf6 Nc3"],
    ],
  ],
  [
    "w",
    t("Other open games", "Otras aperturas abiertas"),
    t(
      "Challenge e5 with d4 and bring the knights to the center. A pawn trade can open the e-file for a rook.",
      "Desafía e5 con d4 y centraliza los caballos. Un cambio de peones puede abrir la columna e para una torre.",
    ),
    t(
      "In the Petroff, retreat the knight when …d6 attacks it. Do not leave a piece on the open e-file in front of your king.",
      "En la Petrov, retira el caballo ante …d6. Evita dejar piezas delante del rey en la columna e abierta.",
    ),
    [
      [t("Petroff", "Petrov"), "e4 e5 Nf3 Nf6 Nxe5 d6 Nf3 Nxe4 d4 d5 Bd3"],
      [t("Philidor", "Philidor"), "e4 e5 Nf3 d6 d4 exd4 Nxd4 Nf6 Nc3 Be7 Be2"],
    ],
  ],
  [
    "w",
    t("Sicilian Defense", "Defensa siciliana"),
    t(
      "Use c3 to support d4 against the c5 pawn. Develop the king’s knight and use an isolated d-pawn for active piece play.",
      "Usa c3 para sostener d4 contra el peón de c5. Desarrolla el caballo de rey y aprovecha un peón aislado en d4 para activar piezas.",
    ),
    t(
      "With c3 occupied the knight cannot chase a queen on d5 from c3. Check for attacks on e4 first.",
      "Con c3 ocupada, el caballo no puede expulsar desde allí a una dama en d5. Comprueba las amenazas a e4.",
    ),
    [
      [t("Alapin • …d5", "Alapin • …d5"), "e4 c5 c3 d5 exd5 Qxd5 d4 Nf6 Nf3 e6 Be2"],
      [t("Alapin • …Nf6", "Alapin • …Cf6"), "e4 c5 c3 Nf6 e5 Nd5 d4 cxd4 Nf3 Nc6 cxd4"],
      [t("Alapin • …e6", "Alapin • …e6"), "e4 c5 c3 e6 d4 d5 e5 Nc6 Nf3"],
    ],
  ],
  [
    "w",
    t("French Defense", "Defensa francesa"),
    t(
      "The e5–d4 chain gives kingside space. Support d4 with c3, develop Nf3 and free the f1 bishop to castle.",
      "La cadena e5–d4 gana espacio en el flanco de rey. Apoya d4 con c3, desarrolla Cf3 y libera el alfil de f1 para enrocar.",
    ),
    t(
      "…Qb6 hits b2 and d4. Count defenders before moving the c1 bishop.",
      "…Db6 ataca b2 y d4. Cuenta los defensores antes de mover el alfil de c1.",
    ),
    [
      [t("Advance", "Avance"), "e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6 a3"],
      [t("Early capture", "Captura temprana"), "e4 e6 d4 d5 e5 c5 c3 cxd4 cxd4 Nc6 Nf3"],
    ],
  ],
  [
    "w",
    t("Against the Caro-Kann", "Contra la Caro-Kann"),
    t(
      "Advance e5, keep d4 defended and develop the kingside. The space edge gives your pieces room to switch wings.",
      "Avanza e5, defiende d4 y desarrolla el flanco de rey. La ventaja de espacio permite cambiar de flanco.",
    ),
    t(
      "After …c5, check whether exchanges leave e5 loose. Avoid a pawn chase at the cost of development.",
      "Tras …c5 revisa si los cambios dejan e5 débil. Evita perseguir piezas con peones a costa del desarrollo.",
    ),
    [
      [t("Short system", "Sistema Short"), "e4 c6 d4 d5 e5 Bf5 Nf3 e6 Be2 c5 O-O"],
      [t("Early …c5", "…c5 temprana"), "e4 c6 d4 d5 e5 c5 Nf3 Nc6 c3"],
    ],
  ],
  [
    "w",
    t("Scandinavian Defense", "Defensa escandinava"),
    t(
      "Exchange on d5 and develop with tempo against the queen. Build around d4 and bring out both knights.",
      "Cambia en d5 y desarrolla con tiempo atacando a la dama. Construye en torno a d4 y desarrolla ambos caballos.",
    ),
    t(
      "Do not chase the queen with weak pawn pushes. On a5 it can pin the c3 knight to the king.",
      "Evita debilitar peones persiguiendo a la dama. En a5 puede clavar el caballo de c3 contra el rey.",
    ),
    [
      [t("Queen to a5", "Dama a a5"), "e4 d5 exd5 Qxd5 Nc3 Qa5 d4 Nf6 Nf3 c6 Bc4"],
      [t("Queen retreats", "Retirada de dama"), "e4 d5 exd5 Qxd5 Nc3 Qd8 d4 Nf6 Nf3"],
      [t("Modern", "Moderna"), "e4 d5 exd5 Nf6 d4 Nxd5 Nf3 g6 Be2"],
    ],
  ],
  [
    "w",
    t("Flexible defenses", "Defensas flexibles"),
    t(
      "Claim space with e4 and d4. Develop smoothly behind the pawn center, then decide whether to advance e5.",
      "Gana espacio con e4 y d4. Desarrolla las piezas tras el centro de peones y luego decide si avanzar e5.",
    ),
    t(
      "A broad center can become a target for …c5. Avoid advancing every pawn before castling.",
      "Un centro amplio puede ser blanco de …c5. Evita avanzar todos los peones antes de enrocar.",
    ),
    [
      [t("Pirc", "Pirc"), "e4 d6 d4 Nf6 Nc3 g6 Nf3 Bg7 Be2 O-O O-O"],
      [t("Modern", "Moderna"), "e4 g6 d4 Bg7 Nc3 d6 Nf3 a6 Be2"],
      [t("Alekhine", "Alekhine"), "e4 Nf6 e5 Nd5 d4 d6 Nf3 Bg4 Be2"],
    ],
  ],
  [
    "b",
    t("Caro-Kann Defense", "Defensa Caro-Kann"),
    t(
      "Support …d5 with …c6. Develop the light-square bishop before …e6 when possible, then undermine d4 with …c5.",
      "Sostén …d5 con …c6. Si puedes, saca el alfil de casillas blancas antes de …e6 y presiona d4 con …c5.",
    ),
    t(
      "Watch for a knight or pawn chasing the bishop and for checks on the e-file. In the Panov, blockade the isolated d-pawn.",
      "Vigila los ataques al alfil y los jaques en la columna e. En la Panov, bloquea el peón aislado de d4.",
    ),
    [
      [t("Advance", "Avance"), "e4 c6 d4 d5 e5 Bf5 Nf3 e6 Be2 c5 O-O Nc6"],
      [t("Classical", "Clásica"), "e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5 Ng3 Bg6 h4 h6"],
      [t("Exchange", "Cambio"), "e4 c6 d4 d5 exd5 cxd5 Bd3 Nc6 c3 Nf6 Bf4 Bg4"],
      [t("Panov", "Panov"), "e4 c6 d4 d5 exd5 cxd5 c4 Nf6 Nc3 e6 Nf3 Bb4"],
      [t("Two Knights", "Dos caballos"), "e4 c6 Nf3 d5 Nc3 Bg4 h3 Bxf3 Qxf3 e6"],
      [t("Fantasy", "Fantasía"), "e4 c6 d4 d5 f3 e6 Nc3 Bb4 Bf4 Ne7"],
      [t("Quiet development", "Desarrollo tranquilo"), "e4 c6 Bc4 d5 exd5 cxd5 Bb3 Nc6"],
    ],
  ],
  [
    "b",
    t("Queen’s Gambit Declined", "Gambito de dama rehusado"),
    t(
      "Defend d5 with …e6, develop …Nf6 and …Be7, and castle. Look for …c5 to free the c8 bishop and contest the center.",
      "Sostén d5 con …e6, desarrolla …Cf6 y …Ae7 y enrócate. Busca …c5 para liberar el alfil de c8 y disputar el centro.",
    ),
    t(
      "The pin on f6 can make d5 vulnerable. After an exchange on d5 watch for a minority attack against c6.",
      "La clavada en f6 puede debilitar d5. Tras el cambio en d5 vigila el ataque de minorías sobre c6.",
    ),
    [
      [t("Orthodox", "Ortodoxa"), "d4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3 Nbd7"],
      [t("Exchange", "Cambio"), "d4 d5 c4 e6 Nc3 Nf6 cxd5 exd5 Bg5 Be7 e3 O-O"],
      [t("Early Nf3", "Cf3 temprano"), "d4 d5 c4 e6 Nf3 Nf6 Nc3 Be7 Bg5 O-O e3 Nbd7"],
      [t("Catalan setup", "Esquema catalán"), "d4 d5 c4 e6 Nf3 Nf6 g3 Be7 Bg2 O-O O-O dxc4"],
    ],
  ],
  [
    "b",
    t("Against the London", "Contra el sistema Londres"),
    t(
      "Contest d4 with …c5 before White finishes the e3–d4–c3 triangle. Bring pressure to b2 or exchange the active bishop on f4.",
      "Ataca d4 con …c5 antes de que se complete el triángulo e3–d4–c3. Presiona b2 o cambia el alfil activo de f4.",
    ),
    t(
      "Taking b2 can trap the queen after Rb1. Develop both knights before hunting pawns.",
      "Capturar b2 puede encerrar la dama tras Tb1. Desarrolla ambos caballos antes de buscar peones.",
    ),
    [
      [t("Early Bf4", "Af4 temprano"), "d4 d5 Bf4 Nf6 e3 c5 c3 Nc6 Nf3 Qb6"],
      [t("Knight first", "Primero el caballo"), "d4 d5 Nf3 Nf6 Bf4 c5 e3 Nc6 c3 Qb6"],
      [t("Jobava setup", "Esquema Jobava"), "d4 d5 Nc3 Nf6 Bf4 e6 Nb5 Na6 e3 c6"],
    ],
  ],
  [
    "b",
    t("English Opening", "Apertura inglesa"),
    t(
      "Meet the flank pawn with …e5. Knights on c6 and f6 support …d5, while a bishop on b4 can remove a defender.",
      "Responde al peón lateral con …e5. Los caballos en c6 y f6 apoyan …d5 y el alfil en b4 puede eliminar un defensor.",
    ),
    t(
      "The bishop on g2 can target b7 when the center clears. Check the long diagonal before trading on d5.",
      "El alfil en g2 puede atacar b7 cuando se abra el centro. Revisa la gran diagonal antes de cambiar en d5.",
    ),
    [
      [t("Four Knights", "Cuatro caballos"), "c4 e5 Nc3 Nf6 Nf3 Nc6 g3 Bb4 Bg2 O-O"],
      [t("Fianchetto", "Fianchetto"), "c4 e5 g3 Nf6 Bg2 d5 cxd5 Nxd5 Nc3 Nb6"],
    ],
  ],
  [
    "b",
    t("Réti Opening", "Apertura Réti"),
    t(
      "Occupy d5. Prepare …Nf6 and …e6 against c4 or build a broad center with …c5 when White plays g3.",
      "Ocupa d5. Prepara …Cf6 y …e6 frente a c4 o construye un centro amplio con …c5 ante g3.",
    ),
    t(
      "Leaving the long diagonal open invites a fork from g2. Look for a transposition if White plays d4.",
      "Abrir la gran diagonal permite ataques dobles desde g2. Busca una transposición si las blancas juegan d4.",
    ),
    [
      [t("Pressure on d5", "Presión en d5"), "Nf3 d5 c4 e6 g3 Nf6 Bg2 Be7 O-O O-O"],
      [t("Kingside fianchetto", "Fianchetto de rey"), "Nf3 d5 g3 Nf6 Bg2 c5 O-O Nc6 d3 e5"],
      [t("Transposition", "Transposición"), "Nf3 d5 d4 Nf6 c4 e6 Nc3 Be7 Bg5 O-O"],
    ],
  ],
];
export const courses = units.flatMap(([color, title, idea, trap, branches], i) =>
  branches.map(
    ([branch, moves], j): Line => ({
      id: "v1-" + i + "-" + j,
      title,
      idea,
      trap,
      branch,
      color,
      moves: moves.split(" "),
    }),
  ),
);
export function replay(moves: string[], fen = DEFAULT_POSITION) {
  const chess = new Chess(fen);
  return moves.map((san) => chess.move(san, { strict: true }));
}
export type Exercise = {
  fen: string;
  solutions: string[];
  title: Text;
  detail: Text;
  hint: Text;
  kind: "opening" | "tactic" | "ending" | "game" | "personal";
  last?: string;
  line?: string;
  ply?: number;
  source?: string;
  applied?: boolean;
  objective?: "decision" | "exact" | "recognition" | "tactic";
  correction?: boolean;
  /** Exact moves before a shuffled decision, for later blind review. */
  order?: string[];
};
export function lineDrills(line: Line): Exercise[] {
  const moves = replay(line.moves);
  return moves.flatMap((m, i) =>
    m.color !== line.color
      ? []
      : [
          {
            fen: m.before,
            solutions: [m.san],
            title: line.title,
            detail: line.branch,
            hint: line.idea,
            kind: "opening" as const,
            last: moves[i - 1]?.lan,
            line: line.id,
            ply: i,
          },
        ],
  );
}
type Objective = Pick<Exercise, "fen" | "solutions" | "kind" | "line" | "ply" | "objective" | "applied">;

// Only for upgrading RC1 snapshots. Never schedule or deduplicate using this key.
export function legacyExerciseKey(q: Objective) {
  const key = positionKey(q.fen);
  // An identical board can ask for different moves in two opening repertoires.
  if (q.line?.startsWith("shuffle-")) return q.line + "@" + key;
  if (q.applied) return "apply@" + key;
  return q.line?.startsWith("eco-") ? [q.line, q.ply, key].join("@") : key;
}
// FSRS v2. The position already includes side, castling and legal en passant.
// Keep source/ply for exact curricula, not for the same tactic in two games.
// Both answer order and the last displayed hint can change during a review.
export function exerciseKey(q: Objective) {
  const eco = q.kind === "opening" && q.line?.startsWith("eco-");
  const shuffle = q.kind === "opening" && q.line?.startsWith("shuffle-");
  const objective =
    q.objective ?? (q.kind === "personal" || eco ? "exact" : q.kind === "game" ? "tactic" : "decision");
  const context = shuffle
    ? [q.line]
    : eco || q.kind === "personal" || objective === "exact" || objective === "recognition"
      ? [q.line, q.ply]
      : [];
  return (
    "fsrs:2:" +
    JSON.stringify([
      positionKey(q.fen),
      q.kind,
      objective,
      !!q.applied,
      context,
      [...new Set(q.solutions)].sort(),
    ])
  );
}

// Session equivalence does not re-key FSRS cards or conflate unrelated goals.
export function questionKey(q: Exercise) {
  const kind = q.applied
    ? "apply"
    : (q.objective ?? (q.kind === "personal" ? "exact" : q.kind === "game" ? "tactic" : q.kind));
  const context = kind === "exact" ? [q.line, q.ply] : kind === "recognition" ? [q.detail.en] : [];
  return JSON.stringify([positionKey(q.fen), kind, ...context, [...new Set(q.solutions)].sort()]);
}
export function playableLine(items: Exercise[]) {
  const stop = items.findIndex(
    (q, i) =>
      q.correction && !!q.line && q.line === items[i + 1]?.line && (q.ply ?? 0) + 2 === items[i + 1]?.ply,
  );
  return stop < 0 ? items : items.slice(0, stop + 1);
}
export const book = courses.flatMap(lineDrills);
export const puzzles: Exercise[] = [
  {
    kind: "tactic",
    fen: replay("e4 e5 Qh5 Nc6 Bc4 Nf6".split(" ")).slice(-1)[0].after,
    solutions: ["Qxf7#"],
    title: t("Double pressure", "Doble presión"),
    detail: t("Mate in one", "Mate en una"),
    hint: t(
      "Which pawn near the king do the bishop and queen attack together?",
      "¿Qué peón junto al rey atacan juntos el alfil y la dama?",
    ),
  },
  {
    kind: "tactic",
    fen: replay("f3 e5 g4".split(" ")).slice(-1)[0].after,
    solutions: ["Qh4#"],
    title: t("Open diagonal", "Diagonal abierta"),
    detail: t("Mate in one", "Mate en una"),
    hint: t(
      "The f-pawn has left the king exposed along the h4 diagonal.",
      "El peón f dejó al rey expuesto por la diagonal de h4.",
    ),
  },
  {
    kind: "tactic",
    fen: "6k1/5ppp/8/8/8/8/8/4R1K1 w - - 0 1",
    solutions: ["Re8#"],
    title: t("Back rank", "Última fila"),
    detail: t("Mate in one", "Mate en una"),
    hint: t(
      "The pawns take away every flight square. Check on the last rank.",
      "Los peones bloquean las salidas. Da jaque en la última fila.",
    ),
  },
  {
    kind: "ending",
    fen: "7k/8/6K1/8/8/8/8/R7 w - - 0 1",
    solutions: ["Ra8#"],
    title: t("The final rank", "El último paso"),
    detail: t("Rook mate", "Mate de torre"),
    hint: t(
      "Your king covers the seventh rank near the corner. Move the rook to the eighth.",
      "Tu rey cubre la séptima fila junto al rincón. Lleva la torre a la octava.",
    ),
  },
  {
    kind: "ending",
    fen: "7k/P7/6K1/8/8/8/8/8 w - - 0 1",
    solutions: ["a8=Q#", "a8=R#"],
    title: t("Promote with check", "Corona con jaque"),
    detail: t("Mate in one", "Mate en una"),
    hint: t(
      "Convert the passed pawn into a piece that controls a rank.",
      "Convierte el peón pasado en una pieza que domine una fila.",
    ),
  },
  {
    kind: "ending",
    fen: "7k/8/5KQ1/8/8/8/8/8 w - - 0 1",
    solutions: ["Qg7#"],
    title: t("Close the box", "Cierra el cerco"),
    detail: t("Queen mate", "Mate de dama"),
    hint: t(
      "Protect the queen with your king and give a contact check.",
      "Protege la dama con tu rey y da jaque desde una casilla contigua.",
    ),
  },
];
