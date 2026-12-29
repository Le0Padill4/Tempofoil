import { series } from "../dossier-editorial";
import { notationText } from "../notation";

/** Ideas for study. These do not establish that any target move is legal in the current position. */
const routes: readonly (readonly [string, RegExp, string, string])[] = [
  [
    "najdorf",
    /Najdorf/,
    "Con a6, las negras preparan b5. Las blancas pueden presionar d6 y vigilar d5. Si las negras avanzan e5, compara el espacio ganado con la casilla que dejan en d5.",
    "With a6 Black prepares b5. White can press d6 and watch d5. If Black pushes e5, weigh the space gained against the square left behind on d5.",
  ],
  [
    "accelerated-dragon",
    /Accelerated Dragon|Hyperaccelerated Dragon/,
    "Si el peón sigue en d7, las negras buscan d5 de una vez. Los peones blancos en c4 y e4 pueden impedirlo con la formación Maróczy. Antes de atacar en un flanco, cuenta las piezas que luchan por d5.",
    "With the pawn still on d7, Black looks for d5 in one move. White can hold it back with pawns on c4 and e4 in the Maróczy Bind. Count the pieces contesting d5 before attacking on either wing.",
  ],
  [
    "dragon",
    /^Dragon/,
    "El alfil de g7 puede apuntar a c3. Si las blancas enrocan largo, el ataque blanco por la columna h compite con la presión negra por la columna c. Busca qué cambio de alfiles ayuda a cada rey.",
    "The g7 bishop can bear down on c3. When White castles long, a white attack on the h-file races Black’s pressure on the c-file. Ask which bishop trade helps each king.",
  ],
  [
    "classical-sicilian",
    /^Classical/,
    "Con caballos en c6 y f6, las negras disputan d4 y e4. Las blancas pueden desarrollar el alfil a g5 para incomodar al caballo de f6. Comprueba si el centro admite d5 antes de mover peones del flanco.",
    "With knights on c6 and f6 Black contests d4 and e4. White can develop a bishop to g5 to put pressure on f6. Check whether the center permits d5 before moving flank pawns.",
  ],
  [
    "closed-sicilian",
    /^Closed/,
    "Si no se cambia en d4, las blancas pueden apoyar e4 desde c3, llevar el alfil a g2 y preparar f4. Las negras ganan espacio con los peones a y b. Valora cuándo abrir el centro contra un ataque lateral.",
    "If there is no trade on d4, White can support e4 from c3, bring a bishop to g2 and prepare f4. Black gains space with the a- and b-pawns. Look for a central response to a wing attack.",
  ],
  [
    "sveshnikov",
    /Sveshnikov|Lasker-Pelikan/,
    "Tras e5, las blancas buscan un caballo en d5 y presión sobre d6. Las negras pueden usar la pareja de alfiles y una ruptura con f5. Comprueba cuánto tardaría cada bando en mejorar su peor pieza.",
    "After e5, White looks for a knight on d5 and pressure on d6. Black can use the bishop pair and a break with f5. Compare the time each side needs to improve its worst piece.",
  ],
  [
    "scheveningen",
    /^Scheveningen/,
    "Los peones negros de d6 y e6 forman una barrera. Las blancas pueden avanzar g4 para molestar al caballo de f6, pero abrir el centro con d5 puede exponer a su propio rey.",
    "The black pawns on d6 and e6 form a barrier. White can advance g4 to dislodge the f6 knight, but a central break with d5 may expose White’s king.",
  ],
  [
    "morra",
    /^Smith-Morra/,
    "Si se acepta el peón de c3, las blancas necesitan activar enseguida sus torres por c y d. Las negras intentan terminar el desarrollo sin devolver el material en malas condiciones. Si se rehúsa el gambito, vuelve a contar los peones.",
    "If Black accepts the c3 pawn, White needs the rooks active on c and d quickly. Black aims to complete development without returning material on unfavorable terms. If the gambit is declined, count the pawns again.",
  ],
  [
    "alapin",
    /Alapin/,
    "El peón de c3 prepara d4, pero quita una casilla al caballo de b1. Las negras pueden cuestionar e4 con el caballo de f6 o jugar d5 antes de que las blancas afiancen el centro.",
    "The c3 pawn prepares d4 but occupies the b1 knight’s natural square. Black can challenge e4 with the f6 knight or play d5 before White consolidates the center.",
  ],
  [
    "sicilian",
    /.*/,
    "Desde c5 las negras presionan d4 sin ocupar e5. Si cambian su peón c por el peón d, compara la presión por la columna c con la actividad blanca por la columna d.",
    "From c5 Black presses d4 without occupying e5. If Black trades the c-pawn for White’s d-pawn, compare pressure on the c-file with White’s activity on the d-file.",
  ],
];
const caro: typeof routes = [
  [
    "panov",
    /Panov/,
    "Al presionar d5 con c4, las blancas buscan líneas para sus piezas. Si d4 queda aislado, prepara su avance antes de que las negras bloqueen d5 y cambien las piezas de ataque.",
    "By pressing d5 with c4, White seeks open lines. If d4 becomes isolated, prepare its advance before Black blockades d5 and trades the attacking pieces.",
  ],
  [
    "caro-advance",
    /^Advance/,
    "El peón blanco de e5 gana espacio y restringe f6. Las negras pueden sacar el alfil de c8 antes de e6 y preparar c5 contra d4. Para las blancas importa sostener la base de la cadena.",
    "The white e5 pawn takes space and restricts f6. Black can develop the c8 bishop before e6 and prepare c5 against d4. White needs to support the base of the chain.",
  ],
  [
    "caro-exchange",
    /^Exchange/,
    "Con peones bloqueados en d4 y d5, las blancas pueden usar la columna e y mirar al rey desde d3. Las negras pueden usar la columna c y avanzar b5 y b4 contra un peón de c3.",
    "With pawns locked on d4 and d5, White can use the e-file and aim at the king from d3. Black can use the c-file and push b5 and b4 against a pawn on c3.",
  ],
  [
    "caro-classical",
    /^Classical/,
    "Tras el cambio en e4, el alfil de f5 puede atacar al caballo blanco antes de e6. Si las blancas ganan espacio con h4, busca la retirada del alfil y revisa qué rey estará más seguro.",
    "After the trade on e4 the bishop on f5 can attack the white knight before e6. If White takes space with h4, find a retreat for the bishop and compare king safety.",
  ],
  [
    "caro",
    /.*/,
    "El peón de c6 respalda d5. Las blancas eligen si avanzar e5, cambiar en d5 o defender e4. Las negras buscan desarrollar el alfil de c8 antes de que e6 le cierre la diagonal.",
    "The c6 pawn supports d5. White chooses between advancing e5, trading on d5 and defending e4. Black aims to develop the c8 bishop before e6 closes its diagonal.",
  ],
];
export function planFor(opening: string) {
  const split = opening.indexOf(":");
  const family = (split < 0 ? opening : opening.slice(0, split)).trim();
  const branch = opening.slice(split + 1).trim();
  const options = family === "Sicilian Defense" ? routes : family === "Caro-Kann Defense" ? caro : [];
  const found = options.find((row) => row[1].test(branch));
  if (found) return { id: found[0], es: found[2], en: found[3] };
  const prior = series.find((s) => s.family === family);
  if (prior) return { id: family, es: notationText(prior.transition[0], "es"), en: prior.transition[1] };
}
