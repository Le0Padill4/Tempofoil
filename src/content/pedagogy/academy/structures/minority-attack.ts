import type { Lesson } from "../../../../domain/pedagogy/curriculum.ts";

const minorityAttack: Lesson = {
  id: "structures-minority-attack",
  module: "structures",
  title: {
    en: "The minority attack",
    es: "El ataque de minorías",
  },
  objectives: [
    {
      en: "Use fewer pawns to create a weakness, and know how the defender reacts.",
      es: "Usar menos peones para crear una debilidad y saber cómo reacciona el defensor.",
    },
  ],
  prerequisites: ["structures-carlsbad", "structures-backward-pawns"],
  concepts: ["minority-attack", "carlsbad-structure", "backward-pawns"],
  difficulty: 4,
  minutes: 16,
  intro: [
    {
      en: "In a minority attack you advance fewer pawns against more. The goal is not a passed pawn. It is to trade one pawn so that a weak one remains.",
      es: "En un ataque de minorías avanzas menos peones contra más. El objetivo no es un peón pasado, sino cambiar uno para que quede otro débil.",
    },
    {
      en: "The typical case is White's a- and b-pawns against Black's a-, b- and c-pawns in the Carlsbad structure, reached from the Queen's Gambit Declined Exchange. After b5 and bxc6, the c6 or d5 pawn needs constant care.",
      es: "El caso típico son los peones a y b blancos contra los a, b y c negros en la estructura Carlsbad, que nace del Gambito de Dama Rehusado del Cambio. Tras b5 y bxc6, el peón de c6 o el de d5 necesita cuidado constante.",
    },
    {
      en: "It is slow. The defender gets time for play on the kingside or in the centre, so count tempi before each step.",
      es: "Es lento. El defensor gana tiempo para jugar en el flanco de rey o en el centro, así que cuenta los tiempos antes de cada paso.",
    },
  ],
  examples: [
    {
      id: "structures-minority-attack/example-1",
      fen: "r1bqrnk1/pp2bppp/2p2n2/3p2B1/3P4/2NBPN2/PPQ2PPP/R4RK1 w - - 8 11",
      prompt: {
        en: "This position comes from 1.d4 d5 2.c4 e6 3.Nc3 Nf6 4.cxd5 exd5 5.Bg5. White has two queenside pawns against three.",
        es: "Esta posición viene de 1.d4 d5 2.c4 e6 3.Nc3 Nf6 4.cxd5 exd5 5.Bg5. Las blancas tienen dos peones contra tres en el flanco de dama.",
      },
      line: ["Rab1", "a5", "a3", "Ng6", "b4", "axb4", "axb4"],
      notes: [
        {
          en: "The rook supports the b-pawn.",
          es: "La torre apoya el peón b.",
        },
        {
          en: "Black makes b4 harder and will open the a-file.",
          es: "Las negras dificultan b4 y abrirán la columna a.",
        },
        {
          en: "White insists.",
          es: "Las blancas insisten.",
        },
        {
          en: "Black brings a piece to the kingside.",
          es: "Las negras llevan una pieza al flanco de rey.",
        },
        {
          en: "The advance begins.",
          es: "Empieza el avance.",
        },
        {
          en: "Black trades one pawn.",
          es: "Las negras cambian un peón.",
        },
        {
          en: "White is ready for b5.",
          es: "Las blancas están listas para b5.",
        },
      ],
      squares: ["b4", "b5", "c6"],
      explanation: {
        en: "Black's …a5 removed a possible weakness on a7 and gave the a8 rook an open file. White still gets b5. Both sides achieved something.",
        es: "La jugada …a5 eliminó una posible debilidad en a7 y dio una columna abierta a la torre de a8. Las blancas igual consiguen b5. Los dos bandos lograron algo.",
      },
    },
    {
      id: "structures-minority-attack/example-2",
      fen: "r1bqr1k1/pp2bppp/2p2nn1/3p2B1/1P1P4/2NBPN2/P1Q2PPP/1R3RK1 b - - 0 12",
      prompt: {
        en: "Here Black trades pieces while White prepares b5.",
        es: "Aquí las negras cambian piezas mientras las blancas preparan b5.",
      },
      line: ["a6", "a4", "Ne4", "Bxe7", "Qxe7", "b5"],
      notes: [
        {
          en: "Black makes White spend another move.",
          es: "Las negras obligan a las blancas a gastar otra jugada.",
        },
        {
          en: "White supports b5.",
          es: "Las blancas apoyan b5.",
        },
        {
          en: "The knight uses e4.",
          es: "El caballo usa e4.",
        },
        {
          en: "White trades bishops.",
          es: "Las blancas cambian alfiles.",
        },
        {
          en: "Black's pieces look at the kingside.",
          es: "Las piezas negras miran el flanco de rey.",
        },
        {
          en: "The break arrives on time.",
          es: "La ruptura llega a tiempo.",
        },
      ],
      squares: ["b5", "e4", "c6"],
      explanation: {
        en: "The plan did not win by itself. White will have a target on the queenside, and Black has active pieces near e4. The better player of the next moves decides.",
        es: "El plan no gana por sí solo. Las blancas tendrán un objetivo en el flanco de dama y las negras piezas activas cerca de e4. Deciden las próximas jugadas.",
      },
    },
  ],
  demonstration: {
    id: "structures-minority-attack/demo",
    fen: "r1r3k1/1p3pp1/2p1n2p/3p4/1P1P4/2N1P3/5PPP/1RR3K1 w - - 0 1",
    prompt: {
      en: "A simplified version of the plan. Create the weakness and then aim at it.",
      es: "Una versión simplificada del plan. Crea la debilidad y luego apunta a ella.",
    },
    line: ["b5", "Kf8", "bxc6", "bxc6", "Ne2"],
    notes: [
      {
        en: "The minority pawn hits the majority.",
        es: "El peón de la minoría golpea a la mayoría.",
      },
      {
        en: "Black centralises the king.",
        es: "Las negras centralizan el rey.",
      },
      {
        en: "The trade opens the b-file for White's rook.",
        es: "El cambio abre la columna b para la torre blanca.",
      },
      {
        en: "If Black took with the rook, b7 and d5 would be loose.",
        es: "Si las negras tomaran con la torre, b7 y d5 quedarían débiles.",
      },
      {
        en: "The knight clears the c-file, so the c1 rook attacks c6. On a4 the knight would be lost to the a8 rook.",
        es: "El caballo despeja la columna c y la torre de c1 ataca c6. En a4 el caballo se perdería por la torre de a8.",
      },
    ],
    squares: ["c6", "b1", "c1"],
    explanation: {
      en: "White traded the last queenside pawn and now has no weakness there. Black has one on c6. That is the whole point of the plan.",
      es: "Las blancas cambiaron su último peón del flanco de dama y ya no tienen debilidades ahí. Las negras tienen una en c6. Ese es el sentido del plan.",
    },
  },
  exercises: [
    {
      id: "structures-minority-attack/first-step",
      stage: "guided",
      fen: "r1bqr1k1/pp2bppp/2p2nn1/3p2B1/3P4/2NBPN2/PPQ2PPP/1R3RK1 w - - 10 12",
      prompt: {
        en: "The rook is already behind the b-pawn. Which move starts the minority attack?",
        es: "La torre ya está detrás del peón b. ¿Qué jugada inicia el ataque de minorías?",
      },
      idea: {
        en: "Black has not prevented it with the a-pawn.",
        es: "Las negras no lo evitaron con el peón a.",
      },
      explanation: {
        en: "The pawn goes towards b5, where it will attack c6. Because Black did not play …a5, White saves the preparation with a3.",
        es: "El peón va hacia b5, donde atacará c6. Como las negras no jugaron …a5, las blancas se ahorran la preparación con a3.",
      },
      solutions: ["b4"],
      unique: false,
    },
    {
      id: "structures-minority-attack/count-pawns",
      stage: "independent",
      fen: "r1bqr1k1/pp1nbppp/2p2n2/3p2B1/3P4/2NBPN2/PPQ2PPP/R4RK1 b - - 6 10",
      prompt: {
        en: "Count the pawns on the a-, b- and c-files. What makes this a minority attack for White?",
        es: "Cuenta los peones de las columnas a, b y c. ¿Por qué el ataque blanco aquí sería de minorías?",
      },
      idea: {
        en: "Compare both sides on those three files only.",
        es: "Compara los dos bandos solo en esas tres columnas.",
      },
      explanation: {
        en: "White has the a- and b-pawns, Black the a-, b- and c-pawns. White cannot expect a passed pawn, but can damage Black's group.",
        es: "Las blancas tienen los peones a y b; las negras, los a, b y c. Las blancas no pueden esperar un pasado, pero sí dañar el grupo negro.",
      },
      options: [
        {
          id: "a",
          text: {
            en: "White has three pawns against two",
            es: "Las blancas tienen tres peones contra dos",
          },
        },
        {
          id: "b",
          text: {
            en: "White has two pawns against two",
            es: "Las blancas tienen dos peones contra dos",
          },
        },
        {
          id: "c",
          text: {
            en: "White has two pawns against three",
            es: "Las blancas tienen dos peones contra tres",
          },
        },
      ],
      correct: "c",
    },
    {
      id: "structures-minority-attack/make-contact",
      stage: "independent",
      fen: "r1r3k1/1p2qpp1/2p2n1p/3p4/1P1P4/2N1P3/2Q2PPP/1R3RK1 w - - 0 1",
      prompt: {
        en: "The preparation is done. Which pawn move makes contact with Black's queenside?",
        es: "La preparación está lista. ¿Qué jugada de peón entra en contacto con el flanco de dama negro?",
      },
      idea: {
        en: "Attack the pawn that supports d5.",
        es: "Ataca el peón que sostiene d5.",
      },
      explanation: {
        en: "Now Black must choose: allow bxc6 with a weak pawn on c6, or play …c5 and accept an isolated pawn on d5 after dxc5. Both choices give White a target.",
        es: "Ahora las negras deben elegir: permitir bxc6 con un peón débil en c6, o jugar …c5 y aceptar un peón aislado en d5 tras dxc5. Las dos opciones dan un objetivo a las blancas.",
      },
      solutions: ["b5"],
      unique: false,
    },
    {
      id: "structures-minority-attack/result",
      stage: "assessment",
      fen: "r1r3k1/5pp1/2p2n1p/3p4/3P4/2N1P3/2Q2PPP/1R3RK1 b - - 0 1",
      prompt: {
        en: "The b-pawns and a-pawns are gone. What has White's plan achieved?",
        es: "Los peones b y a ya no están. ¿Qué consiguió el plan blanco?",
      },
      idea: {
        en: "Look for a pawn that no other pawn can protect.",
        es: "Busca un peón que ningún otro peón pueda proteger.",
      },
      explanation: {
        en: "The c6 pawn is on a half-open file and only pieces can defend it. White's rooks can use the b- and c-files against it. It is lasting pressure, not an immediate win.",
        es: "El peón de c6 está en una columna semiabierta y solo las piezas pueden defenderlo. Las torres blancas pueden usar las columnas b y c contra él. Es presión duradera, no una victoria inmediata.",
      },
      options: [
        {
          id: "a",
          text: {
            en: "A backward pawn on c6 and the open b-file",
            es: "Un peón retrasado en c6 y la columna b abierta",
          },
        },
        {
          id: "b",
          text: {
            en: "A passed pawn on the queenside",
            es: "Un peón pasado en el flanco de dama",
          },
        },
        {
          id: "c",
          text: {
            en: "A decisive attack on Black's king",
            es: "Un ataque decisivo contra el rey negro",
          },
        },
      ],
      correct: "a",
    },
    {
      id: "structures-minority-attack/black-version",
      stage: "transfer",
      fen: "1r3rk1/pp3ppp/2nqpn2/3p4/3P4/2PB1N2/PPQ2PPP/4RRK1 b - - 5 14",
      prompt: {
        en: "In the Exchange Caro-Kann Black is the one with the minority. Which pawn move starts the attack?",
        es: "En la Caro-Kann del Cambio son las negras quienes tienen la minoría. ¿Qué jugada de peón inicia el ataque?",
      },
      idea: {
        en: "The rook on b8 shows the way.",
        es: "La torre de b8 muestra el camino.",
      },
      explanation: {
        en: "The pawn wants to reach b4 and attack c3. White can answer with Ne5 and play on the kingside, so Black must keep an eye on the king while carrying out the plan.",
        es: "El peón quiere llegar a b4 y atacar c3. Las blancas pueden responder con Ne5 y jugar en el flanco de rey, así que las negras deben cuidar a su rey mientras ejecutan el plan.",
      },
      solutions: ["b5"],
      unique: false,
    },
  ],
  summary: {
    en: "Advance the smaller group to trade one pawn and leave one weakness. Watch the defender's play on the other wing.",
    es: "Avanza el grupo menor para cambiar un peón y dejar una debilidad. Vigila el juego del defensor en el otro flanco.",
  },
};
export default minorityAttack;
