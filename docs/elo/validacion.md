# Validación del Elo estimado por partida en Tempofoil 2.2

Informe histórico del modelo original. [Ver la evaluación de la versión 2.3](validacion-v2.md).

**El error absoluto medio fue de 263,58 puntos en 11 595 partidas de prueba.** Usar solo las jugadas dio 280,04 puntos. Asignar a todos la mediana del ritmo dio 327,81 puntos. Frente a esa mediana, el error se redujo en 64,22 puntos de media. El intervalo de confianza aproximado del 95 % para esa reducción va de 60,18 a 68,27 puntos. El sesgo medio fue de -4,20 puntos y el 79,18 % quedó dentro del rango descriptivo.

La referencia es el rating registrado en [Lichess](https://database.lichess.org/#standard) al disputar la partida. La fuerza que demostró una persona ese día no se puede observar directamente. El ensayo mide si el patrón de decisiones aporta información sobre su nivel habitual por encima de conocer únicamente el ritmo. No demuestra superioridad frente a conocer el rating del jugador ni predice el indicador de Chess.com.

## Muestra y separación de jugadores

Se procesaron 3 693 738 registros de 41 bloques. Se retuvieron 83 234 partidas de 166 468 jugadores únicos. Se eligió un bando por el identificador de partida antes del ajuste. Se excluyeron repeticiones de cualquiera de las dos cuentas, incluso entre meses.

1. Ajuste con 31 395 partidas de septiembre de 2025 y febrero de 2026. El ajuste de los coeficientes de reloj se limitó a estos meses.
2. Calibración de rangos descriptivos con 14 675 partidas de junio de 2026.
3. Selección del método con 12 852 partidas de noviembre de 2026. Esta primera muestra permitió contrastar el modelo sin tiempos y decidir si usar el reloj por ritmo. El reloj solo se eligió si el intervalo del 95 % para la reducción del error quedaba por encima de cero.
4. Réplica en ocho bloques distintos con 12 717 partidas de noviembre. En clásicas la mejora aparente de 6,10 puntos no se reprodujo y el error aumentó 0,73. Descartamos usar el reloj en clásicas. Fijamos como requisito que los intervalos emparejados fueran positivos en ambas muestras. Los coeficientes se mantuvieron.
5. Prueba final con 11 595 partidas de nueve bloques posteriores del mismo archivo. Fijamos el cálculo y la selección de ritmos antes de obtener esos bloques. Se excluyeron también los participantes de los cuatro grupos anteriores. La última evaluación mide el método elegido en partidas que quedaron fuera de las decisiones de diseño.

Los archivos de referencia contienen partidas públicas estándar con evaluación por jugada. Se exigió una partida terminada, posición inicial normal, secuencia legal y al menos diez decisiones del lado elegido. Se tomaron bloques adicionales solo para clásicas. La muestra corresponde a partidas con análisis público y datos completos en intervalos concretos de los archivos. Las pruebas no miden la precisión en otros servidores, con cuentas nuevas o frente a bots. No se entrenó con datos de Chess.com.

| Ritmo | Ajuste | Rangos | Selección | Réplica | Prueba | Mediana de ajuste | Límites del modelo preferente |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Bala | 6 173 | 2 637 | 2 372 | 2 084 | 1 911 | 1 646 | 1125–2150 |
| Blitz | 14 077 | 6 289 | 5 336 | 5 122 | 4 875 | 1 587 | 1075–2100 |
| Rápida | 9 685 | 5 154 | 4 627 | 4 788 | 4 197 | 1 509 | 1000–1950 |
| Clásica | 1 460 | 595 | 517 | 723 | 612 | 1 631 | 1325–1900 |

## ¿Ayuda el reloj?

Se compararon los dos métodos sobre exactamente las mismas partidas con reloj aprovechable. La mejora es la diferencia emparejada de errores absolutos (solo jugadas menos jugadas y reloj). La columna de uso depende de la selección y la réplica. El último intervalo corresponde a la prueba final. En archivos incompletos se aplica el método de solo jugadas.

| Ritmo | Mejora en selección | Mejora en réplica | Uso | Prueba con reloj | Error sin reloj | Error con reloj | Mejora en prueba | Intervalo del 95 % |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Bala | 39,38 | 38,91 | Sí | 1 807 | 318,28 | 284,13 | 34,15 | 25,67 a 42,63 |
| Blitz | 17,40 | 15,45 | Sí | 4 854 | 291,23 | 273,36 | 17,87 | 13,96 a 21,79 |
| Rápida | 10,83 | 12,94 | Sí | 4 187 | 260,38 | 250,27 | 10,11 | 7,32 a 12,89 |
| Clásica | 6,10 | -0,73 | No | 608 | 200,14 | 199,01 | 1,12 | -4,48 a 6,73 |

## Error por ritmo con el método publicado

MAE es la media de las distancias absolutas al rating. Sesgo es estimación menos rating. Base es el MAE de la mediana de ajuste para ese ritmo. El intervalo estima la mejora media de MAE sobre la base con la aproximación normal de diferencias emparejadas. La cobertura indica el porcentaje de ratings que cae entre los percentiles 10 y 90 de su grupo. Los intervalos cuantifican la incertidumbre de las medias, sin corregir por múltiples comparaciones o agrupamientos por torneo. No dan una garantía individual.

| Ritmo | MAE | Sesgo | Base | Mejora | Intervalo del 95 % | Cobertura (%) |
| --- | --- | --- | --- | --- | --- | --- |
| Bala | 287,31 | -1,94 | 347,56 | 60,25 | 50,15 a 70,35 | 79,59 |
| Blitz | 273,65 | 8,37 | 344,22 | 70,57 | 64,26 a 76,89 | 78,69 |
| Rápida | 250,37 | -20,67 | 310,74 | 60,37 | 53,53 a 67,22 | 79,46 |
| Clásica | 199,93 | 1,58 | 252,39 | 52,46 | 40,02 a 64,89 | 79,90 |

## ¿Cuánto puede alejarse una estimación?

Se toma el valor absoluto de la diferencia, tanto si se sobreestima como si se subestima el nivel. La tabla indica con qué frecuencia la estimación se acercó a 200 puntos o menos y con qué frecuencia se alejó más de 500 puntos. El percentil 90 describe la distancia que abarca aproximadamente nueve de cada diez partidas. Los cuantiles de la muestra usan el elemento en la posición entera inferior de `p × (n − 1)`, partiendo de cero. Todos estos valores describen el grupo de prueba.

| Ritmo | Hasta 200 puntos (%) | Más de 500 (%) | Mediana del error absoluto | Percentil 90 |
| --- | --- | --- | --- | --- |
| Bala | 41,44 | 16,17 | 250 | 581 |
| Blitz | 43,02 | 13,93 | 238 | 556 |
| Rápida | 46,89 | 10,60 | 216 | 510 |
| Clásica | 58,01 | 4,58 | 176 | 403 |
| Conjunto | 44,95 | 12,60 | 226 | 537 |

## Desglose por color y nivel

Una estimación basada en una sola partida tiende hacia la media del grupo. Puede sobrevalorar a principiantes e infravalorar a expertos. En algunos tramos centrales la mediana de toda la población tiene un error menor. Una celda con pocas observaciones no admite conclusiones sobre un jugador.

### Bala

| Grupo | Partidas | MAE | Sesgo | Base | Cobertura (%) |
| --- | --- | --- | --- | --- | --- |
| Blancas | 935 | 285,81 | 6,50 | 353,01 | 80,11 |
| Negras | 976 | 288,75 | -10,03 | 342,34 | 79,10 |
| 400–999 | 143 | 448,57 | 448,57 | 780,24 | 41,26 |
| 1000–1399 | 494 | 289,16 | 269,43 | 428,54 | 81,17 |
| 1400–1799 | 661 | 190,32 | -5,86 | 105,04 | 98,49 |
| 1800–2199 | 442 | 280,46 | -237,07 | 319,86 | 83,48 |
| 2200–2599 | 148 | 506,99 | -506,99 | 705,25 | 27,70 |
| 2600 o más | 23 | 750,70 | -750,70 | 1118,83 | 0 |

### Blitz

| Grupo | Partidas | MAE | Sesgo | Base | Cobertura (%) |
| --- | --- | --- | --- | --- | --- |
| Blancas | 2 458 | 268,03 | 21,01 | 343,15 | 79,09 |
| Negras | 2 417 | 279,36 | -4,49 | 345,31 | 78,28 |
| 400–999 | 558 | 415,40 | 415,40 | 738,02 | 48,75 |
| 1000–1399 | 1 427 | 244,33 | 203,57 | 373,14 | 89,14 |
| 1400–1799 | 1 669 | 189,28 | -37,12 | 98,69 | 94,19 |
| 1800–2199 | 962 | 308,48 | -289,64 | 379,56 | 67,36 |
| 2200–2599 | 240 | 530,78 | -530,78 | 762,22 | 30 |
| 2600 o más | 19 | 711,42 | -711,42 | 1 106 | 0 |

### Rápida

| Grupo | Partidas | MAE | Sesgo | Base | Cobertura (%) |
| --- | --- | --- | --- | --- | --- |
| Blancas | 2 113 | 248,11 | -11,59 | 306,82 | 79,89 |
| Negras | 2 084 | 252,66 | -29,88 | 314,72 | 79,03 |
| 400–999 | 581 | 332,54 | 332,54 | 667,49 | 57,31 |
| 1000–1399 | 1 396 | 197,87 | 122,16 | 296,35 | 91,48 |
| 1400–1799 | 1 508 | 206,87 | -121,64 | 107,12 | 91,25 |
| 1800–2199 | 634 | 351,69 | -348,06 | 438,86 | 55,05 |
| 2200–2599 | 73 | 569 | -569 | 780,55 | 0 |
| 2600 o más | 5 | 976 | -976 | 1 182 | 0 |

### Clásica

| Grupo | Partidas | MAE | Sesgo | Base | Cobertura (%) |
| --- | --- | --- | --- | --- | --- |
| Blancas | 318 | 198,83 | -5,08 | 257,63 | 81,76 |
| Negras | 294 | 201,12 | 8,79 | 246,71 | 77,89 |
| 400–999 | 23 | 477,83 | 477,83 | 736 | 34,78 |
| 1000–1399 | 164 | 218,67 | 214,20 | 390,93 | 87,20 |
| 1400–1799 | 294 | 136,07 | -34,03 | 98,77 | 91,16 |
| 1800–2199 | 121 | 254,37 | -251,43 | 309,07 | 57,85 |
| 2200–2599 | 10 | 472,10 | -472,10 | 698,60 | 0 |
| 2600 o más | 0 | — | — | — | — |

## Errores de referencia que muestra la app

En cada partida se muestra el error medio de su método y ritmo, además de la proporción a 200 puntos o menos. En pantalla se redondean los dos valores a enteros. La columna de solo jugadas se calcula sobre todas las partidas del ritmo. En la comparación emparejada de arriba se incluyeron únicamente los casos en que el reloj también era válido.

| Ritmo | Solo jugadas · n | MAE | Sesgo | Hasta 200 (%) | Con reloj · n | MAE | Sesgo | Hasta 200 (%) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Bala | 1 911 | 319,60 | -15,35 | 36,84 | 1 807 | 284,13 | 2,31 | 42,28 |
| Blitz | 4 875 | 291,44 | -2,04 | 40,41 | 4 854 | 273,36 | 7,74 | 43,06 |
| Rápida | 4 197 | 260,45 | -22,28 | 45,25 | 4 187 | 250,27 | -20,33 | 46,88 |
| Clásica | 612 | 199,93 | 1,58 | 58,01 | — | — | — | — |

## Comprobación con el motor del dispositivo

El [ensayo técnico con Stockfish](../../scripts/game-rating/engine-check.mjs) usó las primeras 60 partidas aptas del primer bloque general de noviembre. Pertenecen a un archivo empleado en la selección del método. Esta comprobación sirve para medir el cambio al ejecutar el motor de Tempofoil en el dispositivo. La evaluación estadística independiente figura en las tablas anteriores.

Se ejecutó Stockfish 19.0.2 Lite con objetivo D14 y dos variantes. En 24 partidas la primera pasada se quedó en estado preliminar. Se amplió el análisis y se buscaron las decisiones críticas con objetivos entre D18 y D22. Las cifras siguientes corresponden al bando elegido antes de analizar cada partida.

| Momento | Con estimación | Pendientes | Sin confirmar una pérdida | Otras sin evidencia |
| --- | --- | --- | --- | --- |
| Primer análisis | 34 | 24 | 2 | 0 |
| Tras ampliar y revisar | 57 | 0 | 3 | 0 |

En los 60 informes quedaron posiciones sin verificar a la profundidad objetivo. De 3 667 medias jugadas, 3 665 alcanzaron como mínimo D12. Se completó la verificación de 655 de las 1 664 posiciones críticas. Para calcular el Elo importa la evidencia de cada decisión de ese bando. La estimación exige al menos diez decisiones fiables con profundidad de 12 o más y se suspende si una pérdida importante sigue sin aclararse. El aviso de análisis incompleto se mantiene aunque exista una estimación.

En las 57 partidas que permitieron estimar tras la revisión, al sustituir las evaluaciones del archivo por el análisis local, la estimación cambió 45,18 puntos en valor absoluto de media. La diferencia media con signo, local menos archivo, fue de 22,37 puntos. El error absoluto medio frente al rating registrado fue de 255,26 con las evaluaciones del archivo y 256,23 con el motor local. Las partidas sin estimación quedan fuera de ambas medias. El tamaño de este ensayo y los límites de tiempo del motor impiden generalizar estas cifras a otros dispositivos.

## Importaciones reales y pruebas de interfaz

Se importaron dos muestras de 12 partidas públicas de Chess.com y una de 12 de Lichess. La primera muestra de Chess.com no tuvo partidas que cumplieran todos los criterios del ensayo. Se analizó una partida terminada de cada plataforma. En ambas se ocultó la cifra durante el análisis preliminar. Tras profundizar, la partida de Chess.com permitió usar 23 decisiones de blancas y 21 de negras. La de Lichess permitió usar 26 y 24. Las dos conservaron el aviso de posiciones pendientes de verificación profunda y las dos admitieron el método con reloj para ambos bandos. Se probaron las rutas de importación y cálculo sin entrenar con estas partidas.

Las [pruebas de navegación](../../e2e/game-rating.spec.ts) usan casos sintéticos en Chromium y WebKit. Verifican ambos colores, el historial, la ampliación de un informe rápido, la pausa, la recarga y los PGN sin ritmo. Las comprobaciones de ancho cubrieron 320 × 568, 390 × 844, 430 × 932, 844 × 390, 768 × 1024 y 1440 × 900. Se usó español con el tema oscuro e inglés con el tema claro al 125 % de tamaño de letra. WebKit simuló el tamaño de pantalla y el tacto de un móvil. Queda pendiente la prueba en un iPhone físico.

## Pruebas locales de la versión 2.2

- `PUBLIC_SMOKE=1 npm run check` completó 643 pruebas en 113 archivos, además de la comprobación de tipos, el empaquetado y la verificación de recursos sin conexión.
- `npm run qa` con la compilación anterior de la PWA completó 189 recorridos, las comprobaciones adicionales de WebKit y los ensayos de rendimiento. El caso de 500 partidas sintéticas recuperó las 500 tras reabrir la base de datos en 112 ms, sin duplicar puntos al reintentar.
- Los cinco recorridos específicos de Elo se repitieron en Chromium y WebKit (diez ejecuciones). Se verificaron anchos y capturaron 192 vistas combinando los seis tamaños, los dos navegadores, ambos colores, las cuatro vistas y las dos configuraciones visuales. Las capturas de la [guía](README.md) son ejemplos de la revisión visual.
- `npm run rating:validate` repitió la lectura y verificación legal de los 41 bloques locales a partir de los datos comprimidos. Tanto los coeficientes como el archivo de resultados coincidieron byte por byte.

### Tiempo de cálculo sobre informes ya guardados

El cálculo de Elo reutiliza las evaluaciones de Stockfish. En una medición local con Node 24, calcular 20 estimaciones sobre informes guardados llevó 1,21 ms de mediana y 1,60 ms en el percentil 95. Para 100 estimaciones se midieron 5,67 y 6,52 ms respectivamente. Se usaron los 60 informes del ensayo técnico con las dos perspectivas y comentarios de reloj reconstruidos a partir de la referencia. Se hicieron 120 mediciones por tamaño tras 15 de calentamiento. Estas cifras excluyen la búsqueda de Stockfish, la lectura del disco y el dibujo de la interfaz. No representan el tiempo de ejecución de un iPhone.

## Reproducción y trazabilidad

[Comandos y protocolo](README.md). El lector conserva el signo del mate final incluso cuando la anotación indica `#0`. La lista permite comprobar que la fuente archivada es la misma. Cada bloque tiene 33 554 432 bytes a partir de la posición indicada. Se publican únicamente datos agregados.

| Mes | Fase | Inicio en bytes | Retenidas | SHA-256 del bloque |
| --- | --- | --- | --- | --- |
| 2025-09 | Ajuste | 0 | 4 911 | `0dcdb5be8308a9fcf3196b362f691b254fd3446d1153a2b505d4cf07bd18d55f` |
| 2025-09 | Ajuste | 4200000000 | 151 | `229d015d612e9f71d698a0fae3c0881c7833daaa6c35c8b62f30e545c11d462a` |
| 2025-09 | Ajuste | 9100000000 | 5 589 | `76e31818ab6e1a5bea312ce18a463bb478f6ced2a3184901cfe78268f75080e8` |
| 2025-09 | Ajuste | 13500000000 | 107 | `f26898879c802009dcc6c8dd0ff8d7d18856154382094937e3ba67587d716e67` |
| 2025-09 | Ajuste | 17700000000 | 4 996 | `2811b9332a155b77edb8558586cce26e2324caa888faba8e942241bd437a7014` |
| 2025-09 | Ajuste | 22100000000 | 116 | `695f89c57fad8198ee61956e0e1faaccb96b53a34451b937b0e442e32983b877` |
| 2026-02 | Ajuste | 0 | 5 003 | `6b5b20e28a209a6598ee979825ec23b17abfb646e739bdcf48752279477064a5` |
| 2026-02 | Ajuste | 4200000000 | 118 | `ca5a6cbe929923e8405786af7e6e2ac7a44d023ac5d299c986b2b7d90e1c6714` |
| 2026-02 | Ajuste | 9100000000 | 5 138 | `7f6480e5650893293bbf7d0cbe9e7c688bdb23f44dcb2723266a99def70a5991` |
| 2026-02 | Ajuste | 13500000000 | 137 | `b35e965735f758faf2ed1a58b218f6bd81fa13ff69a221dbe803ab84061d7cee` |
| 2026-02 | Ajuste | 17700000000 | 5 032 | `d993f9ac417a52576a1a0ed829a9b1d41eb279296666e322abc984530874ef27` |
| 2026-02 | Ajuste | 22100000000 | 97 | `f4f39e50b301a7278246d94141be9a156135895632799cf1093a517fde3b189c` |
| 2026-06 | Rangos | 0 | 4 613 | `a77fbdc68fc440cede894345efb7779b42d7ef5427fecd5cc72bb6d4d82a58a4` |
| 2026-06 | Rangos | 4200000000 | 125 | `3e1177e226efc6d55a8373ac07fb03403a4592b0a2eb646acfb95be9e6465ffd` |
| 2026-06 | Rangos | 9100000000 | 5 064 | `a81b5fd847f8ddf603c5f61ece089ad6b3e961a3bf5b935f1a7e2105fcc9cd08` |
| 2026-06 | Rangos | 13500000000 | 68 | `8e7a2114a45c026afef5f164a816a17ddd1707837ed984676f6a0aa7e94b46bd` |
| 2026-06 | Rangos | 17700000000 | 4 707 | `c7595f74c002be658143f297e0f90f31d2e2d3c2993329aceac5eaa0cc9ecfa0` |
| 2026-06 | Rangos | 22100000000 | 98 | `e8b6a83310dc0d29bac7f776943df8ebd5dfd893ac3ae4962156577dde74f9be` |
| 2026-11 | Selección | 0 | 4 062 | `7c2626372b75d036eb8aebcdff122285c2c4299b37ebe0b64060264741152c1c` |
| 2026-11 | Selección | 4200000000 | 74 | `6490f2c10c713b84fa41d951acc876ca6936943e4e991febe402e7801e56e6ab` |
| 2026-11 | Selección | 9100000000 | 3 486 | `2d1c503e067b1caefecfe0c40bd85a95e81e43fb8636cbffde8f9dd93ee444c1` |
| 2026-11 | Selección | 13500000000 | 94 | `2d1c60322696f21056c805faa466c475f5f9357f98929e1dc83f8e85ff58f239` |
| 2026-11 | Selección | 17700000000 | 5 042 | `139469954b860df94c46c831f1033997238f0f39212468a3361435bccb76b230` |
| 2026-11 | Selección | 22100000000 | 94 | `ac59c18116d8581f39860f530c15b77f8b206fd8ad1836206593a9bd95d0cf20` |
| 2026-11 | Réplica | 2300000000 | 4 554 | `1bfab2fc1a7dbad457c083447dcf2cf0750307f413b981ae576e2e9d153f42d1` |
| 2026-11 | Réplica | 6200000000 | 3 451 | `d0adc4553f643b1e73b19e15150fa1cf3f837bbc6f4c0c9ad8d58d9cd8c95617` |
| 2026-11 | Réplica | 14700000000 | 4 252 | `f1ce5cdf7adc079e0f3e2fff5ddbb96e94ae6d5411a07d0c80823a969b890121` |
| 2026-11 | Réplica | 5900000000 | 130 | `44a8115ba06961b1e29aada1c936b696289efa7dd6dc853e6a9c953d80ff3eac` |
| 2026-11 | Réplica | 11300000000 | 60 | `163418eb51a0c6805e32380aa886ab862d2c865cf801b656a3cf23e98fb86611` |
| 2026-11 | Réplica | 19000000000 | 89 | `816ef5fa7b4431c43d321a852ffd0dd97d3a79f0efb5253d19935967dca244c1` |
| 2026-11 | Réplica | 3500000000 | 101 | `ee7ec5d414b0009fdffab2c649caa96363e358a3bdc1858264bda70d4d9e3180` |
| 2026-11 | Réplica | 20400000000 | 80 | `ab24dd3d60516ccb3044806c2f97b15c76c058cbc44032b02ff7e1e65dcf50ff` |
| 2026-11 | Prueba | 23500000000 | 3 581 | `16358da86a5cceba6eb904859da0e6d8746772c4c29444fbff53e254280087c4` |
| 2026-11 | Prueba | 26400000000 | 4 442 | `5aeb75c03c3733f153e7a906bb22db84ed4fe09a25a09533442a0fbcbb43db0e` |
| 2026-11 | Prueba | 29700000000 | 3 161 | `90cfe6f8020d613150251ae79eb2a3bcac8615ed3eb10b1d83d76f8230870352` |
| 2026-11 | Prueba | 23900000000 | 82 | `1fd2196a376692864930035281e2496303f533ae5a10e57c728149aa077d44db` |
| 2026-11 | Prueba | 24800000000 | 61 | `a605b28a066244a1da6e99171366cc73760f8187ba640a5813d188014d4ca117` |
| 2026-11 | Prueba | 25900000000 | 47 | `34c00eb123d166ed3a1fb8ffa18240b65d9bc922da3e2a0fb0174eee07082477` |
| 2026-11 | Prueba | 27500000000 | 113 | `f7a5072b338e2c8c4d0a08232e437d9f04414cd6b5234f1b1e2d0a152a917679` |
| 2026-11 | Prueba | 28700000000 | 48 | `c707692d0b02611e2596de522f07b896a08102674ef85c2f981e66fa1eb777dc` |
| 2026-11 | Prueba | 30100000000 | 60 | `a1831fe33d76306db65226664edc3a5713bca457c730afc7556ba705b67804fd` |
