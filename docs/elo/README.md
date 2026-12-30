# Tempofoil 2.2 · ¿Con qué Elo jugué?

En [Mis partidas](https://tempofoil.vercel.app/#games) cada partida indica tu estimación o el motivo por el que falta. Abre **Analizar → Resumen** para comparar las decisiones de ambos bandos. **Cómo se estima el Elo** indica el error medio a ese ritmo y con qué frecuencia la estimación quedó a 200 puntos o menos del rating registrado. También muestra el intervalo que abarcaba al 80 % central de jugadores con un patrón parecido en la muestra de calibración.

| Hoy | Resumen |
| --- | --- |
| ![Última partida de ejemplo](hoy.png) | ![Estimaciones de ambos bandos](resumen.png) |

Capturas de un ejemplo sintético en WebKit con tamaño móvil. [Ver el análisis en escritorio](escritorio.png). Las cifras pertenecen al ejemplo. Tu rating de cuenta, el rating registrado al jugar y el nivel elegido para estudiar permanecen separados del cálculo.

## Cómo leerlo

- La pregunta es qué rating tenían otros jugadores que tomaron decisiones parecidas a ese ritmo. La referencia es la **escala de Lichess** incluso si importas desde Chess.com. El proveedor usa su propia población y metodología. [Investigación y fuentes](referencias.md).
- Compara tus sesiones dentro del mismo ritmo. Con cinco o más partidas anteriores comparables, verás la diferencia respecto a tu media de hasta veinte partidas. Se exige mismo jugador, proveedor, ritmo, generación de análisis y método (con o sin reloj). Se excluyen fechas posteriores, empates de fecha e identidades ambiguas.
- Un cambio de 25 puntos puede venir de una sola búsqueda del motor. Mira varias partidas y revisa qué decisiones perdiste. La estimación tiende a agrupar a los jugadores cerca del centro. Consulta el [error por nivel, ritmo y color](validacion.md).
- Si un PGN omite el ritmo, puedes indicarlo en el resumen. Para cambiarlo o quitarlo, abre **Cómo se estima el Elo**. La elección queda asociada a esa partida y no modifica el archivo. Si una importación posterior trae el ritmo del proveedor, la app le da prioridad.
- Si hay un análisis manual rápido, pulsa **Calcular Elo con análisis estándar**. Durante el análisis automático el valor puede cambiar al confirmar posiciones críticas. **Verificación parcial** indica que faltó profundidad en algunas posiciones. Puede haber Elo si las decisiones de ese bando ya tienen suficiente respaldo. Una partida demasiado corta, una decisión importante sin resolver o un ritmo sin identificar pueden impedir el cálculo. Se omiten ejemplos internos, bots identificados, posiciones iniciales especiales, ultrarrápidas y partidas diarias.

## Cómo se calcula

El modelo local `tempofoil-game/1` usa [evaluaciones consecutivas](../../src/domain/game-rating.ts) del motor desde la perspectiva de quien decide. A cada evaluación en centipeones se le aplica la logística de [Lichess](https://lichess.org/page/accuracy) con coeficiente 0,00368208. Se conserva la parte positiva de la caída. Es una medida para comparar jugadas. No representa una probabilidad personalizada de ganar.

1. A partir de la tercera jugada se exigen diez decisiones por jugador. La falta de evidencia de un bando no bloquea el cálculo del otro. Se omiten las respuestas únicas, posiciones con valor inicial inferior al 8 % y ventajas que permanecen por encima del 92 %. Dejar escapar una posición ganada sí cuenta. El signo del mate final se deriva del bando que lo dio.
2. El navegador exige informe posterior a la fase preliminar y profundidad alcanzada de al menos 12 antes y después, excepto en un final reglamentario. Las posiciones y variantes deben coincidir con el informe. Las decisiones dudosas se descartan. Si superan una por cada cinco retenidas, o una pérdida importante queda sin confirmar, se suspende la cifra de ese bando. Si cambia la magnitud de una pérdida grande, solo se cuenta cuando las búsquedas la confirman y la evaluación de la siguiente posición también muestra la caída.
3. Las [diez variables](../../src/domain/rating-quality.ts) describen el promedio del logaritmo de 1 + 35 veces la pérdida, la frecuencia de caídas de al menos 2, 10 y 20 puntos porcentuales, la pérdida recortada en 5 puntos, las contribuciones de las jugadas 1–10 y 11–20, las respuestas a jaque y las posiciones equilibradas (35–65 %), además de la mayor caída. Las contribuciones usan el logaritmo y se dividen por el total de decisiones. El resultado, las precisiones, ambos ratings y la variación de puntos quedan fuera de la predicción.
4. Se usa el tiempo inicial más 40 incrementos en segundos. Los límites son 30 para bala, 180 para blitz, 480 para rápida y 1500 para clásica. Se recurre a la categoría del proveedor si falta el control numérico. Los ritmos de ambos sitios pueden tener nombres diferentes.
5. En bala, blitz y rápidas, si la partida incluye tiempos fiables, el segundo modelo incorpora ocho variables de reloj. Para la jugada de cada bando se toma su propio reloj anterior, se suma el incremento y se resta su nuevo tiempo. Se redondean las lecturas a segundos, como en los archivos de referencia. Se compara el tiempo normalizado antes y después de la jugada 10 y en capturas frente al resto. También se usan las proporciones de jugadas de hasta un segundo en ambos tramos, la proporción sin segundos consumidos y el promedio del tiempo normalizado al cuadrado. Para limitar valores extremos se usa `ln(1 + 40 × mín(consumo, tiempo inicial / 4) / (tiempo inicial + 40 × incremento))`. La opción sin reloj se conserva cuando faltan lecturas necesarias, no cuadran con el incremento o el método con reloj carece de validación para ese ritmo. En clásicas se usan solo las jugadas porque la mejora del reloj no se repitió en la réplica.
6. Cada ritmo tiene una regresión con penalización cuadrática de 0,05 en variables estandarizadas. Los coeficientes de pérdida son no positivos. El tiempo tiene coeficientes libres porque gastar más o menos segundos depende de la posición. El ajuste interpola medianas ordenadas, agrupando tramos contiguos cuando dejan de crecer. Se redondea a 25 puntos y se evita extrapolar fuera de los valores observados. La muestra posterior de calibración establece percentiles 10 y 90 por grupo de estimación. Los rangos son descriptivos.

## Reproducir

Usa Node 24 desde la raíz con las dependencias instaladas.

```sh
npm ci
npx vitest run test/game-rating.test.ts test/game-rating-calibration.test.mjs
npm run build
npx playwright test e2e/game-rating.spec.ts
npm run rating:validate
node scripts/game-rating/engine-check.mjs
```

La validación independiente vuelve a leer 41 bloques de 32 MiB de las exportaciones estándar bajo CC0. Requiere red o `RATING_CACHE` con archivos `AAAA-MM-OFFSET.zst` de los [rangos exactos](../../scripts/game-rating/sample.mjs). Compara los coeficientes con los incluidos y guarda estadísticas agregadas en `output/elo/validation.json`. Solo `npm run rating:validate -- --write` sustituye los coeficientes. La comprobación adicional con Stockfish procesa 60 partidas del primer bloque de noviembre, completa el análisis estándar cuando hace falta y verifica posiciones críticas. Puede tardar bastante según el equipo.

El navegador carga únicamente los [coeficientes agregados](../../src/domain/strength-coefficients.json). Calcula al abrir los informes, sin otra base de datos, solicitudes externas ni cambios en el progreso. Los archivos de las partidas de referencia y sus nombres quedan fuera de la distribución.
