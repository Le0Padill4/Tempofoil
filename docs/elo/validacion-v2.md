# Validación de la estimación de Elo de Tempofoil 2.3

**El error absoluto medio bajó de 263,58 a 253,45 puntos** en las mismas 11 595 partidas de prueba de la [versión 2.2](validacion.md). La reducción fue del 3,8 %. En 6 959 partidas adicionales el error pasó de 271,70 a 261,96.

La referencia es el rating Glicko-2 del jugador en Lichess en el momento de la partida. La app lo llama «Elo estimado» para expresar el nivel en esa escala. Las cifras siguientes miden el error frente a ese dato. Una sola partida da información limitada sobre la fuerza habitual de una persona.

## Qué cambió y cómo se comparó

- El [modelo de esta edición](README.md#cómo-se-calcula) incluye el equilibrio previo de las posiciones, el número de decisiones útiles, las respuestas a jaques y la pérdida media dentro de cada tramo de la partida. Cuando el reloj es fiable, también considera cómo se reparte el tiempo entre apertura y medio juego, la presión de tiempo y el control concreto.
- Se reconstruyó la edición anterior con sus diez variables de pérdida y, en los tres ritmos validados entonces, ocho de reloj. Se mantuvieron los mismos grupos, redondeo a 25 puntos, selección de un único bando y límites de interpolación. El rating de cuenta, el resultado y la identidad del rival quedan fuera de los predictores.
- La comparación usa la diferencia de errores absolutos de cada partida. Un número positivo indica que 2.3 se acercó más al rating. El intervalo del 95 % se calcula como la media de las diferencias más o menos 1,96 veces su error estándar. Si incluye cero, ese grupo aporta evidencia insuficiente para asegurar una mejora. El intervalo describe la *mejora media*, nunca la incertidumbre de un jugador concreto.
- Los cálculos principales usan las evaluaciones públicas anotadas en los PGN. [El ensayo local](#stockfish-en-el-dispositivo) mide por separado el efecto de utilizar Stockfish en el dispositivo. Las [referencias](referencias.md) explican el uso de las evaluaciones y el reloj.

## Resultados por ritmo

| Prueba original | Partidas | MAE 2.2 | MAE 2.3 | Mejora | IC del 95 % | A ≤200 (%) | En rango (%) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Bala | 1 911 | 287,31 | 279,39 | 7,93 | 4,79 a 11,06 | 40,87 | 79,54 |
| Blitz | 4 875 | 273,65 | 260,93 | 12,72 | 9,90 a 15,54 | 45,31 | 77,97 |
| Rápida | 4 197 | 250,37 | 241,51 | 8,86 | 5,89 a 11,82 | 48,80 | 78,25 |
| Clásica | 612 | 199,93 | 194,83 | 5,10 | −0,14 a 10,35 | 57,03 | 78,27 |
| **Total** | 11 595 | 263,58 | 253,45 | 10,13 | 8,43 a 11,83 | 46,46 | 78,34 |

«A ≤200» es el porcentaje de estimaciones a 200 puntos o menos del rating registrado. «En rango» mide cuántos ratings de prueba quedaron entre los percentiles 10 y 90 obtenidos en la calibración. Son rangos descriptivos de los jugadores con predicciones parecidas. Estas dos columnas corresponden a 2.3.

El error mediano fue de 218 puntos, el percentil 90 de 519 y el 11,19 % de los casos superó los 500 puntos de error. El sesgo medio, estimación menos rating registrado, fue de −14,58 puntos. Asignar a todos la mediana de su ritmo tuvo un error absoluto medio de 327,81 puntos.

### Bloques adicionales

Dado que los resultados de 2.2 ya eran públicos, se reservó una comprobación adicional en dos bloques distintos de noviembre de 2026. Sus jugadores están separados de los cinco grupos originales. Estos bloques quedan fuera del ajuste, la calibración, la selección y las métricas que se muestran en la interfaz.

| Comprobación adicional | Partidas | MAE 2.2 | MAE 2.3 | Mejora | IC del 95 % | A ≤200 (%) | En rango (%) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Bala | 1 185 | 291,93 | 287,11 | 4,82 | 0,94 a 8,70 | 41,27 | 77,97 |
| Blitz | 3 008 | 279,72 | 267,65 | 12,07 | 8,43 a 15,70 | 43,88 | 76,00 |
| Rápida | 2 672 | 256,17 | 246,59 | 9,58 | 5,93 a 13,23 | 47,27 | 78,07 |
| Clásica | 94 | 201,51 | 199,22 | 2,29 | −11,80 a 16,38 | 56,38 | 72,34 |
| **Total** | 6 959 | 271,70 | 261,96 | 9,75 | 7,53 a 11,96 | 44,91 | 77,08 |

## Efecto del reloj

La regresión sin tiempos se ajustó para los cuatro ritmos. Para habilitar los tiempos se exigió que la reducción emparejada del error tuviera límite inferior positivo en dos grupos separados, selección y réplica. Las comparaciones de esta tabla usan solo partidas con reloj válido en el grupo correspondiente.

| Ritmo | Mejora en selección (IC 95 %) | Mejora en réplica (IC 95 %) | Reloj activo | Prueba con reloj | Mejora en prueba (IC 95 %) |
| --- | ---: | ---: | ---: | ---: | ---: |
| Bala | 38,71 (31,41 a 46,01) | 38,40 (30,39 a 46,41) | Sí | 1 807 | 35,62 (27,45 a 43,79) |
| Blitz | 22,05 (18,51 a 25,59) | 20,44 (16,75 a 24,12) | Sí | 4 854 | 20,77 (16,88 a 24,65) |
| Rápida | 12,73 (10,28 a 15,18) | 13,32 (10,88 a 15,75) | Sí | 4 187 | 12,68 (10,10 a 15,26) |
| Clásica | 10,31 (4,63 a 15,99) | 3,24 (−1,78 a 8,26) | No | 608 | 4,95 (−0,30 a 10,20) |

Si faltan tiempos válidos se usan solo las jugadas. Aplicando esa opción a todo el grupo de prueba, el MAE fue de 272,28 puntos. Para cada estimación la app muestra el error y el porcentaje a 200 puntos o menos del método empleado, redondeados a enteros.

| Ritmo | Solo jugadas · n | MAE 2.2 | MAE 2.3 | A ≤200 (%) | Con reloj · n | MAE 2.3 | A ≤200 (%) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Bala | 1 911 | 319,60 | 313,07 | 37,73 | 1 807 | 276,58 | 41,45 |
| Blitz | 4 875 | 291,44 | 281,60 | 41,44 | 4 854 | 260,81 | 45,34 |
| Rápida | 4 197 | 260,45 | 254,16 | 46,70 | 4 187 | 241,41 | 48,79 |
| Clásica | 612 | 199,93 | 194,83 | 57,03 | — | — | — |

## Límites de la estimación

Las partidas con análisis público son una muestra seleccionada. El motor, el ritmo y la mezcla de jugadores varían de una plataforma a otra. El modelo interpola dentro de límites observados y comprime las predicciones hacia la media. Por eso tiende a asignar cifras altas a principiantes y bajas a jugadores muy fuertes. Los grupos pequeños, en especial los de los extremos, admiten pocas conclusiones.

| Ritmo | Límites con el método preferente | Rating <1000 · n | Sesgo | Rating ≥2200 · n | Sesgo | MAE blancas | MAE negras |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Bala | 1100–2225 | 143 | 419,55 | 171 | −531,88 | 278,22 | 280,50 |
| Blitz | 1025–2175 | 558 | 372,30 | 259 | −480,13 | 253,64 | 268,33 |
| Rápida | 975–2000 | 581 | 289,77 | 78 | −572,01 | 237,64 | 245,44 |
| Clásica | 1275–1925 | 23 | 423,48 | 10 | −444,60 | 192,66 | 197,18 |

## Stockfish en el dispositivo

El [ensayo local](../../scripts/game-rating/engine-check.mjs) usa las primeras 60 partidas aptas del primer bloque general de noviembre y, como prueba breve, 12 de junio. Los bloques se utilizaron en selección y calibración respectivamente. Estos ensayos miden qué cambia en el dispositivo. La prueba estadística independiente se presenta arriba.

Se conservó un bando por partida y se ejecutó Stockfish 19.0.2 Lite con un objetivo de profundidad 14 y dos variantes. Un informe manual puede quedar preliminar si no alcanza la profundidad prevista en todas las jugadas. Se completó la pasada estándar cuando fue necesario y se volvieron a buscar las decisiones críticas con objetivos entre 18 y 22. La fila «Acceso directo» utiliza exactamente la misma búsqueda inicial que la fila «Manual», tratada como la pasada estándar que solicita **Analizar y estimar Elo**. Se exige profundidad y fiabilidad en las decisiones individuales para calcular la cifra. El motor se ejecutó en paralelo con otros procesos, lo que limita la profundidad alcanzada dentro de cada presupuesto de tiempo.

| Informe | Con Elo | Preliminar | Pérdida sin confirmar | Otras sin evidencia |
| --- | ---: | ---: | ---: | ---: |
| Noviembre · manual | 0 | 60 | 0 | 0 |
| Noviembre · acceso directo | 34 | 0 | 23 | 3 |
| Noviembre · tras la revisión | 44 | 0 | 14 | 2 |
| Junio · manual | 0 | 12 | 0 | 0 |
| Junio · acceso directo | 7 | 0 | 3 | 2 |
| Junio · tras la revisión | 10 | 0 | 0 | 2 |

| Muestra | Medias jugadas | D12 o más | Críticas | Verificadas | Inciertas | Comparables | Cambió la primera opción | Cruzó 5 puntos |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Noviembre | 3667 | 3605 | 1786 | 422 | 52 | 1076 | 213 | 5 |
| Junio | 776 | 750 | 340 | 60 | 16 | 184 | 39 | 3 |

Para comparar dos búsquedas se exigió que la segunda hubiera alcanzado mayor profundidad en la misma posición. Se excluyeron las decisiones forzadas o inciertas en cualquiera de las dos. A veces cambia la primera opción entre jugadas de valor parecido. La última columna cuenta los casos en que se cruzó el umbral de 5 puntos de pérdida esperada. En todos los informes de las dos muestras quedaron posiciones por confirmar a la profundidad objetivo. La aplicación distingue una verificación parcial de una decisión concreta con suficiente evidencia para estimar.

| Muestra | Con Elo tras revisar | MAE con archivo | MAE con Stockfish local | Cambio absoluto medio | Cambio medio con signo |
| --- | ---: | ---: | ---: | ---: | ---: |
| Noviembre | 44 | 229,02 | 232,11 | 38,64 | −7,95 |
| Junio | 10 | 263,50 | 234,50 | 90,00 | −90,00 |

Cada fila compara las mismas partidas usando el modelo nuevo con dos fuentes de evaluación. El cambio se calcula restando la estimación con el archivo de la estimación local. Se excluyeron las partidas sin cifra local de ambas medias.

Como contraste adicional, se aplicaron el [estimador de 2.2](https://github.com/Le0Padill4/Tempofoil/blob/186c06f4a37ef0c746ef1df0d62bcd88b879ec46/src/domain/game-rating.ts) y el de 2.3 a los mismos informes locales ya revisados. En noviembre, 2.2 calculó 47 estimaciones y 2.3 calculó 44. En las 42 partidas con estimación de ambos métodos el MAE pasó de 217,21 a 231,26 puntos. El intervalo del 95 % de la mejora media va de −40,65 a 12,56 puntos e incluye el cero. En junio hubo 9 y 10 estimaciones respectivamente. En las 9 compartidas el error pasó de 184,00 a 220,11. Las muestras pequeñas, la selección por disponibilidad de evidencia y los límites de tiempo por posición impiden generalizar estos resultados a otros dispositivos. La mejora medida en los archivos públicos no garantiza una reducción del error en una sesión local.

## Muestra y reproducción

Se leyeron 3 867 219 registros en 43 bloques de 32 MiB de la [base pública de Lichess](https://database.lichess.org/#standard), con licencia CC0. Tras aplicar los [filtros de legalidad y calidad](../../scripts/game-rating/sample.mjs) y excluir toda repetición de cualquiera de los dos participantes, quedaron 90 193 partidas y 180 386 jugadores distintos.

| Grupo | Periodo | Partidas |
| --- | --- | ---: |
| Ajuste | Septiembre de 2025 y febrero de 2026 | 31 395 |
| Calibración de rangos | Junio de 2026 | 14 675 |
| Selección | Noviembre de 2026 | 12 852 |
| Réplica | Noviembre de 2026 | 12 717 |
| Prueba original | Noviembre de 2026 | 11 595 |
| Comprobación adicional | Noviembre de 2026 | 6 959 |

Las fechas, los desplazamientos en bytes y las sumas SHA-256 de los primeros 41 bloques constan en el [informe original](validacion.md). A continuación se identifican los dos bloques nuevos.

| Mes | Inicio (bytes) | Partidas retenidas | SHA-256 |
| --- | ---: | ---: | ---: |
| 2026-11 | 8600000000 | 3 447 | `4f895a3d3b9a07bf5fc089fd5105df2de3b181a3a897d029865e36d04c47bd80` |
| 2026-11 | 16000000000 | 3 512 | `b4acb1014a26f811cf133f9128d881cb9d5d50692d3bafedfa574e329d99ccb3` |

Con Node 24, desde la raíz del repositorio, ejecuta `npm ci` y `npm run rating:validate`. El [validador](../../scripts/game-rating/validate.mjs) vuelve a calcular y comparar los [coeficientes](../../src/domain/strength-coefficients.json) y genera las métricas agregadas en `output/elo/validation.json`. Para reutilizar las descargas, define `RATING_CACHE` como un directorio con los archivos `AAAA-MM-OFFSET.zst`. La verificación local de 60 partidas se ejecuta con `node scripts/game-rating/engine-check.mjs`. La opción `--short` usa 12 partidas del primer bloque de junio como comprobación más breve. Los tiempos del motor dependen del equipo.
