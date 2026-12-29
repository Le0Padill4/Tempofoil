# Fuentes del currículo personal

## De dónde procede una continuación

Una jugada de catálogo tiene nombre en una secuencia concreta. Una jugada observada tiene un grupo, una muestra y una referencia identificables. Una jugada propuesta por el motor tiene una evaluación limitada por su búsqueda. Las tres propiedades pueden coincidir. Una frecuencia no mide la precisión. El historial del alumno se estudia por separado.

| Datos | Uso y procedencia | Condiciones |
|---|---|---|
| [Lichess Chess Openings](https://github.com/lichess-org/chess-openings/tree/48a8c0e733facfdc9a3723fe882e51ec28014074) | Se conservan las cinco tablas A–E de la revisión `48a8c0e733facfdc9a3723fe882e51ec28014074`, sus secuencias, nombres, órdenes y transposiciones. [Reproducción](eco.md) | [CC0](../catalog/48a8c0e733facfdc9a3723fe882e51ec28014074/COPYING.txt) |
| [Lichess Broadcasts](https://database.lichess.org/#broadcasts) | [Archivo de noviembre de 2026](https://database.lichess.org/broadcast/lichess_db_broadcast_2026-11.pgn.zst). Filtrado, normalización, extracción de órdenes y cálculo de estadísticas por Tempofoil. Se retiraron comentarios, nombres y datos de cuenta. Solo se conservan referencias públicas a las retransmisiones y fragmentos UCI | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). El [índice adaptado de retransmisiones](../catalog/human/master.json), sus fragmentos y los datos de retransmisión derivados que se presentan en el currículo se distribuyen con esta misma licencia. Conservar el crédito a Lichess, los enlaces, la identificación de cambios y esta licencia en futuras adaptaciones. Lichess no patrocina el proyecto. |
| [Lichess rated standard](https://database.lichess.org/#standard_games) | Primeros 65.518.783 bytes del [archivo de noviembre de 2026](https://database.lichess.org/standard/lichess_db_standard_rated_2026-11.pgn.zst), catorce bloques completos. [Índice práctico](../catalog/human/practical.json). Las referencias indican mes y ordinal de la partida en el archivo. | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). Esta muestra es independiente del recuento de frecuencias previo de la aplicación. |

Los índices son datos de preparación. No se requiere acceso a cuentas, tokens ni descargas de archivos mensuales durante el estudio.

### Método y límites

Se filtran partidas estándar con resultado final coincidente entre encabezado y anotación, posición inicial normal, valoraciones disponibles y una referencia pública válida. En retransmisiones se exige que ambos jugadores tengan título GM, IM, FM, WGM, WIM o WFM. En la muestra práctica ambos deben tener entre 1.100 y 1.299 puntos de Lichess, inclusive. Se excluyen las partidas prácticas que no terminan normalmente o por tiempo. Se registra el resultado declarado, que no permite inferir por sí solo la existencia de mate ni la calidad de la apertura.

Se verifica con chess.js el tramo usado, hasta 50 medias jugadas. Se conserva una decisión en cada posición de catálogo y hasta en las tres posiciones posteriores. Al volver a entrar en el grafo, incluso por transposición, se reinicia esa ventana. Solo cuenta la primera visita de cada partida a una misma posición. Las coincidencias exigen tablero, turno, posibilidad de enroque y captura al paso legal. La referencia representativa es la primera aparición válida en el orden del archivo, con su orden de jugadas conservado. La desduplicación coteja el identificador de la partida y, en retransmisiones, también la ronda. Una misma partida publicada con identificadores distintos podría reaparecer.

| Medida | Titulados | Práctica |
|---|---:|---:|
| Registros completos leídos | 36.537 | 201.608 |
| Seleccionados por metadatos | 7.517 | 16.163 |
| Excluidos por anotación vacía, divergente o no reproducible | 37 | 1 |
| Partidas utilizadas | 7.480 | 16.162 |
| Posiciones distintas con decisión | 15.118 | 25.683 |
| Pares posición y movimiento | 21.326 | 41.048 |
| Decisiones observadas | 97.057 | 140.652 |
| Ejemplos de orden único por referencia | 5.324 | 13.472 |
| Finales del catálogo con una respuesta observada, de 3.865 | 1.591 | 1.201 |

Hay 38.168 posiciones distintas entre ambos grupos. Hay 680 secuencias de catálogo con una respuesta en los dos grupos y 1.753 sin respuesta observada en ninguno. En esos casos la ausencia se conserva, sin atribuir otra continuación a un maestro. Los datos de Elo corresponden a la media redondeada de quien mueve para ese par de posición y jugada. La frecuencia local se calcula sobre las partidas que sí registran una respuesta en esa posición. Los resultados siempre son desde blancas. La selección temporal, los controles de tiempo mezclados, la cobertura parcial de las retransmisiones y los grupos de fuerza restringen las conclusiones. Los puntos de Lichess no se convierten a Elo de Chess.com.

Por ejemplo, en la posición tras 1.e4 se vio 1…c5 en 1.589 de 3.574 respuestas de titulados y 1…e5 en 5.023 de 10.135 respuestas prácticas. En la posición de la Italiana tras 6.cxd4, 6…Ab4+ aparece en 1 de 1 y 11 de 16 respectivamente. Ese único ejemplo de titulados ilustra una posibilidad. La muestra es insuficiente para llamarla dominante o mejor.

### Reproducción

Con Node 24 y las dependencias instaladas, desde la raíz del repositorio, se puede elegir cada operación por separado.

```sh
node scripts/human-sample.mjs --check
node scripts/human-sample.mjs --verify
node scripts/human-sample.mjs --fetch
```

- `--check` verifica versiones, referencias, huellas de ambos índices y genera la unión de preparación en `output/personal/human.json`, sin conexión.
- `--verify` además reproduce cada ejemplo desde el inicio, coteja todas las parejas de posición y jugada con su ejemplo y comprueba los totales y las valoraciones. No verifica la parte de la partida posterior a las 50 medias jugadas.
- `--fetch` regenera los índices desde los dos archivos públicos en serie. Comprueba las longitudes y las huellas SHA-256 fijadas en el [manifiesto](../catalog/human/provenance.json). Rechaza una respuesta completa en vez del intervalo del gran archivo estándar. Con las entradas comprimidas ya disponibles en `output/personal/human-{master,practical}.zst`, `--rebuild` realiza el cálculo sin red. Esos archivos, que contienen datos crudos, no se versionan. Los PGN personales no son entradas válidas para este procedimiento.

## Explorador y partidas de maestros

El [explorador de Lichess](https://github.com/lichess-org/lila-openingexplorer) publica el código bajo AGPL-3.0. La disponibilidad de ese código no concede una licencia de redistribución de todos los registros del servicio. La [especificación consultada](https://github.com/lichess-org/api/tree/96cb4b27d944fe006f2f9043a127c6af7901c4c9/doc/specs/tags/openingexplorer) declara OAuth2 sin ámbitos adicionales para las consultas de `explorer.lichess.org`, incluidas `/masters`, `/masters/pgn/{gameId}`, `/broadcasts`, `/lichess` y `/player`. Permite indicar la posición o el orden de jugadas. [Lichess](https://lichess.org/page/api-tips) pide enviar una consulta a la vez y esperar al menos un minuto tras recibir HTTP 429. No se presupone una cuota fija.

No se extrajo la colección Masters ni se solicitaron credenciales. La muestra de titulados procede de las retransmisiones descargables con licencia expresa y su propia selección. Es distinta de Masters. La [consulta opcional de posición](PREPARATION-EXPLORER.md) es independiente de la generación. Los [datos públicos de evaluaciones](https://database.lichess.org/#evals) combinan redes y presupuestos heterogéneos. Para comparar jugadas desde la misma raíz se usa el motor del proyecto.

## Motor y análisis

Se usa [Stockfish](https://github.com/official-stockfish/Stockfish) mediante [Stockfish.js 19.0.2](https://github.com/nmrugg/stockfish.js/releases/tag/v19.0.2), edición Lite para WebAssembly de un hilo, GPLv3. La instalación verifica los [artefactos del motor y la red](engine.md). Se conserva el acceso a las fuentes correspondientes y la licencia en el paquete del motor.

El [protocolo oficial](https://official-stockfish.github.io/docs/stockfish-wiki/UCI-Protocol-and-Stockfish-Commands.html) permite fijar el historial con `position`, delimitar la búsqueda con profundidad, nodos o tiempo y limitar las jugadas de raíz con `searchmoves`. La profundidad solicitada puede diferir de la lograda. `MultiPV` permite comparar candidatas, con menor presupuesto efectivo por línea. La variante principal describe una secuencia calculada y no fuerza las respuestas del rival. Se distinguen centipeones y mate con signo. Las [estimaciones WDL](https://official-stockfish.github.io/docs/stockfish-wiki/Useful-data.html) corresponden a un modelo de juego del motor y no a las probabilidades personales del alumno. La verificación legal de una secuencia no certifica el valor pedagógico ni la verdad de todas las interpretaciones estratégicas.

Los [relojes de la API de partidas](https://github.com/lichess-org/api/blob/96cb4b27d944fe006f2f9043a127c6af7901c4c9/doc/specs/tags/games/api-games-user-username.yaml) se expresan en centésimas de segundo en JSON. Son distintos de los comentarios de reloj del PGN y de la fecha de la partida.

## Otras fuentes estudiadas

- [The Week in Chess](https://theweekinchess.com/twic) ofrece archivos semanales. No se estableció autorización para redistribuir la colección dentro de Tempofoil.
- [Caïssabase](https://caissabase.co.uk/) no ofreció una declaración de licencia verificable durante esta consulta. No se incorporaron sus archivos.
- Project Gutenberg identifica [Chess Fundamentals de Capablanca](https://www.gutenberg.org/ebooks/33870) y [Chess Strategy de Lasker](https://www.gutenberg.org/ebooks/5614) como dominio público en EE. UU. No se reproducen textos, traducciones, diagramas ni comentarios de estos libros o de cursos comerciales.
