# Integración para Codex

Rama `feature/soaks-learning-engine`, creada desde `dev/tempofoil-v1` (9a37af0). Solo añade archivos: no cambia interfaz, navegación, tablero, Stockfish, base de datos ni despliegue.

## 1. Módulos

| Archivo | Uso |
| --- | --- |
| `src/infrastructure/pedagogy/content.ts` | `loadLearningEngine()`: carga diferida y motor listo. Punto de entrada |
| `src/application/pedagogy/learning-engine.ts` | `createLearningEngine(deps)`: las funciones. Válido también en el servidor |
| `src/application/pedagogy/history.ts` | `toScheduled` y `eventsFromHistory`: puente con FSRS y el historial actual |
| `src/infrastructure/pedagogy/evidence.ts` | `toEngineEvidence` y `toGameRecord`: convierten los análisis guardados |
| `src/infrastructure/pedagogy/catalog.ts` | `catalogPort`: lectura de `eco.ts` |
| `src/domain/pedagogy/contracts.ts` | Tipos comunes |

## 2 a 4. Funciones, entradas y salidas

Todas devuelven `Result<T>`: `{ ok: true, value }` o `{ ok: false, error: { code, message: { en, es }, recoverable } }`. Los textos son `{ en, es }` y el español ya lleva la notación española. No leen el reloj: `now` es un argumento. Un dato con formato incorrecto devuelve `invalid-input`; `detail` dice cuál.

| Función | Entrada | Salida |
| --- | --- | --- |
| `explainMove` | `fen, move, elo, engine?, history?` | `short, detailed, points, conceptIds, squares, arrows, evidence, opening?` |
| `explainPosition` | `fen, elo` | `short, detailed, concepts, squares, arrows, material` |
| `identifyConcepts` | `fen` | Conceptos con casillas y texto |
| `compareMoves` | `fen, moves: [a, b], engine?, extraLines?` | `preferred?, differences, summary, arrows` |
| `generateHint` | `exerciseId, level: 1–4, step?` | `text, squares, arrows, san?` (solo nivel 4) |
| `evaluateStudentMove` | `exerciseId, answer, step?, elo…` o `fen, move, objective, elo…` | `correct, complete, step, reply?, fen?, feedback?, message, retryAllowed, creditsMastery` |
| `detectMistakePatterns` | `games: GameRecord[]` | `themes, repeatedMoves, findings` |
| `generatePersonalExercise` | `game, ply, engine?` | `exercise` público, o error `refused` o `no-evidence` con el motivo en `detail` |
| `generateLesson` | `{ lessonId }` o `{ lineId, side, elo }` | Lección y ejercicios públicos |
| `recommendNextLesson` | `LearnerState, count?` | `lessons` y `concepts`, con razones |
| `generateTrainingPlan` | `LearnerState, days, minutesPerDay, reviews?` | Días con bloques |
| `calculateConceptMastery` | `events, now, conceptIds?` | Estado por concepto |
| `analyzeRepertoireCoverage` | `lines, color, observed?, events?` | Huecos, ramas, transposiciones, conflictos y olvidos |
| `recommendOpeningPreparation` | Lo anterior y `opponent?, count?` | `gaps, exercises, transitions, opponent?` |
| `generateWeeklyReport` | `LearnerState, utcOffsetMinutes?` | Actividad, avances, repasos y resumen |
| `generateChallenge` | `kind, seed, difficulty, family?, repertoire?, pool?` | `ChallengeDefinition` sin soluciones |
| `generateChallengeHint` | `challengeId, itemId, level` | Pista si las reglas del reto la permiten |
| `validateChallengeAnswer` | `challengeId, itemId, attempt` | `solved, steps` |
| `calculateChallengeScore` | `challengeId, submissions` | Puntuación recalculada |
| `askCoach` (asíncrona) | `fen, elo, question` o `intent`, y contexto opcional | Respuesta, continuación, siguiente pregunta |

`LearnerState` es `{ elo, events?, games?, completed?, due?, now }`. `due` es un `Map` de concepto a número de repasos. `utcOffsetMinutes` son los minutos al este de UTC (`-new Date().getTimezoneOffset()`); sin él, los días activos se cuentan en UTC.

`engine` debe ser el análisis de la posición exacta y tener profundidad 8 o más. Si no, se ignora. En `explainMove` es el análisis de la posición **después** de la jugada; en las demás funciones, el de la posición `fen`.

`ply` y `GameRecord.evidence[].ply` empiezan en 0. `Assessment.ply` empieza en 1: usar `toGameRecord`, que hace la conversión.

Solo para código de confianza, porque contienen soluciones: `exportExercise`, `exportChallengeKey`, `restoreExercise`, `restoreChallenge`.

## 5. Ejemplos

`node scripts/pedagogy/examples.mjs` imprime respuestas reales de: acierto, alternativa válida, error, falta de análisis, posición no válida, entrada vacía, sin conexión, pistas progresivas, recuperación de errores y reto.

