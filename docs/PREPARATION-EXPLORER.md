# Preparar un rival y explorar posiciones

## Uso local

En `#prepare`, elige un rival de tus partidas o introduce un nombre público de Chess.com o Lichess. Tempofoil lee hasta 100 partidas estándar terminadas del archivo público. La consulta está separada de tu biblioteca y se descarta al abandonar la vista. Elegir un rival guardado funciona sin la consulta. No hay seguimiento de partidas activas.

Los informes separan al rival por color. Cada decisión se cuenta una vez por posición y partida en las primeras 20 medias jugadas. Las fracciones usan como denominador todas las partidas de ese color en la muestra. Los intervalos de 90 días y anteriores excluyen fechas ausentes, contradictorias o futuras. Se usa la fecha de inicio cuando está disponible y, en su defecto, la fecha registrada de la partida. La simulación extrae respuestas observadas con su frecuencia por posición y termina cuando faltan observaciones, finaliza la partida o se alcanza el límite de estudio. Puedes comparar tus líneas preparadas y practicar una alternativa de catálogo.

En `#explore`, introduce un nombre, un código ECO o una posición FEN, o juega sobre el tablero. La posición conserva turno, derechos de enroque y captura al paso legal. Las rutas distinguen partidas propias, órdenes de catálogo y ejemplos calculados. Estos últimos intercambian pares de turnos y solo se incluyen tras comprobar cada jugada y la coincidencia de posición. No representan popularidad.

Las estadísticas propias agrupan la primera visita en las primeras 26 jugadas completas, con una entrada por partida canónica. Se muestran victorias de blancas, tablas, victorias de negras y tamaño de la muestra. Se puede filtrar por Elo propio, ritmo y meses. Una partida que acaba en la posición cuenta en el total y no en una continuación. Los errores se enlazan a la posición anterior a la decisión cuando hay análisis suficiente. Las jugadas históricas de riesgo abren la corrección del curso.

## Consulta externa opcional

Solo «Consultar Lichess» solicita al servidor los totales agregados de la posición y los filtros actuales. La [especificación de Lichess](https://github.com/lichess-org/api/blob/master/doc/specs/tags/openingexplorer/lichess.yaml) requiere OAuth2 sin permisos adicionales para su explorador de partidas puntuadas. El servidor usa una sesión Lichess autorizada o, si el operador lo configura expresamente, `LICHESS_EXPLORER_TOKEN`. La credencial siempre permanece en el servidor. La aplicación sigue permitiendo el estudio local sin autorización, sin red o ante un fallo del proveedor.

`GET /api/explorer` valida el origen en el servidor, el método, los filtros, la posición, la legalidad de las respuestas y sus conteos. Solicita cero partidas recientes y destacadas. Solo devuelve totales y hasta 16 continuaciones solicitadas. Mantiene como máximo 64 agregados durante cinco minutos cuando emplea la credencial del operador. Las consultas de sesión quedan fuera de esa caché. El proceso limita la solicitud a una simultánea y 30 por minuto, y espera al menos un minuto tras HTTP 429, según las [pautas de la API](https://lichess.org/page/api-tips).

La [base descargable de Lichess](https://database.lichess.org/) se publica bajo CC0. El [software del explorador](https://github.com/lichess-org/lila-openingexplorer) se distribuye con AGPL. Tempofoil consulta el servicio oficial y presenta los conteos atribuidos a Lichess. No incorpora ese software ni redistribuye sus partidas. El catálogo de aperturas permanece independiente de las frecuencias públicas, los resultados personales y las evaluaciones de Stockfish.

## Verificación reproducible

```sh
npx vitest run test/observed-openings.test.ts test/explorer-server.test.mjs
npm run build
npx playwright test e2e/observed-openings.spec.ts
```

Las pruebas usan archivos y respuestas HTTP sintéticos. Cubren la transposición Caro-Kann, distintos órdenes de jugadas, filtros, deduplicación, separación por color, validación y límites del servidor, consentimiento, simulación y exploración sin red. Se verificó el funcionamiento en Chromium con eventos táctiles y anchuras de 320, 390 y 1440 px. La autorización de una cuenta externa y los resultados en un dispositivo iOS físico requieren evidencia distinta.
