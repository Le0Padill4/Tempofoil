# Calidad, precisión y rendimiento personal

Desde la versión 2.2 el [Elo estimado](../elo/README.md) complementa la comparación personal. Este documento conserva los resultados del ensayo anterior y la metodología de los indicadores de revisión.

## Interpretación

En «Rendimiento estimado de esta partida», Tempofoil compara las decisiones de esta partida con las del mismo jugador en la misma plataforma y ritmo. Una pérdida menor indica que las jugadas conservaron mejor las opciones que ofrecía la posición. El rating registrado, si figura en la partida, y el nivel configurado para estudiar son referencias independientes. La tabla pública de partidas no certifica el rating actual de la cuenta. Ningún cálculo cambia el perfil.

[Chess.com describe su Game Rating](https://support.chess.com/en/articles/10773754-how-is-game-rating-calculated-in-game-review) como una comparación con la calidad de juego habitual para el nivel del jugador. No publica ahí una calibración completa reproducible. El primer ensayo, descrito abajo, justificó mantener la comparación personal. La estimación numérica posterior usa otra muestra y un modelo independiente [validado por ritmo](../elo/validacion.md).

## Clasificación y precisión

[La documentación de Chess.com](https://support.chess.com/en/articles/8572705-how-are-moves-classified-what-is-a-blunder-or-brilliant-etc) da umbrales de 2, 5, 10 y 20 puntos perdidos sobre 100. En `tempofoil-wdl/4`, cada frontera pertenece a la categoría de mayor pérdida. La mejor jugada o una candidata equivalente tiene prioridad. La equivalencia en posiciones sin mate requiere menos de dos puntos perdidos y una diferencia máxima de 40 centipeones. El estado de libro se conserva aparte de la pérdida. Una jugada forzada o incierta queda fuera del cálculo.

Las comparaciones usan la misma posición e historia, una profundidad completada común y la perspectiva de quien decide. Con [WDL de Stockfish](https://github.com/official-stockfish/WDL_model) se calcula la fracción de victorias más media fracción de tablas. La distribución modela partidas entre motores. No se atribuye al usuario una probabilidad humana de victoria. Si falta WDL en una línea sin mate se comparan ambas con una logística de centipeones de escala 210. El mate conserva su signo y su distancia. Las pérdidas grandes de centipeones motivan una segunda búsqueda incluso cuando ambas evaluaciones están saturadas.

En [el clasificador](../../src/domain/classification.ts) se comprueba la legalidad de la variante. Brillante requiere una entrega aceptada y compensación en una continuación concordante. Una opción decisiva exige separación con la segunda. Astuta necesita una amenaza doble y defensas de valor muy diferente. Omisión exige una oportunidad concreta de mate o ganancia material. Los distintivos se suspenden cuando cambia la evaluación entre búsquedas, salvo evidencia directa de mate en una.

[CAPS2](https://support.chess.com/en/articles/8708970-how-is-accuracy-in-analysis-determined) pertenece al proveedor. La precisión local `tempofoil-accuracy/2` se inspira en la distinción entre media ponderada y armónica que explica [Lichess](https://lichess.org/page/accuracy). Para cada pérdida L de 0 a 100 usa calidad q = exp(−L/18). Asigna peso 1 + 0,5 × mín(L/20, 1) si hay evaluación emparejada. Promedia la media aritmética ponderada de q y la armónica ponderada de q + 0,25 reducida en 0,25. Esta regularización evita que un fallo elimine el resto de la información. Con 39 decisiones perfectas y una pérdida de 100 da menos de 97, frente a 98 con la media histórica. Se conserva la pérdida máxima. Si faltan todos los pares se mantiene el cálculo aritmético anterior. El resultado guardado en un informe anterior no se modifica al abrirlo.

La confianza es una guía de cobertura. Es baja con menos de ocho decisiones, más exclusiones que decisiones o más de un cuarto de decisiones de evidencia débil. Es alta con al menos 16, profundidad mínima 14, ninguna de evidencia débil y a lo sumo una exclusión por cuatro decisiones. El resto es moderado. Evidencia débil significa profundidad inferior a 12, cambio entre búsquedas o una pérdida de cinco puntos o más con contraste limitado. No equivale a un intervalo estadístico.

## Comparación local

[El estimador descriptivo](../../src/domain/performance.ts) `tempofoil-relative/1` exige al menos diez decisiones del jugador con dos candidatas distintas a profundidad 12 o superior. Descarta valoraciones inestables, jugadas únicas, partidas de muestra o contra bots identificados, informes preliminares y posiciones con menos del 5 % de expectativa incluso con la mejor jugada o más del 95 % con la segunda. Los relojes fiables indican presión de tiempo por separado. El cálculo no usa el desenlace ni la variación de rating.

Se comparan las últimas 5 a 20 partidas anteriores compatibles. Se separan por fase y por una diferencia de al menos diez puntos entre las dos mejores opciones. Cada partida pesa igual dentro de cada grupo. Se promedian esas referencias en la proporción de decisiones de la partida actual. Se exigen tres partidas de referencia por grupo, al menos diez decisiones comparadas y un 70 % de cobertura. La banda descriptiva de juego habitual es el mayor entre un punto y el 15 % de la media de referencia. La comparación no demuestra una mejora sostenida.

## Validación externa y límites

El [experimento reproducible](../../scripts/performance-validation.mjs) usó los primeros 32 MiB comprimidos de cada uno de tres [archivos de Lichess bajo CC0](https://database.lichess.org/#standard_games). Reproduce bloques completos con al menos 12 decisiones útiles según las anotaciones del archivo. Se excluyeron bots identificados, partidas no estándar y registros sin otra partida anterior de ese jugador y ritmo. Los conjuntos de ajuste de agosto, calibración de septiembre y prueba de octubre de 2026 no comparten jugadores. Se seleccionaron 2.911, 2.915 y 2.690 observaciones respectivamente. Se guardaron exclusivamente [agregados y huellas](validation.json).

La variable observable es el rating de Lichess al comenzar la partida. Para estudiar si una corrección aportaba información, la referencia fue el rating de una partida anterior del mismo ritmo. Una regresión lineal regularizada con penalización 0,2 ajustó la diferencia a partir de la pérdida media y las proporciones de pérdidas de al menos 20 puntos y de menos de dos. Se emplearon valoraciones consecutivas de los archivos y la logística publicada por Lichess. Este ensayo externo no reproduce las búsquedas emparejadas de Tempofoil. La calibración usó el cuantil conformal de los residuos absolutos con objetivo del 90 %, semiamplitud de 14,798 puntos. La prueba temporal dio los siguientes resultados.

| Muestra | n | Error absoluto medio | Sesgo | Error de referencia | Cobertura |
| --- | ---: | ---: | ---: | ---: | ---: |
| Total | 2.690 | 12,463 | −1,267 | 12,386 | 88,1 % |
| Bala | 609 | 8,964 | −1,731 | 8,849 | 91,6 % |
| Blitz | 1.292 | 9,992 | −0,873 | 9,924 | 90,6 % |
| Rápidas | 789 | 19,209 | −1,553 | 19,147 | 81,4 % |
| Menos de 1000 | 206 | 15,443 | 2,919 | 15,578 | 74,8 % |
| 1000–1399 | 660 | 18,661 | 2,209 | 18,526 | 82,0 % |
| 1400–1799 | 1.035 | 11,069 | −3,378 | 10,956 | 90,4 % |
| 1800 o más | 789 | 8,329 | −2,498 | 8,293 | 93,7 % |

El error aumentó 0,077 puntos respecto de usar solo el rating anterior. El sesgo es predicción menos valor registrado. La muestra está sesgada hacia personas activas con partidas anotadas, carece de datos por días y no identifica el nivel demostrado en una partida individual. La cobertura varía mucho según el grupo. Este resultado descarta usar el modelo y su intervalo en la interfaz. No se entrenó con contenido de Chess.com. Para repetir el experimento con red se ejecuta `node scripts/performance-validation.mjs`. Las pruebas locales se ejecutan con `npx vitest run test/performance-estimate.test.ts test/classification.test.ts test/analysis.test.ts test/engine.test.ts`.
