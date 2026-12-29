# Validación de la entrega 2.1

Se trabajó desde una copia limpia de [4592f1a](https://github.com/Le0Padill4/Tempofoil/commit/4592f1a6669692ca6322f718f41a7a5e6a7b8691). Se compararon todas las ramas disponibles, los cambios sin publicar, las solicitudes de integración y la revisión pública. La prueba del código anterior se hizo en un directorio separado. Las importaciones controladas usan cuentas ficticias. Los ensayos del motor y del almacenamiento en navegador usan los componentes reales.

## Criterios de aceptación

| Caso | Comprobación | Evidencia reproducible |
| --- | --- | --- |
| A · Última partida | Volver, detectar una publicación simulada, conservar una copia, analizar y resolver la decisión | [Recorrido completo](../../e2e/game-learning-flow.spec.ts) |
| B · Publicación tardía | PGN primero, posterior enriquecimiento, notas e identidad, turno correcto y cola de 40 más 1 | [PGN y cola](../../e2e/sync-v2.spec.ts) y [proveedor](../../e2e/provider-lifecycle.spec.ts) |
| C · Mate omitido | Ataca Cf6, protege Ac4. La dama en f7 da jaque adyacente y no hay defensa. Se conservan las tablas del PGN | [Reintento](../../e2e/game-retry.spec.ts) y [diagrama](../../e2e/coach-v2.spec.ts) |
| D · Cuatro mates | Dg7, Dg8, Dh6 y Dh5 reciben crédito con una tarjeta | [Tablero](../../e2e/coach-v2.spec.ts) y [reglas](../../test/exercise-v2.test.ts) |
| E · Desviación en la 17 | Curso completo, ambos colores, PGN diferente, indicador de progreso, regreso a la misma decisión y recarga | [Curso y partida](../../e2e/opening-v2.spec.ts) |
| F · Asistencia | Intento inmediato asistido y nuevo intento autónomo con reloj adelantado once minutos. Se distingue una transposición de otra respuesta | [Recuperación](../../e2e/game-learning-flow.spec.ts), [dos variantes](../../e2e/branches.spec.ts) y [pruebas independientes](../../test/independent-v2.test.ts) |
| G · Interrupción | En una partida de 35 jugadas se cierra la pestaña tras guardar al menos la mitad del pase estándar y se continúa desde IndexedDB | [Recuperación real](../../e2e/analysis-v2.spec.ts) y [fusión](../../test/analysis-v2.test.ts) |
| H · Actualización | Perfil sintético de la compilación anterior, actualización por botón, nueva escritura y recarga sin conexión | [Procedimiento](migration.md) y [prueba de actualización](../../e2e/pwa-update.spec.ts) |

## Aperturas y explicaciones

El validador verificó las 3 865 secuencias de Lichess de la revisión `48a8c0e733facfdc9a3723fe882e51ec28014074`. Son 149 familias, 3 177 nombres, 500 códigos ECO y 37 700 medias jugadas de origen. Los tres ejemplos educativos adicionales se mantienen separados. La agrupación ofrece 147 cursos por color.

- Los paquetes extendidos cubren 96 808 posiciones distintas y 163 993 medias jugadas. Hay explicación en ambos idiomas para cada una. De ellas, 15 015 tienen aporte editorial y 148 978 se generan mediante reglas. El control programático de cobertura, legalidad y referencias no equivale a comprobar manualmente cada explicación.
- Las 155 líneas principales diferentes llegan a la jugada 20. Hay 908 líneas de 25 jugadas o más. Se preservan tres finales naturales y 263 correcciones. Los paquetes registran 164 042 decisiones practicables, 82 020 de blancas y 82 022 de negras.
- La comprobación interactiva recorre también rutas alternativas y de corrección. Por eso sus 164 123 pasos guiados y 164 172 instancias de recuerdo describen recorridos, no ejercicios adicionales que deban sumarse al catálogo.

## Reproducción y límites

El [README](../../README.md#desarrollo-y-pruebas) contiene los comandos. La prueba voluntaria `PUBLIC_SMOKE=1 npm run check` consulta los archivos públicos reales de Chess.com y Lichess con un máximo de tres partidas terminadas de cada uno. Exige al menos una válida por proveedor. No simula una cuenta privada ni mide el retraso de una partida recién terminada. Los ensayos de notificaciones de visibilidad, códigos HTTP, retrasos, cambios de cuenta y fallos del trabajador son controlados.

Durante el desarrollo se detectaron resultados sensibles a la carga cuando el segundo análisis llegaba a la misma profundidad. Se añadió una segunda perspectiva de búsqueda a distinta profundidad y un presupuesto de verificación adicional para el mate inmediato. La etiqueta de profundidad siempre procede de iteraciones terminadas. Se separaron las pruebas de repetición inmediata y tardía de la Italiana. Cada una conserva una comprobación exacta de los aciertos con y sin ayuda.

Véanse el [informe independiente](independent.md), las [capturas antes y después](visual.md), el [análisis de tiempos](performance.md) y los [límites](known-limitations.md).

## Resultados de código

- `npm ci` y la instalación aislada con dependencias de desarrollo finalizaron correctamente. La auditoría de npm informó de cero vulnerabilidades conocidas en esa ejecución.
- `PUBLIC_SMOKE=1 npm run check` completó 626 pruebas en 111 archivos, formato, análisis estático, comprobación estricta de tipos, compilación e integridad de la PWA. Se verificaron hashes y avisos del motor. La compilación normal local se identificó como `tempofoil-d93b3f6a3744b0`.
- Pasaron `catalog:check`, `coach:check`, `study:check`, `study:interactive` y `study:performance`. También se ejecutaron la revisión independiente del catálogo, la muestra de lecciones, la comprobación de fichas y `verify:v1`.
- Se repitió la instalación con `npm ci --include=dev` y la compilación con las variables de `vercel.json`. El resultado local `tempofoil-6597e197ec7bfc` pasó la verificación de entrega. En WebKit táctil de 390 × 844, un usuario de prueba de nivel 1200 importó un PGN, obtuvo el informe, eligió la jugada desde la gráfica, usó una pista, encontró el mate, navegó entre variantes y volvió a las tablas de la partida original.

El control de pistas ejecutó 347 296 comprobaciones sobre las 3 868 rutas del conjunto, incluidas rutas corregidas y ambas notaciones, sin detectar la respuesta en los campos inspeccionados. El recorrido adicional de lecciones interactivas terminó con 60 casos y sin errores registrados. Las pruebas visuales de aprendizaje y teclado también finalizaron correctamente.

Una ejecución intermedia encontró una carrera al cancelar el análisis y recargar de inmediato. La prueba nueva en `test/analysis-v2.test.ts` reproduce una escritura interrumpida. Tras corregir la invalidación, el recorrido de pausa, reanudación y cancelación pasó cuatro veces seguidas. La [revisión independiente](independent.md) también verificó que cancelar una segunda partida en una pestaña distinta mantiene la primera cancelación y permite otro cálculo válido.

## Resultado final en navegador

El comando `E2E_WORKERS=2 PWA_PREVIOUS_DIST=output/v2/base/dist npm run qa` completó 184 de 184 recorridos en siete minutos en Playwright. Después pasaron las pruebas de integridad, el recorrido de WebKit con y sin conexión y las mediciones de rendimiento. La copia anterior procede de la revisión de partida. No se usó un dispositivo físico. En la comprobación de 500 PGN sintéticos con 30 000 medias jugadas se restauraron las 500 partidas y un reintento conservó 10 puntos en total.

Se comprobaron también los enlaces locales de la documentación y la presencia de los avisos de terceros y del motor. El escaneo de secretos del contenido a publicar terminó sin detecciones. Las capturas no incluyen perfiles particulares.
