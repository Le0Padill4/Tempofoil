# Investigación, auditoría y decisiones

## Ciencia del aprendizaje

| Hallazgo | Fuente | Decisión |
| --- | --- | --- |
| Recuperar (g = 0,37), espaciar (g = 0,20) e intercalar (g = 0,40) mejoran el aprendizaje en aulas | [Metaanálisis](https://consensus.app/papers/details/w:08a94097-7a5b-468e-b319-4fa0764eadcb/?utm_source=claude_code) | El alumno responde antes de leer. Repasos primero en el plan. Práctica mezclada al día siguiente |
| Intercalar ayuda más con categorías parecidas (g = 0,42) | [Metaanálisis](https://consensus.app/papers/details/w:26bb7cec-0325-46d2-b3e6-7bd28b340c65/?utm_source=claude_code) | Mezclar motivos que se confunden, como clavada y enfilada |
| Espaciar en matemáticas: g = 0,28. La recuperación no fue concluyente | [Metaanálisis](https://consensus.app/papers/details/w:2b4fe717-a922-423e-ac99-d4b24c00feb4/?utm_source=claude_code) | No prometer un efecto concreto |
| La ayuda favorece a principiantes (d = 0,505) y perjudica a expertos (d = −0,428) | [Metaanálisis](https://consensus.app/papers/details/w:7ebc984e-215f-4560-ac7e-b97dad8ce15e/?utm_source=claude_code) | Cinco bandas. Las definiciones desaparecen desde 1600 |
| Retirar la ayuda de forma adaptada supera a retirarla de forma fija | [Estudio](https://consensus.app/papers/details/w:9861bf74-9b0d-4b90-94bb-cc3f69655ba3/?utm_source=claude_code) | Ejemplo, demostración, guiado, independiente, evaluación y transferencia |
| En Chess.com (N = 44.213) la práctica deliberada fue 3,61 veces más eficiente que jugar | [Estudio](https://consensus.app/papers/details/w:de2e4ee2-9f85-4a1c-b887-09d6235f7559/?utm_source=claude_code) | Ejercicios de errores propios. Es un dato observacional |
| El estudio serio fue el mejor predictor de nivel | [Estudio](https://consensus.app/papers/details/w:b7e6d1e0-afb7-4683-926d-85392626940a/?utm_source=claude_code) | El plan reserva tiempo para estudiar antes de jugar |

Son efectos medios de otros contextos. No demuestran que esta implementación enseñe mejor.

## Productos consultados

| Producto | Idea útil | Uso aquí |
| --- | --- | --- |
| [Chess.com Coach](https://www.chess.com/announcements/view/level-up-your-puzzle-practice-with-coach) | Primero una pista verbal y luego la solución | Cuatro niveles con garantía de no filtrar |
| [Chess.com Game Review](https://support.chess.com/en/articles/8584089-what-is-game-review) | Clasificación y repetición de errores | Tres preguntas separadas en vez de una etiqueta |
| [Lichess, lecciones interactivas](https://lichess.org/@/lichess/blog/interactive-lessons/WtDErSQA) | Respuesta propia para cada jugada errónea | Explicación de la jugada hecha |
| [Chessable](https://chessentials.com/?p=9809) | Fallo suave ante alternativas | `playable` y `different-opening` |
| [Chessbook](https://publish.obsidian.md/chessbookwiki/Chessbook+Spaced+Repetition+System) | FSRS para el repertorio | Se conserva el FSRS existente |
| [ChessTempo](https://ChessTempo.com/manual/en/manual.html) | Conjuntos por motivo y dificultad | Selección por concepto y banda |
| [Aimchess](https://aimchess.com), [Listudy](https://listudy.org/) | Debilidades y repetición de líneas | Detectores y ejercicios del repertorio |

No se copió contenido. **Sin revisar:** Chessreps, Chessly, Duolingo y la cobertura de huecos de Chessbook. No se probaron cuentas de pago.

## Auditoría de `dev/tempofoil-v1` (9a37af0)

| Problema | Dónde | Resuelto con |
| --- | --- | --- |
| Tras un fallo se nombra la jugada esperada | `openingFeedback.ts` | `evaluateStudentMove` |
| Una sola pista, sin niveles | `Exercise.hint` | `hints.ts` |
| Para principiantes, la tarea ya señala las casillas | `coachingTask` | Casillas solo desde el nivel 2 |
| Una jugada buena distinta se trata como fallo del ejercicio | Práctica de aperturas | `soundness` y `satisfiesObjective` separados |
| Explicaciones por reglas repetidas entre líneas | Dosieres generados | Diferencias entre tableros y perfil de la familia |
| Sin conceptos, prerrequisitos ni estados de dominio | `learning.ts` guarda posiciones | `concept.ts`, `mastery.ts` |
| El historial no distingue niveles de ayuda | `Attempt.assisted` | `LearningEvent.hintLevel`. Propuesta en la integración |
| Errores agrupados solo por posición exacta | Estadísticas personales | Temas y repeticiones por separado |

Los problemas de interfaz siguen presentes en las pantallas actuales hasta que se integre este módulo.

## Matriz de implementación

| Versión | Módulos | Tests |
| --- | --- | --- |
| V1.4 | `concept`, `explain`, `hints`, `feedback`, `level`, `opening`, `opening-lesson` | `scenarios`, `content` |
| V1.5 | `coach`, `compare`, `mistakes`, `personal`, `mastery`, `recommend`, `plan` | `coach`, `games`, `learning` |
| V1.6 | `repertoire`, `opponent` | `games` |
| V1.7 | `curriculum`, `quality`, `content/pedagogy/academy` | `content` |
| V1.8 | `challenge` | `challenge` |
