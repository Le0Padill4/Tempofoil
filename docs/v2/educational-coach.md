# Entrenador de decisiones

## Cómo usarlo

En una partida terminada, entra en Revisión y abre Preguntar al entrenador. Vuelve a la posición anterior y piensa qué está atacado. Elige una pregunta para inspeccionar la relación en el tablero, sigue la variante o prueba otra jugada. La partida original conserva su resultado. Practica otra vez más tarde sin ver la respuesta.

La edición anterior ya explicaba jugadas y ofrecía variantes. Faltaba conectar una pregunta con su posición exacta, distinguir la respuesta registrada de la que calcula el motor y valorar una alternativa nueva con el mismo contexto. El entrenador trabaja localmente y produce texto original mediante reglas y notas editoriales existentes.

## Evidencia y límites

- [Reconstrucción](../../src/domain/review/review-lines.ts). Se reproducen por separado la partida, la respuesta calculada tras la jugada de la partida, la mejor línea disponible y la alternativa explorada. Cada rama parte de la misma posición. Se comprueban el turno, la notación canónica, el identificador de jugada y las terminaciones. Para detectar repeticiones se utiliza el historial reversible. Una posición FEN aislada no demuestra una repetición previa.
- [Relaciones](../../src/domain/review/review-evidence.ts). Los detectores reutilizan los mapas de ataque, el material, la estructura de peones y los motivos de las lecciones. Una pieza clavada puede cubrir una casilla sin tener una captura legal. Para mostrar una recaptura concreta se vuelve a consultar el conjunto de jugadas legales. El balance material cuenta capturas y promociones en la línea explorada. Puede cambiar más adelante.
- [Preguntas](../../src/application/position-coach.ts). Cada una tiene una posición, hasta dos flechas con descripción, hasta cuatro casillas y, cuando procede, una secuencia legal. La escena de la defensa de un mate se dibuja después del jaque. La animación comienza antes de la decisión. Color y texto identifican la relación.
- [Lenguaje](../../src/application/coach-language.ts). Los niveles inicial, en desarrollo, intermedio, avanzado y experto muestran primero hasta dos, tres, cuatro, cinco o seis medias jugadas. Los límites de 800, 1200, 1600 y 2000 son preferencias educativas configurables. Las jugadas originales y el Elo del perfil permanecen intactos. Las explicaciones en español e inglés admiten una preferencia separada de notación.

