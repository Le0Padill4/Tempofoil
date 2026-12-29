# Contrato de consumo educativo de Tempofoil

La versión 1 describe el límite interno que consume la app. Soaks conserva su interfaz pública. Cuando se reciba, el adaptador de infraestructura traducirá sus tipos y nombres sin intervenir en su lógica.

- [Puerto y tipos](../src/application/integrations/learning-engine/index.ts) contiene `LearningInput`, `LearningContext`, `LearningEngine`, `LearningOutput` y `LearningResult`.
- [Validación](../src/application/integrations/learning-engine/validation.ts) especifica los esquemas estrictos por operación. El cliente admite métodos parciales y rechaza versiones desconocidas.
- [Adaptador local](../src/infrastructure/integrations/learning-engine/index.ts) importa la validación bajo demanda y recibe un método tipado por capacidad, contexto y AbortSignal. Las llamadas se cancelan a los 20 segundos. Se omiten métodos dependientes de red mientras no haya conexión. No hay transporte externo ni claves en el navegador.
- [React](../src/ui/learning/contract.ts) expone `useLearning(nombre, entrada)`. Sin entrada permanece inactivo. Compruebe `available` al ofrecer controles y `status` antes de usar `data`. Al cambiar de contexto se descarta la respuesta anterior incluso si el proveedor ignora la cancelación. El llamante debe identificar la actividad y remontar el componente al cambiar de perfil.
- [Hechos](../src/application/integrations/learning-engine/facts.ts) proyecta una muestra de partidas finalizadas sin nombres, enlaces, PGN ni notas. Incluye resultados, color, ECO, confianza temporal mediante ausencia de fecha dudosa, precisión disponible y números de jugada en medias jugadas desde 1. También proyecta intentos y ramas, sin puntuar ni recomendar. Los consumidores deben limitar la muestra a la consulta de cada pantalla.

## Datos

La posición es la FEN anterior a la decisión. `history` contiene SAN canónico desde `startFen` o la posición inicial hasta esa FEN exacta. `color` identifica al jugador, `turn` se deriva del tablero. `move` y `alternative` son SAN legales en esa misma posición, con UCI derivada. Las evaluaciones siguen la perspectiva de blancas de Stockfish en la app, centipeones o mate firmado, profundidad, hasta tres candidatos y líneas SAN verificadas. La clasificación procede de la app. Idioma `es` o `en`, con notación traducida solo al presentar.

| Grupo | Métodos de consumo | Datos devueltos |
| --- | --- | --- |
| Ayuda | explainMove, explainPosition, compareMoves, generateHint | Resumen localizado, detalle, casillas, flechas o línea legal |
| Intentos | evaluateStudentMove | Feedback, veredicto correct/alternative/retry, respuestas automáticas legales tras la jugada, fin, dominio de 0 a 100 y vencimiento opcionales |
| Diagnóstico | identifyConcepts, detectMistakePatterns, calculateConceptMastery | Identificadores y resúmenes o dominio y fecha de revisión en milisegundos UTC |
| Academia | listLessons, generateLesson, generatePersonalExercise | Lecciones identificadas y versionadas, dificultad 1–5, conceptos, prerrequisitos, ejercicios con FEN, objetivo, modalidad y demostración opcional |
| Plan | recommendNextLesson, generateTrainingPlan, generateWeeklyReport | Actividades justificadas con referencias trazables o informe. Sesiones 5/10/15 minutos y periodos 7/30/90 días |
| Preparación | analyzeRepertoireCoverage, recommendOpeningPreparation | Referencias a ramas suministradas, estados y motivos o actividad |
| Solo servidor | generateChallenge, validateChallengeAnswer, calculateChallengeScore | Definición pública con vencimiento y versiones, validación y resultado bajo política identificada |

Los intentos admiten respuesta, cantidad de pistas y fecha. En una decisión oculta, `hidden` contiene las SAN que se deben proteger. No se remite al proveedor. Se rechazan textos con la casilla objetivo, líneas de solución y marcas reveladoras. El motor debe además entregar contenido semánticamente seguro. Las respuestas inválidas, capacidades ausentes, incompatibilidad, desconexión, cancelación y fallos son estados distintos. Mantener la experiencia local existente u ofrecer indisponibilidad explícita. El contrato del navegador excluye toda autoridad competitiva.

## Aplicación 1.8

La vista del entrenador solicita conceptos solo al consultar una posición. La Academia solicita patrones al desplegar los temas personales. Al elegir un tema se consulta el dominio. La generación de un ejercicio exige una acción explícita y un evaluador disponible. Se permite que el ejercicio indique su dificultad y versión. Si omite la versión, la aplicación identifica el formato local como `contract-1`. Se conserva la definición validada para reabrir la misma posición. Las sesiones incluidas en los hechos transmiten identificadores, fechas, conceptos y recuentos. Se omiten los textos de las respuestas.

El validador rechaza un pase de turno, FEN inválida, secuencias ilegales, una respuesta de dominio para otro concepto y la referencia a una partida fuera de la muestra. La comprobación de tipos y legalidad no garantiza el valor pedagógico del texto. Los comentarios con respuestas ocultas requieren además una garantía del proveedor. Se debe revisar la calidad con ejemplos bilingües antes de activar las funciones.

Las tres operaciones educativas de competición se complementan con el catálogo de convocatorias, la clasificación y la revisión opcional tras el cierre. La definición pública debe ser idéntica para participantes de la misma convocatoria. Véase [el contrato de servidor](LEO-CONTESTS.md). La app no interpreta el código de política educativa ni calcula el orden de la tabla.
