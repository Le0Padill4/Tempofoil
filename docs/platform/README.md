# Tempofoil · Guía de verificación

Los resultados siguientes corresponden a pruebas locales del 27 de diciembre de 2026. Las cifras de motor y rendimiento dependen del dispositivo, la profundidad y el archivo importado. El [registro de cambios](checklist.md) y la [comparación de productos](research.md) documentan el punto de partida y las decisiones de interfaz.

## Antes y después

Capturas de Chromium en español con partidas sintéticas. Cada pareja usa el mismo tamaño. Las pantallas de entrada y resumen se incorporaron en esta versión.

| Vista | Antes, 390 × 844 | Después, 390 × 844 | Antes, 1440 × 900 | Después, 1440 × 900 |
| --- | --- | --- | --- | --- |
| Entrenamiento | [Hoy](before/390-today.png) | [Hoy](after/390-today.png) | [Hoy](before/1440-today.png) | [Hoy](after/1440-today.png) |
| Biblioteca | [Aperturas](before/390-openings.png) | [Aperturas](after/390-openings.png) | [Aperturas](before/1440-openings.png) | [Aperturas](after/1440-openings.png) |
| Perfil | [Perfil](before/390-welcome.png) | [Perfil](after/390-welcome.png) | [Perfil](before/1440-welcome.png) | [Perfil](after/1440-welcome.png) |
| Revisión | [Partida](before/390-analysis.png) | [Partida](after/390-analysis.png) | [Partida](before/1440-analysis.png) | [Partida](after/1440-analysis.png) |
| Entrada | — | [Elo](after/390-rating.png) · [Conexión](after/390-connect.png) | — | [Elo](after/1440-rating.png) · [Conexión](after/1440-connect.png) |
| Resumen | — | [Resultados](after/390-summary.png) | — | [Resultados](after/1440-summary.png) |
| Tema claro | — | [Revisión](after/light-390-analysis.png) | — | [Revisión](after/light-1440-analysis.png) |
| Negras abajo | — | [Tablero](after/390-analysis-black.png) | — | [Tablero](after/1440-analysis-black.png) |

| Antes | Después |
| --- | --- |
| ![Biblioteca anterior](before/390-openings.png) | ![Biblioteca con búsqueda por nombre, jugadas y ECO](after/390-openings.png) |
| ![Revisión anterior](before/390-analysis.png) | ![Revisión con evaluación y clasificación](after/390-analysis.png) |

## Qué se verificó

- El [catálogo fijado](../eco.md) contiene 149 familias literales, 3.177 nombres completos, 3.865 órdenes de jugadas y 500 códigos ECO. Se reprodujeron legalmente las 37.700 medias jugadas. El grafo tiene 7.983 posiciones y 8.192 aristas. Se conservan 8.801 prefijos no vacíos.
- El [informe por fila](../catalog-coverage.json) verifica los dos idiomas, los tres modos y los 7.710 pares de secuencia y color que permiten jugar. A 1200 Elo hay 37.700 ejercicios guiados, 37.700 de memoria y 15.026 decisiones aplicadas, para un total de 90.426 tarjetas por modo. Una misma posición puede aparecer varias veces. Los cuestionarios de reconocimiento, las partidas propias y los ejercicios adicionales quedan fuera de ese total.
- En 99 líneas se identificaron 82 prefijos con una corrección del motor. El explorador conserva el orden histórico y los ejercicios practican la respuesta corregida. Las explicaciones se generan mediante reglas bilingües a partir de posiciones legales. La [muestra independiente](independent-catalog.md) cubre 125 líneas, 19.325 búsquedas en el catálogo completo y 8.447 instancias de ejercicios en tres niveles. No hubo revisión humana de cada texto.
- Los dos órdenes `1.e4 c6 2.d4 d5 3.e5` y `1.d4 d5 2.e4 c6 3.e5` confluyen en el avance Caro-Kann conservando su secuencia. Stockfish identifica `2.g4` como error grave en el mate del loco y `4.Qd1` como omisión tras `1.e4 e5 2.Bc4 Nc6 3.Qh5 Nf6`. El [reintento](../../e2e/platform.spec.ts) parte de la posición anterior y admite `4.Qxf7#`. Véase la [metodología y sus límites](../engine.md).
- En una sesión desechable con un usuario público de Chess.com, se importaron 100 partidas distintas en 2,37 s. Transcurrieron 73,08 s desde el inicio hasta completar el lote y 76,05 s hasta comprobar la recarga y las tendencias. El análisis recorrió 6.726 medias jugadas y asignó 6.709 clasificaciones. Quedaron 17 sin evidencia comparable. Se programaron 386 posiciones y se otorgaron 0 XP. El repositorio excluye el historial y los perfiles de la prueba.
- Con datos sintéticos en Chromium, el procesamiento de 100 partidas de 60 medias jugadas tomó 279 ms en el trabajador y 201 ms al reabrir el perfil. Para 500 partidas se midieron 1.094 y 979 ms respectivamente. El análisis rápido de una partida corta pasó de 127 a 7 ms al usar la caché. Es una muestra local sin limitación artificial de CPU.
- Se probaron Chromium y WebKit a 320, 375, 390, 430, 768, 1024, 1440 y 1920 píxeles y en horizontal a 844 × 390. Se incluyeron ambos temas y orientaciones del tablero, interacciones táctiles simuladas, teclado y movimiento reducido. La matriz principal verificó 234 vistas, la adicional 300 estados y la de accesibilidad 72 estados. Son ejecuciones independientes con solapamiento. La emulación no certifica Safari en un iPhone físico ni Chrome en Android real.

## Repetir las pruebas

Desde la raíz, ejecuta las instrucciones del [README](../../README.md). Para repetir las matrices con `npm start` activo, abre otra terminal. La primera actualiza las imágenes posteriores en `docs/platform/after`. Los resultados detallados locales se escriben en `output/`.

```sh
node scripts/platform-visual.mjs http://127.0.0.1:4173
node scripts/design-sweep.mjs http://127.0.0.1:4173
node scripts/design-access.mjs http://127.0.0.1:4173
node scripts/engine-browser.mjs
```

La [prueba de historial real](../../scripts/public-history-smoke.mjs) requiere acceso a la API pública, crea una sesión desechable y no se ejecuta automáticamente en CI. Las respuestas y los tiempos pueden cambiar. Estas órdenes POSIX habilitan las pruebas de red.

```sh
PUBLIC_SMOKE=1 npx vitest run test/providers-live.test.ts
PUBLIC_SMOKE=1 node scripts/public-history-smoke.mjs http://127.0.0.1:4173
```

La CI usa datos sintéticos para simular respuestas HTTP, paginación y fallos. Las pruebas de motor y navegador ejecutan el binario WASM local. WebKit comprueba la importación PGN sin conexión antes de descargar el motor y el funcionamiento posterior sin red con el motor precargado. Para analizar por primera vez hace falta poder descargarlo del servidor de la aplicación.