El motor sugiere una continuación a la profundidad alcanzada. La [documentación de Stockfish sobre variantes](https://stockfishchess.org/blog/2024/stockfish-17/) distingue la línea conocida por el motor de una demostración exhaustiva. Si las profundidades difieren, se muestran las jugadas sin atribuir una pérdida numérica comparable. Los motivos incompletos se tratan con cautela. Por ejemplo, se puede constatar que una pieza no tiene movimiento propio, pero otra pieza podría salvarla. La repetición de jaques observada no prueba que todas las defensas conduzcan a tablas. No se afirma una revisión editorial humana de todas las posiciones.

La [guía de aprendizaje del IES](https://ies.ed.gov/ncee/wwc/PracticeGuide/1) fundamenta la alternancia entre ejemplos y práctica, y el uso de preguntas explicativas. El [estudio de Gobet y Simon](https://chrest.info/PY3602-Psychology-of-Expertise/Articles-www/II%20Empirical%20studies/Templates_in_chess_memory.pdf) motiva destacar relaciones entre piezas. Las [preguntas de DecodeChess](https://decodechess.com/faq/) y la [revisión de Chess.com](https://support.chess.com/en/articles/8584089-how-does-game-review-work) orientaron la organización por amenazas y respuestas. Estas referencias no validan una mejora de Elo.

## Verificación reproducible

Ejecuta `npx vitest run test/coach-motifs.test.ts test/position-coach.test.ts test/understanding.test.ts`. Pasaron 55 pruebas, incluidas 47 nuevas. Las posiciones de los detectores se reproducen con chess.js y se comparan con casos negativos. Las puntuaciones de esas pruebas unitarias son sintéticas.

También se probó localmente el motor Stockfish Lite incluido mediante un trabajador de Node y una partida sintética de siete medias jugadas. En esa ejecución se obtuvieron explicaciones para ambos colores. Después de 1.e4 e5 2.Ac4 Cc6 3.Dh5 Cf6, 4.Dd1 quedó como jugada registrada y 4.Dxf7# como alternativa a profundidad 18. La respuesta distingue el ataque del caballo de f6, la defensa de f7 desde c4 y la imposibilidad de bloquear el jaque. No hay continuación tras el mate. Las profundidades logradas dependen del dispositivo y del tiempo disponible.

## Qué puede explicar

Los [diagramas de control](../../test/coach-motifs.test.ts) aíslan patrones y los contrastan con una respuesta distinta. Los detectores comparten [reglas de táctica](../../src/domain/understanding/tactics.ts), [reglas de estrategia](../../src/domain/understanding/strategy.ts) y mapas de ataque. La pregunta elegida prioriza un hecho que afecta a la decisión.

| Tema | Evidencia que se puede mostrar |
| --- | --- |
| Amenaza directa | Ataques dobles, clavadas absolutas y relativas, enfiladas, descubiertas, jaque doble, contrajaque y desaparición de un defensor |
| Material | Piezas sin defensa, capturas y recapturas legales, sobrecarga, desviación, atracción, interferencia, jugada intermedia e intercambios |
| Rey | Jaque, mate, riesgo en la última fila, rutas de escape, sacrificio con secuencia de mate, repetición de jaques y ahogado |
| Plan | Desarrollo, enroque, presión central, ruptura de peones, actividad, peón doblado, pareja de alfiles, columna abierta o semiabierta, diagonal y puesto avanzado |
| Transición y final | Cambio de piezas, distancia del rey a los peones, oposición directa, amenaza de coronación y tablas |

La detección es condicional. Por ejemplo, una pieza sin salida por sus propios medios no está necesariamente perdida. Una diagonal atacada no garantiza una captura segura. La comprobación de legalidad usa el turno correcto y se detiene en posiciones terminales. La comparación de una alternativa descarta las respuestas de otra posición, color o jugada.

## Cómo se califica un intento

- La memoria de una secuencia comprueba la jugada del curso. Otra respuesta legal queda fuera de la línea sin recibir por ello una etiqueta de error de ajedrez.
- En un mate en una, chess.js comprueba el resultado de la jugada aunque falte entre las tres candidatas. En la posición `7k/5K2/6Q1/8/8/8/8/8 w - - 0 1` se admiten Dg7#, Dg8#, Dh6# y Dh5# con una sola tarjeta.
- En revisión, una candidata nueva se consulta desde el historial de la partida. Se exige una raíz compatible y profundidad comparable de al menos 12 para valorar la alternativa con el motor. La equivalencia, una respuesta buena y una idea jugable algo menos precisa reciben textos distintos. En las pruebas de táctica o de la mejor jugada, si la evidencia no demuestra que se haya satisfecho el objetivo tampoco se declara un fallo por descarte.
- Una búsqueda pendiente, cancelada o inconcluyente deja intacto el historial. Solo el primer intento evaluable puede cambiar la programación de esa decisión. La corrección posterior registra la recuperación.
- La pista, la demostración y la práctica guiada dejan señales recientes en el perfil. Se conservan como máximo 100 durante diez minutos. Se considera la misma posición con los mismos derechos de juego, aunque cambie el contador. Si se conoce la respuesta mostrada, enseñar e4 no marca d4 como aprendida. Un acierto inmediato con ayuda no da puntos de recuerdo independiente. Para considerar autónoma una repetición posterior también se exige resolverla sin pistas.

La ventana es una protección contra la copia inmediata. No mide la memoria individual ni reemplaza el intervalo de FSRS. Los [casos de calificación](../../test/exercise-v2.test.ts) y los [recorridos en navegador](../../e2e/coach-v2.spec.ts) comprueban objetivos, alternativas, reproducción, cancelación y conservación del resultado.
