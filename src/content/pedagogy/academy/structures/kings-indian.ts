import type { Lesson } from "../../../../domain/pedagogy/curriculum.ts";

const kingsIndian: Lesson = {
  id: "structures-kings-indian",
  module: "structures",
  title: {
    en: "King's Indian structures",
    es: "Estructuras de la India de Rey",
  },
  objectives: [
    {
      en: "Play the race between White's queenside and Black's kingside, and know when there is no race.",
      es: "Jugar la carrera entre el flanco de dama blanco y el de rey negro, y saber cuándo no hay carrera.",
    },
  ],
  prerequisites: ["structures-pawn-chains", "structures-backward-pawns"],
  concepts: ["kings-indian-structures", "pawn-chains", "pawn-breaks"],
  difficulty: 4,
  minutes: 18,
  intro: [
    {
      en: "The King's Indian starts 1.d4 Nf6 2.c4 g6 3.Nc3 Bg7 4.e4 d6. After …e5 and d5 the centre is locked: White has d5 and e4, Black has d6 and e5.",
      es: "La India de Rey empieza con 1.d4 Nf6 2.c4 g6 3.Nc3 Bg7 4.e4 d6. Tras …e5 y d5 el centro se cierra: las blancas tienen d5 y e4; las negras, d6 y e5.",
    },
    {
      en: "White plays on the queenside, usually with c5 against d6. Black plays on the kingside with …f5, and often …f4, …g5 and …g4.",
      es: "Las blancas juegan en el flanco de dama, casi siempre con c5 contra d6. Las negras juegan en el flanco de rey con …f5 y muchas veces …f4, …g5 y …g4.",
    },
    {
      en: "Black's attack aims at the king, so White cannot ignore it. White's attack is usually faster. If White trades on e5 instead, the race never starts.",
      es: "El ataque negro apunta al rey, así que las blancas no pueden ignorarlo. El ataque blanco suele ser más rápido. Si las blancas cambian en e5, la carrera nunca empieza.",
    },
  ],
  examples: [
    {
      id: "structures-kings-indian/example-1",
      fen: "rnbqk2r/ppp1ppbp/3p1np1/8/2PPP3/2N5/PP3PPP/R1BQKBNR w KQkq - 0 5",
      prompt: {
        en: "The Classical King's Indian: 5.Nf3 O-O 6.Be2 e5 7.O-O Nc6 8.d5 Ne7. The centre closes in front of you.",
        es: "La India de Rey Clásica: 5.Nf3 O-O 6.Be2 e5 7.O-O Nc6 8.d5 Ne7. El centro se cierra ante tus ojos.",
      },
      line: ["Nf3", "O-O", "Be2", "e5", "O-O", "Nc6", "d5", "Ne7"],
      notes: [
        {
          en: "White develops.",
          es: "Las blancas se desarrollan.",
        },
        {
          en: "Black castles.",
          es: "Las negras enrocan.",
        },
        {
          en: "White prepares to castle.",
          es: "Las blancas preparan el enroque.",
        },
        {
          en: "Black claims the centre. Taking on e5 twice would not win a pawn.",
          es: "Las negras reclaman el centro. Tomar dos veces en e5 no ganaría un peón.",
        },
        {
          en: "White castles.",
          es: "Las blancas enrocan.",
        },
        {
          en: "Black asks White to decide in the centre.",
          es: "Las negras obligan a decidir en el centro.",
        },
        {
          en: "White locks it and gains space.",
          es: "Las blancas lo cierran y ganan espacio.",
        },
        {
          en: "The knight goes to the side where Black will attack.",
          es: "El caballo va al lado donde atacarán las negras.",
        },
      ],
      squares: ["d5", "e4", "d6", "e5"],
      explanation: {
        en: "The chains show the plans: White's points to the queenside, Black's to the kingside. From here both sides count moves.",
        es: "Las cadenas muestran los planes: la blanca apunta al flanco de dama y la negra al de rey. Desde aquí los dos bandos cuentan jugadas.",
      },
    },
    {
      id: "structures-kings-indian/example-2",
      fen: "rnbq1rk1/ppp2pbp/3p1np1/4p3/2PPP3/2N2N2/PP2BPPP/R1BQK2R w KQ - 0 7",
      prompt: {
        en: "White can avoid the race by trading on e5 and queens. See what changes.",
        es: "Las blancas pueden evitar la carrera cambiando en e5 y las damas. Mira qué cambia.",
      },
      line: ["dxe5", "dxe5", "Qxd8", "Rxd8", "Bg5", "Re8"],
      notes: [
        {
          en: "White opens the d-file.",
          es: "Las blancas abren la columna d.",
        },
        {
          en: "Black recaptures.",
          es: "Las negras recuperan.",
        },
        {
          en: "Queens leave the board.",
          es: "Las damas salen del tablero.",
        },
        {
          en: "The rook takes the open file.",
          es: "La torre ocupa la columna abierta.",
        },
        {
          en: "White pins the knight to the rook and may follow with Nd5.",
          es: "Las blancas clavan el caballo contra la torre y pueden seguir con Nd5.",
        },
        {
          en: "The rook steps out of the pin and protects e5.",
          es: "La torre sale de la clavada y protege e5.",
        },
      ],
      squares: ["d5", "d4", "e5"],
      explanation: {
        en: "No chain, no kingside attack. Now d4 is a hole for White and d5 can be guarded with …c6, so Black is comfortable. The usual plans simply do not apply.",
        es: "Sin cadena no hay ataque en el flanco de rey. Ahora d4 es un agujero blanco y d5 se puede defender con …c6, así que las negras están cómodas. Los planes habituales no se aplican.",
      },
    },
  ],
  demonstration: {
    id: "structures-kings-indian/demo",
    fen: "r1bq1rk1/pppnnpbp/3p2p1/3Pp3/2P1P3/2N1B3/PP2BPPP/R2QNRK1 b - - 4 10",
    prompt: {
      en: "Play Black in the Classical line and build the kingside attack.",
      es: "Juega con negras en la línea Clásica y construye el ataque en el flanco de rey.",
    },
    line: ["f5", "f3", "f4", "Bf2", "g5"],
    notes: [
      {
        en: "The break attacks e4.",
        es: "La ruptura ataca e4.",
      },
      {
        en: "White supports it.",
        es: "Las blancas lo apoyan.",
      },
      {
        en: "Black closes that point and gains space with a threat to the bishop.",
        es: "Las negras cierran ese punto y ganan espacio atacando al alfil.",
      },
      {
        en: "The bishop now helps with c5.",
        es: "El alfil ayuda ahora con c5.",
      },
      {
        en: "The pawn prepares …g4, aimed at f3.",
        es: "El peón prepara …g4, apuntando a f3.",
      },
    ],
    squares: ["f4", "g5", "f3"],
    explanation: {
      en: "Black leads on the kingside, but White now plays b4 and c5. Closing with …f4 is a commitment: Black must follow through quickly.",
      es: "Las negras mandan en el flanco de rey, pero ahora las blancas juegan b4 y c5. Cerrar con …f4 es un compromiso: las negras deben seguir rápido.",
    },
  },
  exercises: [
    {
      id: "structures-kings-indian/thematic-break",
      stage: "guided",
      fen: "r1bq1rk1/pppnnpbp/3p2p1/3Pp3/2P1P3/2N5/PP1NBPPP/R1BQ1RK1 w - - 3 10",
      prompt: {
        en: "White's knight on d2 supports c4 and e4. Which pawn move prepares the break on c5?",
        es: "El caballo blanco de d2 apoya c4 y e4. ¿Qué jugada de peón prepara la ruptura en c5?",
      },
      idea: {
        en: "Use the b-pawn to support its neighbour.",
        es: "Usa el peón b para apoyar a su vecino.",
      },
      explanation: {
        en: "The pawn supports c5, the break against d6. Black has not played …a5, so White gets this advance without preparation.",
        es: "El peón apoya c5, la ruptura contra d6. Las negras no jugaron …a5, así que las blancas consiguen este avance sin preparación.",
      },
      solutions: ["b4"],
    },
    {
      id: "structures-kings-indian/free-the-f-pawn",
      stage: "independent",
      fen: "rnbq1rk1/ppp2pbp/3p2p1/3Pp2n/2P1P3/2N1BP2/PP1Q2PP/R3KBNR b KQ - 2 8",
      prompt: {
        en: "In this Samisch the knight has cleared the way for a pawn. Which break attacks White's centre?",
        es: "En esta Sämisch el caballo dejó libre el camino a un peón. ¿Qué ruptura ataca el centro blanco?",
      },
      idea: {
        en: "The knight move to the edge was not for the knight. Look at the pawn behind its old square.",
        es: "La jugada de caballo al borde no era por el caballo. Mira el peón detrás de su antigua casilla.",
      },
      explanation: {
        en: "The pawn hits e4, the support of d5. White will usually castle long here, so the attack on the kingside opens lines rather than hunting the king.",
        es: "El peón golpea e4, el apoyo de d5. Las blancas suelen enrocar largo aquí, así que el juego en el flanco de rey abre líneas más que perseguir al rey.",
      },
      solutions: ["f5"],
    },
    {
      id: "structures-kings-indian/who-goes-where",
      stage: "independent",
      fen: "r1bq1rk1/pppnn1bp/3p2p1/3Pp3/2P1Pp2/2N2P2/PP2BBPP/R2QNRK1 b - - 1 12",
      prompt: {
        en: "The centre is locked and Black has played …f4. Which race is starting?",
        es: "El centro está cerrado y las negras jugaron …f4. ¿Qué carrera empieza?",
      },
      idea: {
        en: "Each side plays where its pawns point.",
        es: "Cada bando juega hacia donde apuntan sus peones.",
      },
      explanation: {
        en: "White attacks d6 and wants the c-file. Black attacks f3 and the king. A single wasted move can change the result, so compare the clocks of both attacks.",
        es: "Las blancas atacan d6 y quieren la columna c. Las negras atacan f3 y al rey. Una sola jugada perdida puede cambiar el resultado, así que compara los relojes de los dos ataques.",
      },
      options: [
        {
          id: "a",
          text: {
            en: "White on the kingside with g4, Black on the queenside with …b5",
            es: "Las blancas en el flanco de rey con g4, las negras en el de dama con …b5",
          },
        },
        {
          id: "b",
          text: {
            en: "White in the centre with exf5, Black waits",
            es: "Las blancas en el centro con exf5, las negras esperan",
          },
        },
        {
          id: "c",
          text: {
            en: "White on the queenside with c5, Black on the kingside with …g5 and …g4",
            es: "Las blancas en el flanco de dama con c5, las negras en el de rey con …g5 y …g4",
          },
        },
      ],
      correct: "c",
    },
    {
      id: "structures-kings-indian/bayonet",
      stage: "assessment",
      fen: "r1bq1rk1/ppp1npbp/3p2p1/3Pp2n/1PP1P3/2N2N2/P3BPPP/R1BQR1K1 b - - 2 10",
      prompt: {
        en: "In the Bayonet Attack White is fast on the queenside. Which pawn break keeps Black in the race?",
        es: "En el Ataque Bayoneta las blancas son rápidas en el flanco de dama. ¿Qué ruptura mantiene a las negras en la carrera?",
      },
      idea: {
        en: "Your knight on h5 has already moved out of the way.",
        es: "Tu caballo de h5 ya se quitó del camino.",
      },
      explanation: {
        en: "Black attacks e4 before White gets c5. White can reply Ng5, aiming at e6, so the break is a fight and not a free attack. Playing …a5 is another sound way to slow White down.",
        es: "Las negras atacan e4 antes de que las blancas logren c5. Las blancas pueden responder Ng5, apuntando a e6, así que la ruptura es una lucha y no un ataque gratis. Jugar …a5 también es una buena forma de frenar a las blancas.",
      },
      solutions: ["f5"],
      unique: false,
    },
    {
      id: "structures-kings-indian/white-version",
      stage: "transfer",
      fen: "r1bq1rk1/p2nbppp/2n1p3/1pppP3/8/3P1NP1/PPPN1PBP/R1BQR1K1 w - - 1 10",
      prompt: {
        en: "This is a King's Indian Attack: White has the same setup with an extra move. Which moves begin the kingside plan?",
        es: "Este es un Ataque Indio de Rey: las blancas tienen el mismo esquema con una jugada extra. ¿Qué jugadas inician el plan en el flanco de rey?",
      },
      idea: {
        en: "The e5 pawn points to the kingside. Bring a knight there or gain space with the rook's pawn.",
        es: "El peón de e5 apunta al flanco de rey. Lleva un caballo o gana espacio con el peón de torre.",
      },
      explanation: {
        en: "The pawn on e5 limits Black's kingside, so White sends the d2 knight through f1 and pushes the h-pawn. Black runs on the queenside with …b4 and …a5. It is the same race with colours changed.",
        es: "El peón de e5 limita el flanco de rey negro, así que las blancas llevan el caballo de d2 por f1 y avanzan el peón h. Las negras corren en el flanco de dama con …b4 y …a5. Es la misma carrera con los colores cambiados.",
      },
      solutions: ["Nf1", "h4"],
      unique: false,
    },
  ],
  summary: {
    en: "Locked centre: White breaks with c5, Black with …f5. Count moves on both wings. If the centre opens, look for a new plan.",
    es: "Centro cerrado: las blancas rompen con c5 y las negras con …f5. Cuenta jugadas en los dos flancos. Si el centro se abre, busca otro plan.",
  },
};
export default kingsIndian;
