# RC2 · Identidad de la práctica y sincronización

## Defectos 1 y 3

RC1 usaba la posición como clave de repertorio. Practicar 1.e4 y 1.d4 desde la posición inicial dejaba una sola tarjeta. Además, al acertar tras un fallo, el mismo intento adquiría una fecha de resolución y el servidor lo interpretaba como otro intento incompatible.

La clave persistente `fsrs:2:` identifica la posición normalizada con el turno, derechos de enroque y captura al paso legal, el tipo, el objetivo, el modo aplicado, el contexto de la línea y el conjunto ordenado de respuestas SAN. Las ramas personales y ECO conservan su línea y su media jugada. Una táctica idéntica en dos partidas comparte el intervalo si acepta el mismo conjunto de respuestas. La búsqueda de aperturas por tablero y la deduplicación de preguntas dentro de una sesión siguen siendo operaciones independientes. Si se borra la partida original y otra partida activa conserva la misma táctica verificada, el calendario sobrevive. Se elimina la referencia antigua sin atribuir el intento a la otra partida. Una posición ECO practicada en dos modos cuenta una vez al medir el avance de la línea.

## Migración y recuperación

El perfil conserva su versión 2. Al leer un respaldo, IndexedDB o una copia remota, se valida el contenido y se asigna cada tarjeta antigua una sola vez al ejercicio almacenado. Cada intento que conserva los detalles de su decisión recupera su propia clave. Sin esos detalles se conservan la clave original y los XP. Una clave histórica ECO todavía permite reconocer una jugada concreta. No se crea un intervalo para un objetivo que nunca tuvo tarjeta propia. Las claves incompatibles o duplicadas interrumpen la migración antes de guardar.

El servidor sustituye una clave antigua junto con su tarjeta nueva en el mismo parche y bajo el control de revisión existente. Si se interrumpe una sincronización, se puede repetir desde el último perfil del servidor. Para volver a RC1, conservar una exportación nueva, restaurar cliente y servidor juntos y usar un respaldo anterior a la migración. RC1 no entiende las identidades nuevas.

## Reintentos

La identidad del intento se comprueba por objetivo, posición en su historial y contenido original completo. Solo se puede completar un fallo sin cambiar su primera calificación, asistencia, duración, XP o tarjeta. Si ambos equipos lo resuelven se conserva la primera fecha de éxito conocida. Un historial más largo que conserva el anterior aporta su calendario FSRS. Dos intentos incompatibles de la misma secuencia siguen generando `reviewConflict`.

## Verificación local

Las siete reproducciones iniciales fallaron en RC1. La suite ampliada contiene once pruebas en `test/rc2-memory.test.mjs`. Se ejecutaron 96 pruebas en 20 archivos, incluidas las pruebas de cuenta local, migración, respaldo y sincronización. Pasaron TypeScript y Biome. Los registros de trabajo están en `output/v13/rc2-memory-*.log`.

El comando `node scripts/decision-metrics.mjs --check` verificó 3.865 secuencias, 15.026 tarjetas de ejercicios aplicados y 6.834 preguntas distintas por sesión a Elo 1200. `node scripts/verify-black.mjs` verificó 17.901 decisiones con negras. Estos resultados corresponden a pruebas locales con perfiles de prueba y al catálogo, sin conexión a cuentas reales.

En una ejecución sintética de Node v24.14.0 con 1.000 tarjetas ECO, el perfil JSON pasó de 1.294.240 a 1.407.417 bytes y el primer parche ocupó 1.631.780 bytes. Un parche sin cambios ocupó 91 bytes. La lectura con migración tardó 118 ms, la combinación 365 ms y el cálculo del parche 9 ms. Los perfiles cercanos al límite del servidor de 8 MiB pueden superarlo al migrar. El perfil local y el respaldo siguen disponibles. Esta medición puntual no representa el rendimiento de un iPhone.
