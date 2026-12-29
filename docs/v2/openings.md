# De la partida a la apertura estudiada

En **Progreso → Tus aperturas en partida** elige la partida. La primera diferencia lleva a la decisión del PGN. **Estudiar desde esta posición** abre la lección con explicaciones. En el resumen de la partida, **Practicar la apertura completa** abre el mismo curso en modo de recuerdo. Conserva tu color y te permite volver al punto guardado. **Desde el inicio** permite reconstruir la línea completa.

## Qué se mide

| Indicador | Interpretación |
| --- | --- |
| Fundamentos | Desarrollo de piezas menores desde sus casillas iniciales y enroque en las primeras diez jugadas propias disponibles. Solo para el tablero inicial normal. |
| Cobertura del repertorio | Decisiones con una respuesta guardada sobre las observadas. Se consideran las diez primeras jugadas propias y las posiciones posteriores preparadas, hasta la profundidad de las líneas guardadas. También se indica cuántas respuestas preparadas se siguieron. |
| Línea estudiada | Se distinguen el nombre ECO de la partida y el curso con evidencia de estudio en ese color. Las demostraciones ayudan a localizar la posición y no otorgan dominio. |
| Primera diferencia | La primera decisión diferente pendiente de resolver, propia o rival. Si otro orden vuelve a la misma posición del curso se reconoce la transposición. Se conservan el turno, el enroque y la captura al paso legal. |
| Precisión de apertura | Solo decisiones evaluables de ese jugador durante la fase de apertura. Se informa del tamaño de la muestra y de los resultados preliminares. |
| Medio juego y final | Se puede saltar a la primera decisión de cada fase detectada. El curso puede seguir enseñando posiciones del medio juego. El repaso de errores de apertura excluye las pérdidas del medio juego y del final. |

Una salida del catálogo o del repertorio, por sí sola, no demuestra que el movimiento sea inferior. Si no hay evidencia de estudio, se usa el curso de la apertura reconocida. Si faltan evaluaciones, la comparación del PGN con el curso funciona igualmente. El indicador de evaluación tras la décima jugada negra en las estadísticas históricas mantiene su punto de referencia para comparar partidas.

## Verificación del escenario E

Antes del ajuste, tres pruebas de regresión fallaron. Con blancas y con negras, el informe se detenía en 10 de 10 decisiones y omitía la diferencia de la jugada 17. En otra prueba, una pérdida marcada como final se ofrecía para repasar una apertura.

Después del cambio, la [prueba de dominio y navegación](../../test/opening-v2.test.ts) verifica una rama guardada con 17 decisiones preparadas y 16 seguidas. Incluye además la transposición de la Caro-Kann, la decisión 27 de negras en Viena, la terminación por mate, una etiqueta ECO de un solo movimiento y el filtro de errores por fase.

La [prueba de navegador](../../e2e/opening-v2.spec.ts) recorre las 50 medias jugadas de la Italiana del paquete local, importa un PGN sintético terminado y comprueba el cambio en la jugada 17. En esta prueba se ha estudiado el curso sin añadirlo al repertorio. Los dos conceptos aparecen separados.

| Color | Jugada del PGN | Respuesta del curso | Posición recuperada |
| --- | --- | --- | --- |
| Blancas | 17.Rc3 | 17.Re1 | Tras 16…a6 |
| Negras | 17…Rb8 | 17…h6 | Tras 17.Re1 |

Las dos pantallas usan notación internacional. En el ejemplo con negras, el catálogo llega a 7.Bd2 y el curso seguido llega hasta 17.Re1. La primera captura se tomó antes de recibir la precisión del motor. La segunda contiene resultados preliminares.

| Progreso | Revisión |
| --- | --- |
| ![Progreso con la diferencia en 17…Rb8](img/aperturas/progreso-negras.png) | ![Revisión con 17…Rb8 y acceso al curso](img/aperturas/revision-negras.png) |

Se verificó la apertura del curso en la posición correcta, la recarga, el acierto tras la demostración reciente, otra recarga y el retorno al final de la lección guardada. Quedó un solo intento asistido y cero XP. Se reutiliza el registro acotado de ayuda de la aplicación.

- Pasaron 43 pruebas unitarias dirigidas en nueve archivos.
- Pasaron las 14 pruebas de navegador de las cuatro suites indicadas abajo, incluidas las históricas de lecciones, recuperación sin conexión y escritura interrumpida.
- Tras afinar el registro de ayuda por solución, se repitió E con ambos colores en Chromium y WebKit. Pasaron los cuatro casos en una compilación local separada, con emulación táctil de 390 × 844, IndexedDB y Stockfish local. Esta verificación utilizó PGN sintéticos y no incluyó un iPhone físico ni una cuenta externa.

Los paquetes, el catálogo y los identificadores FSRS se conservaron. La [cobertura existente](../personal/summary.json) registra 3.865 secuencias oficiales, tres ejemplos adicionales y 163.993 medias jugadas. Las pruebas dirigidas verifican el recorrido y los cómputos indicados, sin atribuir revisión editorial humana al material generado.

## Reproducción

Desde la raíz, con dependencias y navegadores de Playwright instalados, ejecutar los comandos siguientes. La configuración habitual de Playwright utiliza Chromium e incluye recorridos que abren WebKit. La pasada adicional de E en los dos motores usó una configuración local separada.

```sh
npx vitest run test/opening-v2.test.ts test/game-lesson.test.ts test/deep-course.test.ts test/plan-evidence.test.ts test/repertoire-lab.test.ts test/personal-stats.test.ts test/opening-report.test.ts test/learning.test.ts test/independent-v2.test.ts --maxWorkers=1
npm run build
npx playwright test --project=personal e2e/opening-v2.spec.ts e2e/deep-study.spec.ts e2e/interactive-lesson.spec.ts e2e/game-lesson.spec.ts
```
