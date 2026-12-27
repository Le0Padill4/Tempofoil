import { copy as t, type Exercise } from "./courses";

// Original small-material studies. All optimal outcomes, including ties, are accepted.
// The app has no tablebase dependency. See docs/exercises.md for the verification record.
export const extras: Exercise[] = [
  {
    kind: "tactic",
    fen: "q3k3/8/8/3N4/5P2/8/7K/8 w - - 0 1",
    solutions: ["Nc7+"],
    title: t("Two targets", "Dos objetivos"),
    detail: t("Win the queen with a knight fork.", "Gana la dama con un ataque doble de caballo."),
    hint: t(
      "A knight check cannot be blocked. Look for a square from which the knight also attacks a8. After taking the queen, keep your f-pawn.",
      "Un jaque de caballo no se puede bloquear. Busca una casilla desde la que el caballo también ataque a8. Conserva el peón de f tras capturar la dama.",
    ),
  },
  {
    kind: "tactic",
    fen: "8/q4k2/7K/8/8/8/8/6R1 w - - 0 1",
    solutions: ["Rg7+"],
    title: t("Shield on the seventh", "Escudo en la séptima"),
    detail: t("Force the king away from the queen.", "Obliga al rey a apartarse de la dama."),
    hint: t(
      "The king on h6 protects the rook’s checking square. When the black king steps off the seventh rank, the queen is exposed.",
      "El rey de h6 protege la casilla de jaque de la torre. Cuando el rey negro se aparta de la séptima fila, la dama queda expuesta.",
    ),
  },
  {
    kind: "tactic",
    fen: "8/8/4Q3/3K4/8/1k6/8/5b2 b - - 0 1",
    solutions: ["Bc4+"],
    title: t("Rescue on a diagonal", "Rescate en diagonal"),
    detail: t("Draw by winning the white queen.", "Haz tablas ganando la dama blanca."),
    hint: t(
      "Line up the bishop, enemy king and queen. Your king protects c4. A lone bishop cannot force mate after the queen falls.",
      "Alinea el alfil, el rey rival y la dama. Tu rey protege c4. Tras capturar la dama, el alfil solo no puede dar mate.",
    ),
  },
  {
    kind: "tactic",
    fen: "k7/3q4/8/8/N7/8/8/R6K w - - 0 1",
    solutions: ["Nb6+"],
    title: t("Open the file", "Abre la columna"),
    detail: t("Win the queen with a double check.", "Gana la dama con un jaque doble."),
    hint: t(
      "Moving the knight uncovers the rook. Find the jump that also checks the king and attacks d7. Both checks force the king to move.",
      "Al mover el caballo descubres la torre. Busca el salto que también da jaque y ataca d7. El jaque doble obliga al rey a moverse.",
    ),
  },
  {
    kind: "ending",
    fen: "8/4k3/8/8/4K3/4P3/8/8 w - - 0 1",
    solutions: ["Kd5", "Ke5", "Kf5"],
    title: t("Key squares", "Casillas clave"),
    detail: t("Keep a winning king and pawn ending.", "Conserva la victoria en el final de rey y peón."),
    hint: t(
      "For the e3 pawn, the three key squares lie two ranks ahead. Occupying any one of them lets your king escort the pawn.",
      "Para el peón de e3 hay tres casillas clave dos filas por delante. Si ocupas cualquiera de ellas, tu rey podrá escoltar al peón.",
    ),
  },
  {
    kind: "ending",
    fen: "8/8/8/3k4/8/4K3/4P3/8 b - - 0 1",
    solutions: ["Ke5"],
    title: t("Direct opposition", "Oposición directa"),
    detail: t("Hold the draw against a central pawn.", "Mantén las tablas contra un peón central."),
    hint: t(
      "Face the white king on its file with one square between the kings. The king blocks its own pawn and must step aside or retreat.",
      "Enfrenta al rey blanco en su columna dejando una casilla entre ambos reyes. El rey blanco bloquea su propio peón y tiene que apartarse o retroceder.",
    ),
  },
  {
    kind: "ending",
    fen: "8/4k3/4P3/4K3/8/8/8/8 b - - 0 1",
    solutions: ["Ke8"],
    title: t("The final blockade", "El último bloqueo"),
    detail: t("Retreat to the only drawing square.", "Retrocede a la única casilla que garantiza tablas."),
    hint: t(
      "Stay on the pawn’s file. From the promotion square, you can mirror the attacking king when it steps to either side.",
      "Mantente en la columna del peón. Desde la casilla de coronación podrás seguir al rey atacante cuando se desplace a un lado.",
    ),
  },
  {
    kind: "ending",
    fen: "8/8/8/5k2/P7/8/7K/8 b - - 0 1",
    solutions: ["Ke4", "Ke5", "Ke6"],
    title: t("Inside the square", "Dentro del cuadrado"),
    detail: t("Catch the passed pawn and draw.", "Alcanza al peón pasado y haz tablas."),
    hint: t(
      "Imagine a square from a4 to a8 and across to e8. Enter the square now. Your king can then meet the pawn before it escapes.",
      "Imagina un cuadrado desde a4 hasta a8 y de ahí hasta e8. Entra en él ahora. Tu rey podrá alcanzar al peón antes de que escape.",
    ),
  },
  {
    kind: "ending",
    fen: "8/8/8/8/6k1/8/P7/7K w - - 0 1",
    solutions: ["a4"],
    title: t("The extra tempo", "Un tiempo de ventaja"),
    detail: t("Win the race to promotion.", "Gana la carrera hacia la coronación."),
    hint: t(
      "The pawn still has its initial two-square move. Use it to keep the black king outside the catching square.",
      "El peón aún conserva su avance inicial de dos casillas. Aprovéchalo para dejar al rey negro fuera del cuadrado.",
    ),
  },
  {
    kind: "ending",
    fen: "8/k1P5/2K5/8/8/8/8/8 w - - 0 1",
    solutions: ["c8=R", "Kd7", "Kd6"],
    title: t("Leave an escape", "Deja una salida"),
    detail: t("Keep the win without stalemating Black.", "Conserva la victoria sin ahogar al rey negro."),
    hint: t(
      "A new queen would cover a6 and leave Black without a move. A rook leaves a6 free. Moving your king to the d-file first also preserves the win.",
      "Una nueva dama cubriría a6 y dejaría al rey negro sin jugadas. Una torre deja libre a6. También ganas si primero llevas tu rey a la columna d.",
    ),
  },
];
