# Motor de aprendizaje 1.0 (V1.4 a V1.8)

Lógica educativa y contenido, sin interfaz. Todo funciona sin conexión, sin cuenta y sin IA. Ninguna pantalla existente lo usa todavía: la integración está en [CODEX-INTEGRATION.md](CODEX-INTEGRATION.md).

| Documento | Contenido |
| --- | --- |
| [CODEX-INTEGRATION.md](CODEX-INTEGRATION.md) | Funciones, entradas, salidas, ejemplos y puntos de integración |
| [RESEARCH-AND-AUDIT.md](RESEARCH-AND-AUDIT.md) | Investigación, auditoría inicial y matriz de cambios |
| [COVERAGE.md](COVERAGE.md) | Cobertura medida, pruebas y limitaciones |
| [AUTHORING.md](AUTHORING.md) | Reglas para escribir contenido (en inglés) |

## Capas

```
src/domain/pedagogy/          reglas puras: tablero, motivos, explicación, pistas, errores, dominio, retos
src/content/pedagogy/         conceptos, aperturas, academia y evidencia de cada ejercicio
src/application/pedagogy/     createLearningEngine: una función por necesidad, con resultados tipados
src/infrastructure/pedagogy/  catálogo existente, análisis de Stockfish guardados y carga diferida
scripts/pedagogy/             verificación sin interfaz, cobertura y ejemplos ejecutables
```

Se respetan las reglas de `verify-release.mjs`: el dominio no importa aplicación ni infraestructura. No hay otro motor de ajedrez: la app sigue usando su Stockfish y este módulo solo lee resultados ya guardados. Los scripts usan el mismo paquete `stockfish` instalado y la tabla de finales pública de Lichess.

## Principio: cada frase tiene una fuente

`ChessEvidence.source` indica de dónde sale una afirmación:

| Fuente | Qué permite afirmar |
| --- | --- |
| `board` | Hechos calculados con chess.js: legalidad, jaque mate, ataques, cambios, estructura |
| `engine` | Comparaciones de una búsqueda guardada, con su profundidad |
| `tablebase` | Resultado exacto con 7 piezas o menos |
| `catalog` | Nombre de la línea. No mide calidad ni popularidad |
| `editorial` | Texto escrito por un modelo de lenguaje y revisado por reglas. No implica revisión humana |
| `history` | Respuestas del propio alumno |

Si falta evidencia, el motor lo dice (`insufficient-evidence`, `no-evidence`). Nunca rellena el hueco con una suposición.

## Explicación de jugadas

`moveDelta` compara los dos tableros reales alrededor de la jugada. `movePoints` convierte las diferencias en ideas ordenadas por importancia. `explainLegalMove` elige cuántas mostrar según el nivel. Los costes tácticos nunca se ocultan. En una apertura se añade la razón de la familia si el perfil la tiene para esa pieza y esa casilla.

## Evaluación: tres preguntas separadas

1. ¿Es legal? (`legal`)
2. ¿Es buena? (`soundness`: `sound`, `inaccurate`, `bad`, `unknown`)
3. ¿Cumple el objetivo del ejercicio? (`satisfiesObjective`)

`classification` resume las tres en una de 12 clases. Una jugada buena que no cumple el objetivo no se marca como error. Mientras el objetivo siga pendiente, ningún campo de la respuesta contiene la solución. La línea de refutación se corta antes de una jugada tuya que la repita. Un análisis de otra posición o con profundidad menor de 8 se ignora. Los umbrales de pérdida son los de `classification.ts`.

## Pistas

| Nivel | Muestra |
| --- | --- |
| 1 | Concepto. Ninguna casilla |
| 2 | Pieza que importa. No su destino |
| 3 | Objetivo o zona. No la jugada |
| 4 | Solución y explicación |

Los tests recorren cada paso de todos los ejercicios de la academia: los niveles 1 a 3 no nombran la jugada, no marcan su casilla de destino y siempre dejan al menos dos opciones abiertas en las preguntas. Si una pieza solo tiene una captura posible, saber que captura ya casi la revela.

## Nivel

Cinco bandas: menos de 800, 800, 1200, 1600 y 2000 o más. Cambian la cantidad de ideas, la longitud de las líneas y las definiciones. No bloquean contenido. Con 8 o más primeros intentos, los resultados pueden mover la presentación una banda como máximo.

## Errores recurrentes

Trece detectores en `mistakes.ts`. Los principios no son reglas: un detector posicional exige una pérdida medida a profundidad 8 o más y calla cuando el motor eligió la misma jugada. Los temas agrupan posiciones distintas. `repeatedMoves` exige la misma posición y la misma jugada. Con menos de tres partidas el resultado se marca `small`.

## Ejercicios personales

Se crean solo con una solución demostrada: mate en una, o una línea de motor que separa las soluciones del resto. Si no, se devuelve el motivo (`ambiguous`, `too-shallow`, `not-a-mistake`…). La partida original solo se lee.

## Dominio y recomendaciones

Estados: `new`, `exposed`, `assisted`, `demonstrated`, `independent`, `retained`, `transferred`, `applied` y `needs-review`. Retener exige tres días entre dos aciertos limpios del mismo ejercicio. Transferir exige otra posición. Los reintentos y las pistas no suman XP ni alcanzan los estados de dominio. Una jugada forzada tampoco cuenta. Dos aciertos limpios en posiciones distintas bastan para `independent`, también en preguntas de opciones, así que un acierto por azar es posible. Cada recomendación incluye sus razones. `order` solo sirve para ordenar y no debe mostrarse como porcentaje.

## Repertorio

Un grafo de posiciones une las transposiciones. Las frecuencias observadas y las líneas del catálogo van en campos separados. `prepareAgainst` resume las partidas de un rival e indica el tamaño de la muestra.

## Tutor

`readIntent` reconoce 11 preguntas en español e inglés. Las respuestas salen de las mismas reglas. Un proveedor de IA es opcional: solo recibe la pregunta, la posición, la banda y los hechos verificados, y solo si la petición lleva `allowExternal: true`. Si su texto menciona una jugada que no está en los hechos, se descarta y queda la respuesta local. No hay claves en el código.

El filtro revisa jugadas en notación estándar. No puede comprobar una afirmación en prosa, así que el texto reescrito debe mostrarse como redactado por IA junto a la respuesta local.

## Retos

La misma semilla y el mismo contenido producen el mismo reto. El cliente recibe `ChallengeDefinition`, sin soluciones, conceptos ni fuentes. `ChallengeKey` se queda en el servidor. La puntuación se recalcula con las respuestas y las reglas propias, nunca con la puntuación que envía el cliente. Un tiempo ausente o negativo cuenta como el tiempo límite. `validateChallengeAnswer` no limita los intentos: el servidor debe hacerlo.

La academia se distribuye con la app, de modo que sus posiciones y soluciones se pueden leer. Para competir en serio, pasar `pool` con ejercicios que solo existan en el servidor y medir allí el tiempo.

## Comprobaciones

```powershell
node scripts/pedagogy/verify.mjs academy all --check
```

```powershell
node scripts/pedagogy/verify.mjs openings --check
```

```powershell
node scripts/pedagogy/coverage.mjs --check
```

```powershell
npx vitest run test/pedagogy
```

Sin `--check`, los dos primeros vuelven a calcular con Stockfish 19 a profundidad 16 y con la tabla de finales. Cada ejercicio guarda una huella: si cambia la posición o la solución, la evidencia anterior deja de valer y el test falla.
