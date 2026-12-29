# Partidas terminadas, identificación y cola de análisis

## Uso

En **Mis partidas**, vincula tu nombre público de Chess.com. Si activas **Actualizar mis partidas automáticamente al volver**, Tempofoil consulta el historial al iniciar, volver a la pestaña, recuperar la visibilidad o reconectarse. Puedes desactivar la opción en cualquier momento. La vinculación sirve para leer archivos públicos y no exige contraseña. También puedes elegir Lichess o trabajar sin perfil con tus archivos PGN.

**Acabo de jugar una partida** solicita una revisión puntual aunque la opción automática esté desactivada. El panel muestra el último rival sincronizado, la hora de finalización cuando está disponible, la última consulta y la última sincronización correcta. Los estados distinguen la búsqueda, la espera, las partidas nuevas, los fallos, la desconexión, el límite de consultas y la disponibilidad del análisis. Una consulta ordinaria sin cambios dice **Sin partidas nuevas**.

Si no aparece la partida reciente, elige **Pegar** o **Abrir y analizar PGN**. En iOS puedes compartir o copiar el PGN desde el análisis de una partida terminada, según la [guía de Chess.com](https://support.chess.com/en/articles/8705305-how-do-i-get-a-pgn-of-my-game). La lectura del portapapeles requiere compatibilidad y permiso. Siempre puedes pegar texto directamente.

## Qué se corrigió

En la compilación local anterior a V2.1, con un archivo simulado en Chromium, pausamos un lote de 40 partidas de la cuenta ficticia Nube. Pegamos una partida cuyas negras se llamaban NuBe. La biblioteca conservaba las 41 partidas pero el lote pasó a una sola tarea activa y el color elegido fue blancas. Con el mismo recorrido corregido, el lote conserva las 41 referencias, la pausa y el color negro. El nuevo PGN queda primero al reanudar.

- El [identificador de color](../../src/domain/game.ts) normaliza espacios y mayúsculas. El [selector por partida](../../src/application/pgn-seats.ts) trabaja sobre las partidas legales del mismo lector de PGN para las distintas vías de entrada. Con perfil, las partidas ambiguas o sin coincidencia esperan una elección manual antes de guardar el conjunto. Sin perfil puedes elegir directamente blancas o negras, indicar un nombre o elegir por partida. No se infiere propiedad a partir de un rival. Los adaptadores rechazan entradas con dos coincidencias o titulares contradictorios.
- Los datos remotos enriquecen la partida bajo el identificador local cuando coinciden el enlace canónico o un instante fiable y único con los jugadores, la posición, el resultado y la secuencia completa. Se conservan las anotaciones y las vistas. El campo opcional `localSide` preserva una selección explícita de PGN, incluso cuando se estudia el otro lado del tablero. Cada vista pública mantiene el color de su titular.
- El [planificador](../../src/application/batch.ts) mantiene una sola cola persistente. Toma hasta 100 partidas recientes del perfil y admite hasta 100 referencias de PGN locales. Los identificadores comunes se procesan una vez. Una partida prioritaria pasa delante y el resto de tareas previas conserva su orden antes del historial añadido. Se respetan la pausa, la cancelación, el fallo y los informes protegidos del perfil. Las partidas fuera de la ventana siguen disponibles para análisis manual. Una revisión abierta tiene prioridad dentro de la cola. No se programa de nuevo un informe final por recibir metadatos.

## Límites y fuentes

El [flujo de sincronización](../../src/application/provider-sync.ts) conserva las páginas incrementales, el solapamiento UTC y la persistencia del cursor junto con sus partidas. La carga inicial se limita al intervalo elegido. Las siguientes solicitudes cuentan cambios, con un máximo de 50 páginas por ejecución. Las publicaciones fuera de la ventana histórica pueden exigir ampliarla manualmente.

La [documentación de la API pública](https://www.chess.com/news/view/published-data-api) describe archivos que pueden tardar en actualizarse, validadores HTTP y consultas en serie. El adaptador mantiene las solicitudes en serie, la revalidación condicional, los límites de caché y la espera tras un 429. El [panel de consulta puntual](../../src/ui/useProviderSync.ts) usa una [política acotada](../../src/application/post-game.ts) de una consulta inicial y hasta cuatro consultas adicionales separadas por 15, 30, 60 y 120 segundos. Se respeta una espera superior cuando el proveedor lo pide. No se inician comprobaciones de esa búsqueda después de cinco minutos. Una nueva partida al final del historial, la importación de un PGN, un cambio de perfil o la cancelación detienen la búsqueda. La búsqueda necesita la aplicación visible y conexión. No hay garantía de publicación inmediata. Las comprobaciones automáticas autorizadas al volver son independientes de este periodo puntual.

Se usan Web Locks y BroadcastChannel donde están disponibles. Sin ellos la coordinación entre pestañas es limitada y se mantiene la comprobación de revisiones en IndexedDB. Tempofoil es independiente de Chess.com. Consulta las [condiciones de la API](https://support.chess.com/en/articles/9650547-what-is-the-pubapi-and-how-do-i-use-it), la [guía de Lichess](https://lichess.org/page/api-tips) y las [limitaciones de los proveedores](../providers.md).

## Verificación local

Los archivos públicos, el reloj de publicación y el portapapeles de pruebas se simularon. El guardado en IndexedDB, el análisis de la partida y la reanudación del lote usaron la aplicación real y Stockfish local. No se usaron cuentas privadas ni un iPhone físico.

- Pasaron 58 pruebas en los seis archivos de Vitest de sincronización V2, lector, caché del lector, plataforma, compatibilidad de partidas y archivos públicos.
- Pasaron los 14 recorridos de `provider-lifecycle.spec.ts`, `v02.spec.ts` y `personal-review.spec.ts`. Se sustituyeron seis expectativas de texto que exigían afirmar un retraso ante consultas ordinarias por el estado factual **Sin partidas nuevas**. Se añadió la comprobación de que no se afirma ese retraso y de que siguen disponibles la importación inmediata y la búsqueda puntual.
- Los tres [recorridos V2](../../e2e/sync-v2.spec.ts) pasaron en Chromium y WebKit a 390 × 844. Cubren el lote de 40 más un PGN con anotaciones, la reconciliación posterior sin duplicar los 41 informes, las elecciones manuales por partida, los colores mezclados, el portapapeles, la suspensión y la interrupción de comprobaciones al encontrar la partida.
