import { Chess, type Square } from "chess.js";
import { positionKey } from "./eco";
import type { Text } from "./courses";

function copy(es: string, en: string): Text {
  return { es, en };
}
type Concept = "base" | "space" | "exchange" | "tempo" | "development" | "defender";
export const concepts: Record<Concept, Text> = {
  base: copy("Atacar la base", "Attack the base"),
  space: copy("Ganar espacio", "Claim space"),
  exchange: copy("Cambiar la estructura", "Change the structure"),
  tempo: copy("Ganar un tiempo", "Gain a tempo"),
  development: copy("Activar una pieza", "Activate a piece"),
  defender: copy("Presionar al defensor", "Pressure the defender"),
};
export type BranchLesson = {
  name: Text;
  // SAN from the fork, ending the preview at the vertical bar.
  moves: string;
  plan: Text;
  idea: Text;
  goal: Text;
  breakIdea: Text;
  target: Square;
  concept: Concept;
};
type Pair = { id: string; prefix: string; branches: [BranchLesson, BranchLesson] };
export const batches: { id: string; pairs: Pair[] }[] = [
  {
    id: "central-01",
    pairs: [
      {
        id: "italian-spanish",
        prefix: "e4 e5 Nf3 Nc6",
        branches: [
          {
            name: copy("Italiana", "Italian Game"),
            moves: "Bc4 | Bc5 c3 Nf6 d4",
            concept: "tempo",
            target: "e5",
            plan: copy(
              "Atacar f7 y ganar tiempo sobre el alfil de c5.",
              "Target f7 and gain time against the bishop on c5.",
            ),
            idea: copy(
              "En c4 el alfil mira f7. Con c3 preparas d4 y puedes recapturar con un peón si las negras cambian en el centro.",
              "On c4 the bishop eyes f7. With c3 you prepare d4 and can recapture with a pawn if Black exchanges in the center.",
            ),
            goal: copy(
              "Ataca dos objetivos con el peón central.",
              "Attack two targets with the central pawn.",
            ),
            breakIdea: copy(
              "El peón de d4 ataca e5 y el alfil de c5. Tras un cambio en d4, comprueba si el peón de c3 puede recapturar.",
              "The d4 pawn hits e5 and the bishop on c5. After an exchange on d4, check whether the c3 pawn can recapture.",
            ),
          },
          {
            name: copy("Española", "Ruy Lopez"),
            moves: "Bb5 | a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 d6 c3 O-O d4",
            concept: "defender",
            target: "e5",
            plan: copy(
              "Presionar al caballo que defiende e5 y conservar el alfil tras ...a6.",
              "Pressure the knight guarding e5 and keep the bishop after ...a6.",
            ),
            idea: copy(
              "En b5 el alfil apunta al caballo de c6, defensor de e5. Retíralo a a4 y luego a b3 si los peones negros lo persiguen.",
              "From b5 the bishop targets the c6 knight guarding e5. Retreat to a4 and then b3 if Black chases it with pawns.",
            ),
            goal: copy(
              "Disputa el centro con el peón apoyado desde el flanco.",
              "Challenge the center with a pawn backed by a flank pawn.",
            ),
            breakIdea: copy(
              "Con la torre detrás de e4 y el alfil en b3, d4 impugna e5. El peón de c3 sostiene el avance.",
              "With the rook behind e4 and the bishop on b3, d4 challenges e5. The c3 pawn backs the push.",
            ),
          },
        ],
      },
      {
        id: "caro",
        prefix: "e4 c6 d4 d5",
        branches: [
          {
            name: copy("Caro-Kann del avance", "Caro-Kann Advance"),
            moves: "e5 | Bf5 Nf3 e6 Be2 c5",
            concept: "base",
            target: "d4",
            plan: copy(
              "Atacar la base de la cadena blanca tras sacar el alfil de c8.",
              "Strike at White’s pawn chain after developing the c8 bishop.",
            ),
            idea: copy(
              "El peón blanco de e5 controla f6. Con negras, saca el alfil a f5 antes de cerrar su diagonal con ...e6.",
              "White’s e5 pawn controls f6. As Black, bring your bishop to f5 before closing its diagonal with ...e6.",
            ),
            goal: copy(
              "Socava el peón que sostiene la cadena rival.",
              "Undermine the pawn supporting the opposing chain.",
            ),
            breakIdea: copy(
              "El peón llega de c6 a c5 y ataca d4, la base que sostiene e5. Se abre c6 para el caballo de b8.",
              "The pawn goes from c6 to c5 and attacks d4, the base supporting e5. This frees c6 for the b8 knight.",
            ),
          },
          {
            name: copy("Caro-Kann del cambio", "Caro-Kann Exchange"),
            moves: "exd5 cxd5 | c4 Nf6 Nc3",
            concept: "exchange",
            target: "d5",
            plan: copy(
              "Entrar en el ataque Panov y aumentar la presión sobre d5.",
              "Enter the Panov Attack and increase pressure on d5.",
            ),
            idea: copy(
              "Tras el cambio, el peón negro de c6 acaba en d5. Juega c4 antes de poner el caballo en c3, donde también atacará d5.",
              "After the exchange Black’s c6 pawn stands on d5. Play c4 before putting the knight on c3, where it also attacks d5.",
            ),
            goal: copy(
              "Cuestiona el peón central antes de ocupar la casilla del caballo.",
              "Challenge the central pawn before occupying the knight’s square.",
            ),
            breakIdea: copy(
              "Con c4 atacas d5. Si cambias en d5 y pierdes ambos peones vecinos, el de d4 quedará aislado. Busca actividad para compensarlo.",
              "With c4 you attack d5. If you exchange on d5, your d4 pawn becomes isolated without neighboring pawns. Seek piece activity in return.",
            ),
          },
        ],
      },
      {
        id: "sicilian",
        prefix: "e4 c5",
        branches: [
          {
            name: copy("Siciliana abierta", "Open Sicilian"),
            moves: "Nf3 d6 d4 cxd4 Nxd4 | Nf6 Nc3",
            concept: "development",
            target: "c5",
            plan: copy(
              "Recapturar en d4 con el caballo y defender e4 con el otro.",
              "Recapture on d4 with a knight and defend e4 with the other.",
            ),
            idea: copy(
              "El caballo de f3 llega a d4 y deja paso al peón f. El de b1 puede ir a c3 cuando ...Cf6 ataque e4.",
              "The f3 knight reaches d4, clearing the f-pawn’s path. The b1 knight can go to c3 when ...Nf6 attacks e4.",
            ),
            goal: copy(
              "Abre el centro y prepara una recaptura con pieza.",
              "Open the center and prepare to recapture with a piece.",
            ),
            breakIdea: copy(
              "Con d4 ofreces un peón central por el de c5. Tras la recaptura del caballo, las negras disponen de una columna c semiabierta.",
              "With d4 you offer a central pawn for the c5 pawn. After the knight recaptures, Black has a half-open c-file.",
            ),
          },
          {
            name: copy("Siciliana Alapin", "Alapin Sicilian"),
            moves: "c3 | Nf6 e5 Nd5 d4",
            concept: "space",
            target: "c5",
            plan: copy(
              "Sostener d4 con el peón c y buscar otra ruta para el caballo de b1.",
              "Support d4 with the c-pawn and find a different route for the b1 knight.",
            ),
            idea: copy(
              "El peón de c3 ocupa la casilla natural del caballo. A cambio, si ...cxd4 puedes responder cxd4 y conservar dos peones centrales.",
              "The c3 pawn occupies the knight’s natural square. In return, after ...cxd4 you can play cxd4 and keep two central pawns.",
            ),
            goal: copy(
              "Refuerza el peón avanzado mientras atacas el flanco.",
              "Reinforce the advanced pawn while attacking the flank.",
            ),
            breakIdea: copy(
              "Desde d4 el peón protege e5 y amenaza al de c5. Si recapturas desde c3, el caballo de b1 recupera esa casilla.",
              "From d4 the pawn guards e5 and attacks c5. Recapturing from c3 frees that square for the b1 knight.",
            ),
          },
        ],
      },
      {
        id: "queens-gambit",
        prefix: "d4 d5 c4",
        branches: [
          {
            name: copy("Gambito de dama aceptado", "Queen’s Gambit Accepted"),
            moves: "dxc4 | Nf3 Nf6 e3 e6 Bxc4 c5",
            concept: "development",
            target: "d4",
            plan: copy(
              "Recuperar el peón de c4 desarrollando el alfil de f1.",
              "Recover the c4 pawn while developing the f1 bishop.",
            ),
            idea: copy(
              "El peón negro sale de d5. Tras Cf3 y e3, tu alfil de f1 recupera el peón de c4. El peón de e6 bloquea el camino hacia f7.",
              "Black’s pawn leaves d5. After Nf3 and e3 the f1 bishop recovers the c4 pawn. Black’s e6 pawn blocks its route toward f7.",
            ),
            goal: copy(
              "Presiona el centro antes de que el rival consolide su desarrollo.",
              "Challenge the center before the opponent completes development.",
            ),
            breakIdea: copy(
              "Las negras atacan d4 con ...c5. Si cambian allí y las blancas recapturan con el peón e, quedará un peón aislado en d4.",
              "Black attacks d4 with ...c5. If Black exchanges there and White recaptures with the e-pawn, White has an isolated pawn on d4.",
            ),
          },
          {
            name: copy("Gambito de dama declinado", "Queen’s Gambit Declined"),
            moves: "e6 | Nc3 Nf6 Nf3 Be7 Bg5 O-O e3 Nbd7 Rc1 c6 Bd3 dxc4 Bxc4 Nd5 Bxe7 Qxe7 O-O e5",
            concept: "defender",
            target: "d4",
            plan: copy(
              "Desarrollar el caballo a c3 para presionar un centro aún sostenido por e6.",
              "Develop the knight to c3 to press a center still supported by e6.",
            ),
            idea: copy(
              "El peón negro de e6 sostiene d5 y limita al alfil de c8. El caballo de c3 suma presión sobre d5 junto al peón c4.",
              "Black’s e6 pawn supports d5 and limits the c8 bishop. On c3 the knight joins the c4 pawn in putting pressure on d5.",
            ),
            goal: copy(
              "Prepara la salida del alfil de dama y ataca el centro.",
              "Prepare the queen’s bishop’s development and challenge the center.",
            ),
            breakIdea: copy(
              "Con ...e5 las negras atacan d4 y despejan e6. El caballo de d7 sostiene e5 y debe moverse para liberar por completo al alfil de c8.",
              "Black attacks d4 and clears e6 with ...e5. The d7 knight supports e5 and must move before the c8 bishop’s diagonal fully opens.",
            ),
          },
        ],
      },
    ],
  },
  {
    id: "structures-02",
    pairs: [
      {
        id: "french",
        prefix: "e4 e6 d4 d5",
        branches: [
          {
            name: copy("Francesa del avance", "French Advance"),
            moves: "e5 | c5 c3 Nc6",
            concept: "base",
            target: "d4",
            plan: copy(
              "Atacar d4 antes de desplegar el caballo de dama.",
              "Hit d4 before developing the queen’s knight.",
            ),
            idea: copy(
              "El alfil negro de c8 aún está encerrado. El avance ...c5 sale de c7 en un paso y permite sumar el caballo de c6 contra d4.",
              "Black’s c8 bishop is still blocked. The ...c5 push takes one move from c7 and lets the c6 knight join the attack on d4.",
            ),
            goal: copy(
              "Ataca la cadena por el costado antes de desarrollar el caballo.",
              "Attack the chain from the flank before developing the knight.",
            ),
            breakIdea: copy(
              "Con ...c5 fijas la atención en d4. Si ese peón avanza o captura, e5 pierde su apoyo de peón.",
              "With ...c5 you target d4. If that pawn advances or captures, e5 loses its pawn support.",
            ),
          },
          {
            name: copy("Francesa del cambio", "French Exchange"),
            moves: "exd5 exd5 | Bd3 Nf6 Nf3 Bd6 O-O O-O c4",
            concept: "exchange",
            target: "d5",
            plan: copy(
              "Romper la simetría tras colocar el alfil blanco en d3.",
              "Break the symmetry after posting White’s bishop on d3.",
            ),
            idea: copy(
              "La columna e queda sin peones. Ambos alfiles claros pueden salir y el de d3 apunta hacia h7. El avance c4 cambia la estructura.",
              "Both e-pawns have left the e-file. Both light-squared bishops can develop and the bishop on d3 eyes h7. The c4 push changes the structure.",
            ),
            goal: copy(
              "Rompe la simetría atacando el peón central rival.",
              "Break symmetry by challenging the opposing central pawn.",
            ),
            breakIdea: copy(
              "Con c4 atacas d5. Tras un cambio en c4, el alfil de d3 puede recapturar. El peón de d4 quedaría aislado.",
              "With c4 you attack d5. After an exchange on c4, the d3 bishop can recapture. The d4 pawn would be isolated.",
            ),
          },
        ],
      },
      {
        id: "london",
        prefix: "d4 d5 Bf4 Nf6",
        branches: [
          {
            name: copy("Londres clásico", "Classical London"),
            moves: "e3 | e6 Nf3 Bd6 Bxd6 Qxd6 Nbd2 O-O Bd3 c5",
            concept: "base",
            target: "d4",
            plan: copy(
              "Reservar c3 para un peón y desarrollar el caballo de dama por d2.",
              "Reserve c3 for a pawn and develop the queen’s knight via d2.",
            ),
            idea: copy(
              "Con e3 sostienes d4 y liberas el alfil de f1. Al llevar el caballo a d2 conservas la opción de c3 contra ...c5.",
              "With e3 you support d4 and free the f1 bishop. Developing the knight to d2 keeps c3 available against ...c5.",
            ),
            goal: copy(
              "Cuestiona el centro antes de que llegue otro peón de apoyo.",
              "Test the center before another supporting pawn arrives.",
            ),
            breakIdea: copy(
              "Las negras atacan d4 con ...c5. El peón de e3 ya lo sostiene y c3 puede reforzarlo porque el caballo eligió d2.",
              "Black hits d4 with ...c5. The e3 pawn already defends it and c3 can reinforce it because the knight chose d2.",
            ),
          },
          {
            name: copy("Londres Jobava", "Jobava London"),
            moves: "Nc3 | c5 e3",
            concept: "development",
            target: "d4",
            plan: copy(
              "Preparar un salto de caballo a b5 a cambio de bloquear el peón c.",
              "Prepare a knight jump to b5 at the cost of blocking the c-pawn.",
            ),
            idea: copy(
              "El caballo de c3 puede saltar a b5 y sumarse al alfil de f4 contra c7. Antes de saltar calcula la respuesta rival.",
              "The c3 knight eyes b5, from where it could join the f4 bishop against c7. Calculate Black’s reply before jumping.",
            ),
            goal: copy(
              "Presiona el centro mientras el caballo bloquea el avance del peón lateral.",
              "Press the center while the knight blocks a flank pawn’s advance.",
            ),
            breakIdea: copy(
              "Con ...c5 las negras atacan d4 de inmediato. El caballo blanco ocupa c3, así que e3 ofrece otra forma de sostener d4.",
              "Black attacks d4 at once with ...c5. White’s knight occupies c3, so e3 offers another way to support d4.",
            ),
          },
        ],
      },
      {
        id: "open-games",
        prefix: "e4 e5",
        branches: [
          {
            name: copy("Vienesa", "Vienna Game"),
            moves: "Nc3 | Nf6 f4",
            concept: "development",
            target: "e5",
            plan: copy(
              "Proteger e4 antes de desafiar el centro con el peón f.",
              "Protect e4 before challenging the center with the f-pawn.",
            ),
            idea: copy(
              "El caballo en c3 protege e4 y controla d5. Si las negras juegan ...Cf6, el avance f4 añade un segundo frente a la lucha central.",
              "The knight on c3 guards e4 and controls d5. If Black plays ...Nf6, the f4 push opens another front in the central fight.",
            ),
            goal: copy(
              "Ataca el centro rival con apoyo de una pieza ya desarrollada.",
              "Attack the opposing center after developing a piece.",
            ),
            breakIdea: copy(
              "Con f4 atacas e5, pero abres la diagonal hacia tu rey. El caballo de c3 defiende e4 si las negras contraatacan.",
              "With f4 you hit e5 but open a diagonal toward your king. The c3 knight covers e4 if Black counterattacks.",
            ),
          },
          {
            name: copy("Gambito de rey", "King’s Gambit"),
            moves: "f4 exf4 | Nf3 g5 h4",
            concept: "tempo",
            target: "g5",
            plan: copy(
              "Contener el jaque de dama en h4 con el caballo de f3.",
              "Meet the threat of a queen check on h4 with the f3 knight.",
            ),
            idea: copy(
              "Tras ...exf4 las blancas han cedido un peón. Cf3 controla h4 y prepara el enroque. Abrir líneas exige vigilar ambos reyes.",
              "After ...exf4 White is down a pawn. Nf3 controls h4 and prepares castling. Opening lines calls for attention to both kings.",
            ),
            goal: copy(
              "Ataca el peón que sostiene el material de ventaja rival.",
              "Challenge the pawn protecting the opponent’s extra pawn.",
            ),
            breakIdea: copy(
              "Desde h4 el peón ataca g5, apoyo del peón negro de f4. Si las negras juegan ...g4, el caballo de f3 queda amenazado.",
              "From h4 the pawn strikes g5, which supports Black’s f4 pawn. If Black plays ...g4, the f3 knight comes under attack.",
            ),
          },
        ],
      },
      {
        id: "indian",
        prefix: "d4 Nf6 c4 g6 Nc3",
        branches: [
          {
            name: copy("Defensa Grünfeld", "Grünfeld Defense"),
            moves: "d5 | cxd5 Nxd5 e4 Nxc3 bxc3 Bg7 Nf3 c5",
            concept: "exchange",
            target: "d4",
            plan: copy(
              "Cambiar el caballo de d5 en c3 y presionar los peones blancos desde g7.",
              "Exchange the d5 knight on c3 and pressure the white center from g7.",
            ),
            idea: copy(
              "Con ...d5 permites un gran centro blanco tras los cambios. El alfil en g7 y el peón en c5 pueden concentrarse sobre d4.",
              "With ...d5 you allow a large white center after exchanges. The bishop on g7 and the pawn on c5 can focus on d4.",
            ),
            goal: copy(
              "Suma un segundo ataque al objetivo del alfil de la gran diagonal.",
              "Add a second attack against the long-diagonal bishop’s target.",
            ),
            breakIdea: copy(
              "El caballo negro de f6 ya se cambió. El alfil de g7 alcanza d4 por f6 y e5, y ...c5 añade otro ataque.",
              "Black’s f6 knight has been exchanged. The g7 bishop reaches d4 through f6 and e5, and ...c5 adds another attack.",
            ),
          },
          {
            name: copy("India de rey", "King’s Indian Defense"),
            moves: "Bg7 | e4 d6 Nf3 O-O Be2 e5",
            concept: "space",
            target: "d4",
            plan: copy(
              "Enrocar antes de disputar el centro con el peón e.",
              "Castle before challenging the center with the e-pawn.",
            ),
            idea: copy(
              "Desde g7 el alfil protege al caballo de f6. El peón de d6 sostiene ...e5. Si las blancas cierran con d5, revisa la ruptura ...f5.",
              "From g7 the bishop protects the f6 knight. The d6 pawn supports ...e5. If White closes with d5, consider preparing ...f5.",
            ),
            goal: copy(
              "Disputa el centro con un peón ya respaldado.",
              "Contest the center with a supported pawn.",
            ),
            breakIdea: copy(
              "El peón de e5 ataca d4 y recibe apoyo desde d6. Si el centro se cierra, el caballo de f6 bloquea por ahora el avance ...f5.",
              "The e5 pawn attacks d4 and receives support from d6. If the center closes, the f6 knight blocks ...f5 for now.",
            ),
          },
        ],
      },
    ],
  },
];
export const comparisons = batches.flatMap((batch) => batch.pairs);
export function example(pair: Pair, branch: BranchLesson) {
  const board = new Chess();
  const prefix = pair.prefix.split(" ");
  for (const s of prefix) board.move(s, { strict: true });
  const [preview, continuation] = branch.moves.split(" | ");
  const path = [...preview.split(" "), ...continuation.split(" ")].map((s) =>
    board.move(s, { strict: true }),
  );
  const stop = preview.split(" ").length;
  const strike = [...path].reverse().find((m) => {
    if (m.piece !== "p" || m.captured) return false;
    const board = new Chess(m.after);
    return (
      board.get(branch.target)?.color === board.turn() &&
      board.attackers(branch.target, m.color).includes(m.to)
    );
  });
  if (!strike) throw Error(`No contact for ${pair.id}`);
  const after = new Chess(strike.after);
  if (after.get(branch.target)?.type !== "p" || after.get(branch.target)?.color !== after.turn())
    throw Error("Missing target " + pair.id);
  return { start: path[0].before, path, stop, strike, preview: path[stop - 1].after };
}
const notes = new Map<string, BranchLesson>();
export function strategicNote(before: string, san: string) {
  if (!notes.size) {
    for (const pair of comparisons)
      for (const branch of pair.branches) {
        const { strike } = example(pair, branch);
        notes.set(positionKey(strike.before) + " " + strike.san, branch);
      }
  }
  return notes.get(positionKey(before) + " " + san);
}
