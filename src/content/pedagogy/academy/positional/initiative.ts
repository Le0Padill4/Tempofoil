import type { Lesson } from "../../../../domain/pedagogy/curriculum.ts";

const initiative: Lesson = {
  id: "positional-initiative",
  module: "positional",
  title: {
    en: "The initiative",
    es: "La iniciativa",
  },
  objectives: [
    {
      en: "Keep making threats that your opponent has to answer.",
      es: "Mantener amenazas que tu rival tenga que responder.",
    },
  ],
  prerequisites: ["positional-development", "positional-king-safety"],
  concepts: ["initiative", "development-tempo"],
  difficulty: 3,
  minutes: 15,
  intro: [
    {
      en: "You have the initiative when your moves create threats and your opponent keeps reacting. It often comes from better development or an exposed king.",
      es: "Tienes la iniciativa cuando tus jugadas crean amenazas y tu rival solo reacciona. Suele nacer de un mejor desarrollo o de un rey expuesto.",
    },
    {
      en: "The initiative fades if you play slowly. Look for moves that develop and threaten together, or that open lines while you are ahead.",
      es: "La iniciativa se apaga si juegas lento. Busca jugadas que desarrollen y amenacen a la vez, o que abran líneas mientras vas adelante.",
    },
    {
      en: "It is not always enough. A good defender may give material back to end it.",
      es: "No siempre alcanza. Un buen defensor puede devolver material para terminar con ella.",
    },
  ],
  examples: [
    {
      id: "positional-initiative/example-1",
      fen: "rn1qkb1r/ppp2ppp/5n2/4p3/2B1P3/5Q2/PPP2PPP/RNB1K2R w KQkq - 2 7",
      prompt: {
        en: "White is ahead in development in this Philidor. Every move should ask Black a question.",
        es: "Las blancas van adelante en desarrollo en esta Philidor. Cada jugada debe plantear un problema a las negras.",
      },
      line: ["Qb3", "Qe7", "Nc3", "c6", "Bg5"],
      notes: [
        {
          en: "The queen attacks b7 and, with the bishop, f7.",
          es: "La dama ataca b7 y, junto al alfil, f7.",
        },
        {
          en: "Black defends f7 but blocks the bishop on f8.",
          es: "Las negras defienden f7, pero bloquean el alfil de f8.",
        },
        {
          en: "White develops instead of taking on b7, where …Qb4+ would trade queens.",
          es: "Las blancas se desarrollan en vez de tomar en b7, donde …Qb4+ cambiaría las damas.",
        },
        {
          en: "Black protects b7 with the queen and covers b5 and d5.",
          es: "Las negras protegen b7 con la dama y cubren b5 y d5.",
        },
        {
          en: "Another piece arrives and pins the knight on f6.",
          es: "Llega otra pieza y clava el caballo de f6.",
        },
      ],
      squares: ["f7", "b7", "g5"],
      explanation: {
        en: "White preferred time to a pawn. Three minor pieces are out against one, and Black's king is stuck behind its own queen and bishop.",
        es: "Las blancas prefirieron el tiempo a un peón. Tienen tres piezas menores en juego contra una, y el rey negro está encerrado tras su dama y su alfil.",
      },
    },
    {
      id: "positional-initiative/example-2",
      fen: "rnbqkbnr/pppp1ppp/8/8/2B1P3/8/PB3PPP/RN1QK1NR b KQkq - 0 5",
      prompt: {
        en: "In the Danish Gambit White gave two pawns for fast development. Black finds a way to stop the attack.",
        es: "En el Gambito Danés las blancas dieron dos peones por un desarrollo rápido. Las negras encuentran cómo frenar el ataque.",
      },
      line: ["d5", "Bxd5", "Nf6", "Bxf7+", "Kxf7", "Qxd8", "Bb4+", "Qd2", "Bxd2+", "Nxd2"],
      notes: [
        {
          en: "Black gives a pawn back to open lines.",
          es: "Las negras devuelven un peón para abrir líneas.",
        },
        {
          en: "White takes it.",
          es: "Las blancas lo toman.",
        },
        {
          en: "Black develops and attacks the bishop.",
          es: "Las negras se desarrollan y atacan el alfil.",
        },
        {
          en: "White wins the queen, or so it seems.",
          es: "Las blancas ganan la dama, o eso parece.",
        },
        {
          en: "The king takes the bishop.",
          es: "El rey toma el alfil.",
        },
        {
          en: "The black queen falls.",
          es: "Cae la dama negra.",
        },
        {
          en: "This check wins it back.",
          es: "Este jaque la recupera.",
        },
        {
          en: "White has nothing better than blocking.",
          es: "Las blancas no tienen nada mejor que tapar.",
        },
        {
          en: "Black takes the queen.",
          es: "Las negras toman la dama.",
        },
        {
          en: "The attack is over and material is level.",
          es: "El ataque terminó y el material está igualado.",
        },
      ],
      squares: ["d5", "b4"],
      explanation: {
        en: "Without queens White's initiative is gone. When you defend, ask whether returning material would stop the threats.",
        es: "Sin damas, la iniciativa blanca desaparece. Cuando te defiendas, pregúntate si devolver material frenaría las amenazas.",
      },
    },
  ],
  demonstration: {
    id: "positional-initiative/demo",
    fen: "r1bqkb1r/ppp2ppp/2n5/3p4/2Bpn3/5N2/PPP2PPP/RNBQR1K1 w kq - 0 7",
    prompt: {
      en: "Black defended the knight with …d5. Keep the initiative with two small tactics.",
      es: "Las negras defendieron el caballo con …d5. Mantén la iniciativa con dos pequeñas tácticas.",
    },
    line: ["Bxd5", "Qxd5", "Nc3", "Qa5", "Nxe4", "Be6"],
    notes: [
      {
        en: "White removes the defender of e4.",
        es: "Las blancas eliminan al defensor de e4.",
      },
      {
        en: "Black takes the bishop.",
        es: "Las negras toman el alfil.",
      },
      {
        en: "The knight attacks the queen. The d4 pawn cannot take it without losing her, and the e4 knight is pinned to the king.",
        es: "El caballo ataca a la dama. El peón de d4 no puede tomarlo sin perderla, y el caballo de e4 está clavado contra el rey.",
      },
      {
        en: "The queen steps aside.",
        es: "La dama se aparta.",
      },
      {
        en: "White wins the piece back.",
        es: "Las blancas recuperan la pieza.",
      },
      {
        en: "Black closes the e-file and gets ready to castle long.",
        es: "Las negras cierran la columna e y se preparan para enrocar largo.",
      },
    ],
    squares: ["c3", "d5", "e4"],
    explanation: {
      en: "White's threats came one after another, but Black answered them all. The position is close to balanced, which is a normal result of an initiative met well.",
      es: "Las amenazas blancas llegaron una tras otra, pero las negras respondieron a todas. La posición está casi igualada, un resultado normal cuando la iniciativa se enfrenta bien.",
    },
  },
  exercises: [
    {
      id: "positional-initiative/hit-bishop",
      stage: "guided",
      fen: "r1bqkb1r/ppp2ppp/2n2n2/3Pp1N1/2B5/8/PPPP1PPP/RNBQK2R b KQkq - 0 5",
      prompt: {
        en: "White attacks your knight on c6 and has a pawn more. Which knight move answers with a threat of its own?",
        es: "Las blancas atacan tu caballo de c6 y tienen un peón más. ¿Qué jugada de caballo responde con su propia amenaza?",
      },
      idea: {
        en: "White's bishop on c4 supports everything. Make it move.",
        es: "El alfil blanco de c4 lo sostiene todo. Oblígalo a moverse.",
      },
      explanation: {
        en: "The knight attacks the bishop, so White must spend time on it. Taking on d5 with the knight would allow strong play against f7.",
        es: "El caballo ataca al alfil, así que las blancas deben gastar tiempo en él. Tomar en d5 con el caballo permitiría un juego fuerte contra f7.",
      },
      solutions: ["Na5"],
      unique: false,
    },
    {
      id: "positional-initiative/fair-price",
      stage: "independent",
      fen: "r1bqkb1r/p4ppp/2p2n2/nB2p1N1/8/8/PPPP1PPP/RNBQK2R w KQkq - 0 8",
      prompt: {
        en: "White has an extra pawn and Black has the initiative: the bishop on b5 must move and Black develops fast. What is a fair verdict?",
        es: "Las blancas tienen un peón de más y las negras la iniciativa: el alfil de b5 debe moverse y las negras se desarrollan rápido. ¿Cuál es un juicio justo?",
      },
      idea: {
        en: "Weigh one pawn against several free moves.",
        es: "Pesa un peón frente a varias jugadas gratis.",
      },
      explanation: {
        en: "Time is worth about as much as the pawn here. If Black plays slowly, the pawn will count. If White is careless, the threats will.",
        es: "Aquí el tiempo vale más o menos lo mismo que el peón. Si las negras juegan lento, contará el peón. Si las blancas se descuidan, contarán las amenazas.",
      },
      options: [
        {
          id: "a",
          text: {
            en: "White is winning because of the extra pawn",
            es: "Las blancas ganan gracias al peón de más",
          },
        },
        {
          id: "b",
          text: {
            en: "The chances are roughly level",
            es: "Las posibilidades están más o menos igualadas",
          },
        },
        {
          id: "c",
          text: {
            en: "Black is winning because of the initiative",
            es: "Las negras ganan gracias a la iniciativa",
          },
        },
      ],
      correct: "b",
      rule: {
        type: "verdict",
        expect: "equal",
      },
    },
    {
      id: "positional-initiative/counterstrike",
      stage: "independent",
      fen: "r1bqkb1r/ppp2ppp/2p5/4P3/4n3/3P4/PPP2PPP/RNBQKB1R b KQkq - 0 6",
      prompt: {
        en: "White's pawn attacks your knight on e4. Which developing move ignores that and creates a bigger threat?",
        es: "El peón blanco ataca tu caballo de e4. ¿Qué jugada de desarrollo lo ignora y crea una amenaza mayor?",
      },
      idea: {
        en: "White's weakest point near the king is f2. Also notice that both queens face each other on the d-file.",
        es: "El punto más débil junto al rey blanco es f2. Fíjate también en que las dos damas se miran por la columna d.",
      },
      explanation: {
        en: "If White takes with dxe4, then …Bxf2+ wins the queen: after Kxf2 comes …Qxd1, and after Ke2 comes …Bg4+. Any knight retreat would leave White a pawn up.",
        es: "Si las blancas toman con dxe4, …Bxf2+ gana la dama: tras Kxf2 llega …Qxd1 y tras Ke2 llega …Bg4+. Cualquier retirada del caballo dejaría a las blancas con un peón de más.",
      },
      solutions: ["Bc5"],
    },
    {
      id: "positional-initiative/open-centre",
      stage: "assessment",
      fen: "r1bqr1k1/pp1p1pb1/2n3pp/8/2P1N3/P3P3/1PQ1BPPP/R1B1K2R b KQ - 0 1",
      prompt: {
        en: "Black has castled and White has not. Which move uses that moment to open the centre?",
        es: "Las negras ya enrocaron y las blancas no. ¿Qué jugada aprovecha ese momento para abrir el centro?",
      },
      idea: {
        en: "A pawn can attack a knight and open two lines at the same time.",
        es: "Un peón puede atacar un caballo y abrir dos líneas a la vez.",
      },
      explanation: {
        en: "The pawn hits the knight on e4 and the pawn on c4. After cxd5, …Bf5 pins the knight to the queen on c2. Quieter moves such as …d6 are sound too, but they let White castle.",
        es: "El peón ataca el caballo de e4 y el peón de c4. Tras cxd5, …Bf5 clava el caballo contra la dama de c2. Jugadas más tranquilas como …d6 también son buenas, pero dejan enrocar a las blancas.",
      },
      solutions: ["d5"],
      unique: false,
    },
    {
      id: "positional-initiative/without-queens",
      stage: "transfer",
      fen: "rn2kbnr/1p2pppp/1p6/3p4/3P4/5N2/PP2PPPP/1RB1KB1R w Kkq - 0 1",
      prompt: {
        en: "Queens are gone, but time still counts. Which pawn move opens lines while Black has no kingside piece out?",
        es: "Ya no hay damas, pero el tiempo sigue contando. ¿Qué jugada de peón abre líneas mientras las negras no tienen piezas del flanco de rey en juego?",
      },
      idea: {
        en: "Both of White's bishops are waiting for a diagonal.",
        es: "Los dos alfiles blancos esperan una diagonal.",
      },
      explanation: {
        en: "The pawn attacks d5 and frees the bishop on f1. If Black takes, Ne5 comes with active play. Slower moves such as e3 would let Black catch up.",
        es: "El peón ataca d5 y libera el alfil de f1. Si las negras toman, Ne5 llega con juego activo. Jugadas lentas como e3 dejarían que las negras se pongan al día.",
      },
      solutions: ["e4"],
    },
  ],
  summary: {
    en: "Develop with threats, open lines while you are ahead, and remember that the lead in time does not last.",
    es: "Desarrolla con amenazas, abre líneas mientras vas adelante y recuerda que la ventaja de tiempo no dura.",
  },
};
export default initiative;
