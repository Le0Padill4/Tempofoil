import type { Square } from "chess.js";
import { copy as t, type Text } from "./courses";

export const modes = {
  threat: t("Predict the threat", "Anticipar la amenaza"),
  opening: t("Play the opening", "Jugar la apertura"),
  purpose: t("Explain the move", "Explicar la jugada"),
  candidates: t("Compare candidates", "Comparar candidatas"),
  mistake: t("Spot the mistake", "Detectar el error"),
  break: t("Find the pawn break", "Encontrar la ruptura"),
  piece: t("Improve the worst piece", "Activar la pieza peor situada"),
  plan: t("Choose a plan", "Elegir un plan"),
  recognize: t("Name the opening", "Reconocer la apertura"),
  transpose: t("Spot a transposition", "Identificar una transposición"),
  tactics: t("Finish the combination", "Completar la combinación"),
  surprise: t("Meet a surprise", "Responder a una sorpresa"),
  structure: t("Compare pawn structures", "Comparar estructuras"),
  retry: t("Retry a personal mistake", "Repetir un error propio"),
  beyond: t("Play beyond theory", "Jugar fuera de la teoría"),
};
export type WorkshopMode = keyof typeof modes;
export type Lesson = {
  setup: string;
  line: string;
  ask: Text;
  hint: Text;
  why: Text;
  focus: Square[];
  // The first entry is the key. Presentation rotates choices before display.
  choices?: [Text, Text, ...Text[]];
  compare?: string;
  alternate?: { san: string; reason: Text };
};
export const same = t("Same position", "Misma posición");
export const different = t("Different positions", "Posiciones distintas");
export const lessons: Record<Exclude<WorkshopMode, "break" | "retry">, Lesson[]> = {
  threat: [
    {
      setup: "e4 e5 Bc4 Nc6 Qh5 Nf6",
      line: "Qxf7#",
      ask: t(
        "Black chased your queen. Play the threat Black overlooked.",
        "Las negras atacaron tu dama. Ejecuta la amenaza que pasaron por alto.",
      ),
      hint: t(
        "Where do the bishop and queen aim together?",
        "¿A qué casilla apuntan el alfil y la dama a la vez?",
      ),
      why: t(
        "The bishop on c4 guards the queen on f7. The king cannot capture her or escape.",
        "El alfil de c4 protege a la dama en f7. El rey no puede capturarla ni escapar.",
      ),
      focus: ["c4", "h5", "f7"],
    },
    {
      setup: "f3 e5 g4",
      line: "Qh4#",
      ask: t(
        "White has moved both kingside pawns. Show the threat from Black's side.",
        "Las blancas han movido dos peones del flanco de rey. Demuestra la amenaza con negras.",
      ),
      hint: t(
        "Trace the diagonal to e1 through the vacant f2 square.",
        "Sigue la diagonal que pasa por f2 hasta e1.",
      ),
      why: t(
        "The f-pawn abandoned the diagonal. The g-pawn is already beyond g3, where it could have blocked the queen.",
        "El peón de f dejó abierta la diagonal. El peón de g ya pasó de g3, donde habría podido bloquear a la dama.",
      ),
      focus: ["h4", "f2", "e1"],
    },
  ],
  opening: [
    {
      setup: "e4 e5 Nf3 Nc6",
      line: "Bc4 Bc5 c3",
      ask: t(
        "Enter the Italian Game by developing the bishop toward f7.",
        "Entra en la Italiana desarrollando el alfil hacia f7.",
      ),
      hint: t(
        "Move the bishop on f1 to the diagonal that passes through d5.",
        "Busca en la diagonal del alfil de f1 una casilla desde la que mire a d5.",
      ),
      why: t(
        "From c4 the bishop eyes f7 and clears f1 for castling. After the mirror move, c3 supports a later d4.",
        "Desde c4 el alfil mira a f7 y deja libre f1 para el enroque. Si las negras imitan tu desarrollo, c3 prepara d4.",
      ),
      focus: ["f1", "c4", "f7"],
      alternate: {
        san: "Bb5",
        reason: t(
          "That is the Ruy Lopez. The bishop pressures the knight defending e5. This exercise targets f7 instead.",
          "Así entras en la Española y presionas al defensor de e5. En este ejercicio apunta a f7.",
        ),
      },
    },
    {
      setup: "e4",
      line: "c5 Nf3 d6",
      ask: t(
        "Enter the Sicilian by contesting d4 from the flank.",
        "Entra en la Siciliana disputando d4 desde el flanco.",
      ),
      hint: t("Use the pawn beside the queen's pawn.", "Avanza dos pasos el peón de la columna c."),
      why: t(
        "After a later d4, cxd4 can exchange a wing pawn for a central one and open the c-file for a rook.",
        "Si más adelante las blancas juegan d4, cxd4 puede cambiar un peón lateral por uno central y abrir la columna c para una torre.",
      ),
      focus: ["c7", "c5", "d4"],
    },
    {
      setup: "d4 d5",
      line: "Bf4 Nf6 e3",
      ask: t(
        "Start the accelerated London. Develop the dark-squared bishop outside the future pawn chain.",
        "Comienza el Londres acelerado. Saca el alfil de casillas negras por delante de la futura cadena de peones.",
      ),
      hint: t(
        "Aim from c1 toward the c7 pawn along the diagonal through e5.",
        "Desde c1 busca una casilla que mire al peón de c7 por la diagonal de e5.",
      ),
      why: t(
        "Once the bishop reaches f4, e3 supports d4 and opens the other bishop without locking the first one in.",
        "Con el alfil en f4, e3 sostiene d4 y libera al otro alfil sin encerrar al primero.",
      ),
      focus: ["c1", "f4", "e3"],
    },
  ],
  purpose: [
    {
      setup: "e4 e5 Nf3",
      line: "Nc6 Bc4",
      ask: t("What did the knight's move to f3 achieve?", "¿Qué consiguió el salto del caballo a f3?"),
      choices: [
        t("Attack e5 and clear g1 for castling", "Atacar e5 y liberar g1 para enrocar"),
        t("Defend e4 with the knight", "Defender e4 con el caballo"),
        t("Give check along the e-file", "Dar jaque por la columna e"),
      ],
      hint: t(
        "Trace the knight's jumps from f3 and look at its starting square.",
        "Traza los saltos desde f3 y mira qué casilla dejó libre.",
      ),
      why: t(
        "The knight attacks e5 but cannot defend e4 from f3. Black can guard e5 with the c6 knight, and White can clear f1 next.",
        "El caballo ataca e5 y desde f3 no defiende e4. Las negras pueden defender e5 con el caballo de c6 y las blancas pueden despejar f1.",
      ),
      focus: ["g1", "f3", "e5"],
    },
    {
      setup: "e4 c6",
      line: "d4 d5",
      ask: t(
        "What does the first move of the Caro-Kann prepare?",
        "¿Qué prepara la primera jugada de la Caro-Kann?",
      ),
      choices: [
        t("Challenge e4 with a supported d5", "Atacar e4 con un avance apoyado a d5"),
        t("Make room for the knight on c6", "Dejar c6 libre para el caballo"),
        t("Attack e4 immediately", "Atacar e4 de inmediato"),
      ],
      hint: t(
        "Which central square does the pawn on c6 guard?",
        "¿Qué casilla central protege el peón de c6?",
      ),
      why: t(
        "The c6 pawn supports d5. If White exchanges there, Black can recapture with a pawn while leaving the c8 bishop a way out.",
        "El peón de c6 apoya d5. Si las blancas cambian allí, las negras pueden retomar con peón y conservar la salida del alfil de c8.",
      ),
      focus: ["c6", "d5", "e4"],
    },
  ],
  candidates: [
    {
      setup: "e4 c5",
      line: "c3 Nf6 e5",
      ask: t(
        "Which candidate prepares a pawn recapture on d4 in the Alapin?",
        "¿Qué candidata prepara la recaptura con peón en d4 en la Alapin?",
      ),
      alternate: {
        san: "Nf3",
        reason: t(
          "The knight also controls d4, but it would recapture with a piece. Look for a pawn that can take there.",
          "El caballo también controla d4, pero recapturaría con pieza. Busca un peón que pueda tomar allí.",
        ),
      },
      hint: t(
        "Consider where the c-pawn could capture next.",
        "Piensa dónde podría capturar el peón de c en la siguiente jugada.",
      ),
      why: t(
        "The c3 pawn supports d4. If Black attacks e4 with the knight first, advancing e5 gains a tempo on it.",
        "El peón de c3 respalda d4. Si las negras atacan primero e4 con el caballo, e5 gana un tiempo sobre él.",
      ),
      focus: ["c3", "d4"],
    },
    {
      setup: "e4 e5 Nf3 Nc6 Bb5",
      line: "a6 Ba4 Nf6",
      ask: t(
        "Which candidate forces the bishop to decide whether to retreat or exchange on c6?",
        "¿Qué candidata ataca al alfil y le plantea retirarse o cambiar en c6?",
      ),
      alternate: {
        san: "Nf6",
        reason: t(
          "The Berlin attacks e4. Here you want to question the bishop on b5 immediately.",
          "La Berlinesa ataca e4. Aquí se busca interrogar al alfil de b5 de inmediato.",
        ),
      },
      hint: t("Which pawn could attack b5 in one move?", "¿Qué peón podría atacar b5 en un paso?"),
      why: t(
        "The a-pawn attacks b5. If White keeps the bishop with a retreat, Black can then develop the king's knight to pressure e4.",
        "El peón de a ataca b5. Si las blancas conservan el alfil con una retirada, las negras pueden desarrollar el caballo de rey para presionar e4.",
      ),
      focus: ["a7", "a6", "b5"],
    },
  ],
  mistake: [
    {
      setup: "f3 e5",
      line: "g4 Qh4#",
      ask: t("Which tempting advance allows mate in one?", "¿Cuál de estos avances permite mate en una?"),
      choices: [t("g4", "g4"), t("e4", "e4")],
      hint: t(
        "Keep a pawn available to block a check on the h4–e1 diagonal.",
        "Necesitas un peón que pueda tapar un jaque en la diagonal h4–e1.",
      ),
      why: t(
        "After g4 the pawn cannot step back to g3. Replay the punishment, then reset and look for a safer second move.",
        "Tras g4 el peón ya no puede volver a g3. Reproduce el castigo y luego busca una segunda jugada más segura.",
      ),
      focus: ["g2", "g3", "h4"],
    },
    {
      setup: "e4 e5 Bc4 Nc6 Qh5",
      line: "Nf6 Qxf7#",
      ask: t(
        "Which developing move ignores the immediate mate threat?",
        "¿Qué jugada de desarrollo ignora la amenaza de mate inmediato?",
      ),
      choices: [t("Nf6", "Cf6"), t("g6", "g6")],
      hint: t(
        "Can the queen checkmate before you capture her?",
        "¿Puede la dama dar mate antes de que la captures?",
      ),
      why: t(
        "The knight attacks the queen but leaves f7 exposed. The alternative g6 blocks the queen's path through g6.",
        "El caballo ataca a la dama, pero deja expuesto f7. La alternativa g6 corta la diagonal de la dama.",
      ),
      focus: ["h5", "g6", "f7"],
    },
  ],
  piece: [
    {
      setup: "e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3",
      line: "Bd7 Be2",
      ask: t(
        "Rescue the French bishop boxed in by its own pawn chain. Move it one step toward the centre.",
        "Activa el alfil de la Francesa encerrado por sus propios peones. Acércalo un paso al centro.",
      ),
      hint: t(
        "The e6 pawn cuts off one bishop's long diagonal.",
        "El peón de e6 corta la diagonal larga de uno de los alfiles.",
      ),
      why: t(
        "The light-squared bishop is hemmed in on c8 by b7 and e6. From d7 it can later look for a route through b5 or c6 once the knight moves.",
        "En c8 el alfil de casillas claras está limitado por b7 y e6. Desde d7 podrá buscar una salida por c6 cuando se aparte el caballo.",
      ),
      focus: ["c8", "e6", "d7"],
    },
    {
      setup: "d4 Nf6 c4 e6 Nf3 d5 g3 Be7",
      line: "Bg2 O-O O-O",
      ask: t(
        "Which idle piece prevents kingside castling? Develop it along the long diagonal.",
        "¿Qué pieza sin desarrollar impide enrocar corto? Actívala por la gran diagonal.",
      ),
      hint: t(
        "The g-pawn cleared a square for this piece.",
        "El peón de g dejó libre una casilla para esta pieza.",
      ),
      why: t(
        "The bishop clears f1 for castling. Once the knight leaves f3, the bishop can also bear down on d5.",
        "El alfil despeja f1 para el enroque. Cuando el caballo deje f3, el alfil también podrá presionar d5.",
      ),
      focus: ["f1", "g2", "f3"],
    },
  ],
  plan: [
    {
      setup: "e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3 d6 O-O O-O",
      line: "Re1 a6 Nbd2",
      ask: t(
        "Which plan supports e4 and prepares to regroup the b1 knight via f1?",
        "¿Qué plan sostiene e4 y prepara el traslado del caballo de b1 por f1?",
      ),
      choices: [
        t("Rook to e1 and knight to d2", "Torre a e1 y caballo a d2"),
        t("Push the h-pawn and bring the queen to h5", "Avanzar el peón h y llevar la dama a h5"),
      ],
      hint: t(
        "A white rook currently occupies the knight's route.",
        "Una torre blanca ocupa por ahora la ruta del caballo.",
      ),
      why: t(
        "The rook covers e4 along the open squares e2 and e3. It also vacates f1, the next stop for the knight from d2.",
        "La torre cubre e4 a través de e2 y e3. También deja libre f1, próxima parada del caballo que llega a d2.",
      ),
      focus: ["f1", "e4", "d2"],
    },
    {
      setup: "e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3",
      line: "Qb6 a3",
      ask: t(
        "How can Black add pressure to d4 while attacking b2?",
        "¿Cómo pueden las negras aumentar la presión sobre d4 y atacar b2?",
      ),
      choices: [
        t("Bring the queen out to b6", "Llevar la dama a b6"),
        t("Expand with the h-pawn", "Expandirse con el peón h"),
      ],
      hint: t(
        "One file opens onto b2 and a diagonal runs through c5.",
        "Busca una columna hacia b2 y una diagonal que pase por c5.",
      ),
      why: t(
        "The queen attacks b2 immediately. Once Black exchanges the c5 pawn, the queen's diagonal opens toward d4.",
        "La dama ataca b2 de inmediato. Cuando las negras cambien el peón de c5, se abrirá la diagonal de la dama hacia d4.",
      ),
      focus: ["b6", "b2", "d4"],
    },
  ],
  recognize: [
    {
      setup: "e4 c6 d4 d5 e5",
      line: "Bf5 Nf3 e6",
      ask: t("Name this opening and variation.", "Identifica la apertura y la variante."),
      choices: [
        t("Caro-Kann, Advance", "Caro-Kann, Avance"),
        t("French, Advance", "Francesa, Avance"),
        t("Scandinavian", "Escandinava"),
      ],
      hint: t(
        "Look at the c-pawn and the bishop's exit from c8.",
        "Mira el peón de c y la salida del alfil de c8.",
      ),
      why: t(
        "The pawn on c6 supports d5. White has advanced to e5 and Black can bring the bishop to f5 before playing e6.",
        "El peón de c6 sostiene d5. Las blancas avanzaron a e5 y las negras pueden desarrollar el alfil en f5 antes de e6.",
      ),
      focus: ["c6", "d5", "e5"],
    },
    {
      setup: "d4 d5 c4 e6",
      line: "Nc3 Nf6",
      ask: t("What is the name of this reply to the gambit?", "¿Cómo se llama esta respuesta al gambito?"),
      choices: [
        t("Queen's Gambit Declined", "Gambito de dama declinado"),
        t("Slav Defense", "Defensa eslava"),
        t("Queen's Gambit Accepted", "Gambito de dama aceptado"),
      ],
      hint: t("Which black pawn protects d5?", "¿Qué peón negro protege d5?"),
      why: t(
        "Black declined the pawn on c4 and supported d5 with e6. The Slav uses the c-pawn for this job.",
        "Las negras rechazaron el peón de c4 y sostuvieron d5 con e6. En la Eslava esa función la cumple el peón de c.",
      ),
      focus: ["e6", "d5", "c4"],
    },
  ],
  transpose: [
    {
      setup: "e4 c6 d4 d5 e5",
      compare: "d4 d5 e4 c6 e5",
      line: "Bf5 Nf3",
      ask: t(
        "Do these move orders reach exactly the same position?",
        "¿Estos órdenes llegan a la misma posición?",
      ),
      choices: [same, different],
      hint: t(
        "Check the central pawns, the turn and the castling rights.",
        "Comprueba los peones centrales, el turno y los derechos de enroque.",
      ),
      why: t(
        "Both paths reach the Caro-Kann Advance with Black to move. There is no legal en passant capture in either order.",
        "Ambos caminos llegan al Avance de la Caro-Kann con negras al turno. En ninguno hay una captura al paso legal.",
      ),
      focus: ["d4", "e5", "d5", "c6"],
    },
    {
      setup: "e4 e5 Nf3 Nc6 Bc4 Bc5",
      compare: "e4 e5 Bc4 Nc6 Nf3 Be7",
      line: "c3 Nf6",
      ask: t(
        "Do both orders lead to the same Italian position?",
        "¿Los dos órdenes llevan a la misma posición de la Italiana?",
      ),
      choices: [different, same],
      hint: t(
        "Find the dark-squared bishop in both diagrams.",
        "Localiza el alfil negro de casillas oscuras en ambos diagramas.",
      ),
      why: t(
        "The bishop on c5 pressures f2. On e7 it does not. The same opening family can contain different positions.",
        "En c5 el alfil presiona f2. Desde e7 no lo hace. Una familia de aperturas puede contener posiciones distintas.",
      ),
      focus: ["c5", "e7", "f2"],
    },
  ],
  tactics: [
    {
      setup: "e4 e5 Nf3 d6 Bc4 Bg4 Nc3 g6 Nxe5 Bxd1",
      line: "Bxf7+ Ke7 Nd5#",
      ask: t(
        "White just lost the queen. Finish the mate in two.",
        "Las blancas acaban de perder la dama. Completa el mate en dos.",
      ),
      hint: t(
        "Start with a bishop check. Then bring the c3 knight into the attack.",
        "Comienza con un jaque de alfil. Después incorpora el caballo de c3.",
      ),
      why: t(
        "The e5 knight protects the bishop on f7. After the king steps to e7, the other knight checks from d5 and takes away the escape to f6.",
        "El caballo de e5 protege al alfil de f7. Cuando el rey llega a e7, el otro caballo da jaque desde d5 y cubre la huida por f6.",
      ),
      focus: ["f7", "c3", "e7"],
    },
    {
      setup: "e4 e5 Nf3 Nc6 Bc4 Nd4 Nxe5 Qg5 Nxf7 Qxg2 Rf1",
      line: "Qxe4+ Be2 Nf3#",
      ask: t(
        "Give check with the queen. If the bishop blocks, finish with a knight.",
        "Da jaque con la dama. Si el alfil tapa, remata con un caballo.",
      ),
      hint: t(
        "Capture on the e-file, then jump from d4 to a square that checks the king.",
        "Captura en la columna e y luego salta desde d4 a una casilla que dé jaque.",
      ),
      why: t(
        "After the bishop blocks on e2 it cannot capture the knight on f3 because that would expose its king to the queen on e4.",
        "Tras tapar en e2, el alfil no puede capturar el caballo de f3 porque dejaría al rey en jaque de la dama de e4.",
      ),
      focus: ["e4", "d4", "e2"],
    },
  ],
  surprise: [
    {
      setup: "e4 d5 exd5 Qxd5",
      line: "Nc3 Qa5 d4",
      ask: t(
        "The queen recaptured early. Develop a knight with an attack on her.",
        "La dama recapturó temprano. Desarrolla un caballo atacándola.",
      ),
      hint: t("Which knight can attack d5 in one move?", "¿Qué caballo puede atacar d5 en un salto?"),
      why: t(
        "The knight on c3 attacks d5. If the queen retreats to a5, you can take more central space with d4.",
        "El caballo de c3 ataca d5. Si la dama se retira a a5, puedes ocupar más espacio central con d4.",
      ),
      focus: ["b1", "c3", "d5"],
    },
    {
      setup: "e4 c5 c3",
      line: "Nf6 e5 Nd5",
      ask: t(
        "White skipped the usual knight move. Develop a knight that attacks e4 immediately.",
        "Las blancas omitieron el salto habitual del caballo. Desarrolla un caballo que ataque e4 de inmediato.",
      ),
      hint: t(
        "The c3 pawn prevents White's b1 knight from defending e4 from c3.",
        "El peón de c3 impide al caballo de b1 defender e4 desde c3.",
      ),
      why: t(
        "The f6 knight attacks e4. If the pawn advances with tempo, the knight can occupy the central d5 square.",
        "El caballo de f6 ataca e4. Si el peón avanza con tiempo, el caballo puede ocupar la casilla central d5.",
      ),
      focus: ["c3", "e4", "g8"],
    },
  ],
  structure: [
    {
      setup: "e4 e6 d4 d5 e5",
      compare: "e4 c6 d4 d5 e5",
      line: "c5 c3",
      ask: t(
        "Both positions have a white pawn on e5. Which black structure blocks the c8 bishop's route to f5?",
        "En ambas hay un peón blanco en e5. ¿En qué estructura negra está cerrada la ruta de c8 a f5?",
      ),
      choices: [t("A · Pawn on e6", "A · Peón en e6"), t("B · Pawn on c6", "B · Peón en c6")],
      hint: t("Trace c8–d7–e6–f5.", "Recorre la diagonal c8–d7–e6–f5."),
      why: t(
        "In A the French pawn on e6 obstructs the bishop. Black can challenge d4 with c5. In B the bishop can leave before e6.",
        "En A el peón francés de e6 estorba al alfil. Las negras pueden atacar d4 con c5. En B el alfil puede salir antes de e6.",
      ),
      focus: ["e6", "c8", "f5"],
    },
    {
      setup: "d4 d5 c4 e6 Nc3 Nf6",
      compare: "d4 d5 c4 c6 Nc3 Nf6",
      line: "cxd5 exd5",
      ask: t(
        "After a white pawn takes on d5, which structure lets Black recapture with the c-pawn?",
        "Si un peón blanco toma en d5, ¿en qué estructura pueden retomar las negras con el peón de c?",
      ),
      choices: [
        t("B · Slav structure", "B · Estructura eslava"),
        t("A · Queen's Gambit Declined", "A · Gambito de dama declinado"),
      ],
      hint: t("Look one diagonal step away from d5.", "Busca a un paso en diagonal de d5."),
      why: t(
        "The c6 pawn in B can recapture on d5. Compare the example in A, where the e6 pawn recaptures and opens the e-file for Black.",
        "En B el peón de c6 puede retomar en d5. Compara con el ejemplo de A, donde retoma el de e6 y las negras despejan su columna e.",
      ),
      focus: ["d5", "e6", "c6"],
    },
  ],
  beyond: [
    {
      setup: "d4 Nf6 Nf3 g6 Bf4 Bg7 e3 d6 Bd3",
      line: "O-O O-O c5",
      ask: t(
        "The catalog line ends here. Secure the black king before challenging d4.",
        "Aquí termina la línea del catálogo. Pon a salvo al rey negro antes de atacar d4.",
      ),
      hint: t(
        "The bishop and knight have cleared two squares beside the king.",
        "El alfil y el caballo ya despejaron dos casillas junto al rey.",
      ),
      why: t(
        "Castling tucks the king behind the fianchetto. If White also castles, c5 is one way to challenge d4.",
        "El enroque coloca al rey detrás del fiancheto. Si las blancas también enrocan, c5 es una forma de atacar d4.",
      ),
      focus: ["e8", "g8", "d4"],
    },
    {
      setup: "d4 Nf6 Nf3 g6 Bf4 Bg7 e3 d6 Be2 O-O",
      line: "c3 c5 O-O",
      ask: t(
        "Beyond the catalog line, reinforce d4 with a second pawn and leave d2 free for the knight.",
        "Fuera de la línea del catálogo, refuerza d4 con un segundo peón y deja d2 libre para el caballo.",
      ),
      hint: t(
        "One defender is on e3. Look for its counterpart on the other side.",
        "Un defensor está en e3. Busca su compañero al otro lado.",
      ),
      why: t(
        "The c3 and e3 pawns now guard d4. The knight can head for d2 because c3 is occupied.",
        "Los peones de c3 y e3 protegen d4. Con c3 ocupada, el caballo puede desarrollarse por d2.",
      ),
      focus: ["c3", "e3", "d4"],
    },
  ],
};