```ts
import { loadLearningEngine } from "../infrastructure/pedagogy/content";

const engine = await loadLearningEngine({ modules: ["tactics"] });
const lesson = engine.generateLesson({ lessonId });
if (!lesson.ok) return showError(lesson.error.message[lang]);

const result = engine.evaluateStudentMove({
  exerciseId, answer: { move: "e2e4" }, step, elo, priorAttempts, hintLevel,
});
if (result.ok) {
  setMessage(result.value.message[lang]);
  step = result.value.step; // hace falta en la llamada siguiente de una secuencia
  if (result.value.reply) playOpponent(result.value.reply);
}
```

`move` y `objective.solutions` aceptan SAN en inglés o UCI (`Nf3`, `O-O`, `e2e4`, `e7e8q`). El español de los textos es solo para mostrar.

Tres avisos sobre los retos:

- El resultado depende de la semilla **y** de los módulos cargados. Para que dos personas reciban el mismo reto, cargar todos los módulos o generarlo en el servidor.
- `validateChallengeAnswer` no cuenta intentos. No exponerla sin límite en un reto con clasificación.
- `weekly-opening` con `family` necesita diez posiciones distintas. Con familias pequeñas devuelve `no-evidence`.

Las funciones son síncronas, salvo `askCoach`. Conviene llamar desde un worker a `detectMistakePatterns`, `recommendNextLesson`, `generateTrainingPlan`, `generateWeeklyReport`, `analyzeRepertoireCoverage`, `recommendOpeningPreparation` y a los retos de apertura o repertorio: con muchos datos tardan de uno a varios segundos. `detectMistakePatterns` reutiliza el resultado si recibe el mismo objeto `GameRecord`.

## 6. Puntos de integración en la interfaz

| Pantalla actual | Cambio propuesto |
| --- | --- |
| Práctica de aperturas | Sustituir la respuesta inmediata por `evaluateStudentMove`. Hoy `openingFeedback` nombra la jugada esperada tras el primer fallo |
| Pista | Un botón que pide el nivel siguiente. Guardar el nivel más alto y enviarlo como `hintLevel` |
| Revisión de partida | `explainMove`, `compareMoves` y `askCoach` con el análisis ya guardado |
| Ejercicios de tus errores | `generatePersonalExercise`. Mostrar el motivo cuando no se crea |
| Aprender | Academia por módulos con `loadContent()` y `recommendNextLesson` |
| Laboratorio de repertorio | `analyzeRepertoireCoverage` y `recommendOpeningPreparation` |
| Inicio | `generateTrainingPlan` y `generateWeeklyReport` |

Dibujo de flechas (`EducationalArrow.role`): `idea`, `threat`, `defense`, `reply`, `line`. El color lo decide el sistema de diseño.

Las opciones de una pregunta fuera de un reto vienen en orden fijo: mezclarlas antes de mostrarlas.

## 7. Archivos existentes que habrá que tocar

Ninguno se modificó. Para integrar:

- `src/domain/openingFeedback.ts` y la vista que lo usa: revelación prematura.
- La vista de práctica: estado de nivel de pista y paso de la secuencia.
- `src/domain/learning.ts`: opcional. `Attempt` no guarda el nivel de pista ni los conceptos. Añadir `hintLevel?: 0 | 1 | 2 | 3 | 4` y `conceptIds?: string[]` daría datos más finos.
- `server/`: solo para retos competitivos.

## 8. Migración

No hace falta. No cambia ningún esquema ni clave. `toScheduled(exercise)` produce el `Exercise` que ya acepta `review()`, con `source: "academy:<id>"`. `eventsFromHistory(history, engine.conceptsOfExercise)` lee también los intentos antiguos: deduce el concepto de la solución y cuenta cualquier ayuda como pista de nivel 3.

Las respuestas de casillas y de opción no tienen equivalente en FSRS. Si se quieren programar, necesitan un almacén propio.

Guardar los ejercicios personales con `exportExercise(id)` y volver a registrarlos con `restoreExercise` al iniciar.

## 9. Dependencias

Ninguna nueva. Solo `chess.js` en ejecución. El contenido se divide por módulo con `import()`.

## 10. Comandos de validación

```powershell
npx vitest run test/pedagogy
```

```powershell
node scripts/pedagogy/examples.mjs
```

```powershell
node scripts/pedagogy/verify.mjs academy all --check
```

```powershell
npm run check
```

## 11. Dependencias externas pendientes

- Servidor para retos con clasificación: guardar `ChallengeKey`, medir el tiempo y registrar las pistas.
- Posiciones reservadas para el servidor. `scripts/pedagogy/lichess.mjs` descarga problemas CC0.
- Proveedor de IA: implementar `CoachProvider` en el servidor, pedir consentimiento y pasar `allowExternal`.
- Revisión del contenido por un entrenador humano.

## 12. Limitaciones

Ver [COVERAGE.md](COVERAGE.md).
