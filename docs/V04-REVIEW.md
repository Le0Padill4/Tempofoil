# Revisión de partidas

## Una decisión y tres vistas

La referencia inmutable es el FEN previo a la jugada elegida. «Antes» conserva el turno y permite calcular sin una flecha del motor. «Tu jugada» reconstruye el movimiento real y muestra su insignia en destino. «Solución» parte otra vez de la raíz y exige una opción legal verificada. La lista de la partida y el historial del motor siguen almacenados en SAN internacional. La preferencia de notación solo altera la presentación.

El gráfico emplea el índice de posición. El punto cero es la posición inicial. El punto siguiente a una jugada lleva su nota. Las marcas señalan pérdidas de al menos cinco puntos esperados y las líneas verticales, cambios de fase estimados. El control de perspectiva invierte el gráfico y la lectura, sin invertir los datos almacenados. El trazo discontinuo permite comparar una solución con la decisión real. Se puede navegar por teclado o por contacto y abrir variantes sobre el tablero.

El historial personal se calcula bajo demanda. «Orden exacto» compara el prefijo realmente jugado. «Posición equivalente» descarta los relojes, conserva turno, derechos de enroque y captura al paso legal. Cada partida cuenta una vez y se vuelve a su primera coincidencia. Una salida y posterior transposición pueden coexistir.

## Evidencia de Stockfish

La versión tempofoil-wdl/3 conserva los informes anteriores. Un análisis guardado bajo otra versión se identifica como anterior y puede volver a calcularse. El motor local usa el mismo FEN e historial reversible para los candidatos. Si la jugada real no aparece entre ellos, se evalúa por separado y se compara a la mayor profundidad común completada. El gráfico general puede mostrar el resultado de otra búsqueda desde la posición siguiente. Para la decisión seleccionada se emplean las puntuaciones comparables de esa raíz.

La pérdida es la diferencia positiva de puntos esperados del jugador. Con WDL se calcula mediante victorias más media tabla, dividido por la suma de los tres resultados. Los mates se tratan por separado. A falta de WDL se usa una curva logística de centipeones con escala 210. Sin evidencia suficiente no se asigna una distinción. La precisión es la media de 100 × exp(−pérdida en puntos / 18), excluyendo jugadas forzadas e inciertas.

| Distinción | Condición principal |
| --- | --- |
| Mejor jugada | Primera opción o equivalente. Sin mate, diferencia máxima de 40 cp y pérdida inferior a 0,02 |
| Excelente, buena, imprecisión, error, error grave | Límites inferiores de 0, 0,02, 0,05, 0,10 y 0,20 |
| De libro | Arista del catálogo con pérdida inferior a 0,05. La pertenencia al catálogo también se guarda aparte |
| Brillante | Sacrificio aceptado, déficit material concreto tras la continuación, compensación y segunda línea legal |
| Gran jugada | Mejor opción con distancia de al menos 0,15 respecto a una segunda opción distinta, legal y no equivalente |
| Astuta | Ataque doble nuevo y diferencia de al menos 0,15 entre dos defensas legales verificadas |
| Omisión | Oportunidad decisiva perdida, con mate o ganancia material concreta en la variante |

Las cuatro distinciones especiales exigen una segunda comprobación, profundidad mínima 8 y líneas legales. Un resultado provisional no genera otra etiqueta primaria. El motor puede omitir alternativas fuera de su búsqueda. Una táctica detectada describe una línea concreta. Los motivos de ataque, clavada, enfilada, sobrecarga, mate y estructura solo se presentan cuando el tablero o una continuación legal los sustentan.

## Práctica y pruebas

«Practicar posición» siempre empieza antes de la decisión, incluso desde «Solución». Se ocultan la evaluación, la jugada real, el diagnóstico y las soluciones hasta la resolución o la petición explícita de la respuesta. La primera pista es general. La corrección distingue la jugada original, la elegida al reintentar y la recomendada.

- `npx vitest run test/engine.test.ts test/classification.test.ts test/analysis.test.ts test/review-stage.test.ts test/platform.test.ts` ejecuta pruebas del motor local y casos sintéticos de clasificación y motivos.
- `npx playwright test e2e/v04.spec.ts` importa una partida sintética completa, analiza con el motor real, comprueba la dama en h5, d1 y f7 y verifica el reintento.
- Las pruebas usan navegadores de escritorio y emulación de pantalla y tacto. No certifican un iPhone físico.
