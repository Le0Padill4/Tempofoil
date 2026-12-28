# Revisión visual independiente de Tempofoil 1.4

Probé el recorrido como invitado de 1200 Elo, con teclado en escritorio y toques simulados en móvil. Al indicar 1200, pulsar Continuar y elegir invitado aparece la posición italiana. Al volver, un toque en **Continuar entrenamiento** recupera la segunda posición con la pista solicitada. La ayuda se mantiene al pausar y recargar sin red.

## Cambios observados a 390 × 844

Las coordenadas se miden desde arriba, en píxeles CSS, en español y sin desplazamiento inicial. Para Partidas importé un PGN de tablas terminado en Dd1, esperé el análisis y recargué. Para el informe utilicé dos partidas diferentes con esa misma omisión.

| Medida | Base 1.3 | Versión 1.4 |
| --- | --- | --- |
| Destinos principales / visibles durante el ejercicio | 5 / 5 | 4 / 0 |
| Controles visibles dentro del paso de conexión | 8 | 5 |
| Inicio de los repasos en Práctica | 379 | 124 |
| Primera actividad de la ruta en Chromium / WebKit | 552 / 552 | 307 / 308 |
| Primera partida del historial en Chromium / WebKit | 999 / 999 | 512 / 513 |
| Respuesta a Ab5 | Revelaba Ac4 | Explica la presión sobre c6 sin mostrar el destino |
| Revisión del mate omitido | Acción parcialmente cubierta por la barra inferior | Tablero de 335 px, mensaje y acciones completos |

**Qué cambió tras la primera inspección.** En horizontal a 844 × 390, el tablero de inicio y parte del botón quedaban fuera de pantalla. Tras compactar la portada ambos se ven completos. En vertical la recomendación personal identifica el tema del mate y deja visible el informe. El plan incluye la respuesta rival 1…e5 y un único acceso al informe. En el historial se alcanza Analizar directamente. El botón de gestión desplaza el formulario al área visible y le entrega el foco. Se corrigieron también los seis enlaces de Aprender cuyo nombre accesible omitía parte del texto visible.

En la sesión diaria el tablero mide 343 px. Al pasar de Ab5 a Ac4 permanece fijo, se iluminan c4, d5, e6 y f7 y aparece **Continuar**. En el repaso, jugar g4 en lugar de recordar e4 invita a buscar el centro. Una pista de concepto antecede a las ayudas de pieza y destino. El informe indica explícitamente el tamaño pequeño de la muestra. El PGN inválido `1.e4 e9 1-0` conserva el texto, señala una partida omitida y permite corregirlo.

## Evidencia y reproducción

```sh
npm ci
npx playwright install chromium webkit
npm run build
node scripts/v14-visual.mjs
```

El script sirve la compilación local con SQLite en memoria y crea perfiles desechables. La corrida completa registró **1.116 estados**, 558 por motor de navegador, y **400 capturas**. Las 13 vistas principales se midieron en ambos idiomas y temas en Chromium y WebKit, a 320 × 568, 375 × 667, 390 × 844, 393 × 852, 430 × 932, 844 × 390, 768 × 1024, 1024 × 768, 1440 × 900 y 1920 × 1080. Los 76 estados adicionales cubren los recorridos de invitado, lección e importación con revisión. Repetí estos 76 controles tras los ajustes de historial y plan.

No se detectaron fallos de los criterios comprobados ni infracciones en los 67 análisis de axe sobre Chromium. Se verificaron las 64 casillas de cada tablero medido, el ancho disponible, controles recortados y visibilidad de las acciones principales. El barrido incluye movimiento reducido, rotación por cambio de tamaño y navegación del alfil con las flechas y Enter. A 320 × 568 con el tamaño raíz al 150 % se necesita desplazar la revisión, pero se alcanzan los controles habilitados. Las acciones primarias visibles medidas tenían al menos 44 px de altura.

Los resultados de ejecución quedan en `output/v14/visual/report.json` y las capturas en el mismo directorio. Para repetir un recorrido se puede usar `VISUAL_ONLY=webkit-review node scripts/v14-visual.mjs`. La ejecución acotada escribe `report-sample.json`. La comparación independiente entre builds se registró en `comparison.json`. El índice local de esta entrega, `output/v14/visual/index.html`, reúne once pares antes/después y las capturas de la matriz.

**Alcance.** Las respuestas del proveedor fueron simuladas y se verificó la interceptación de las dos peticiones. El análisis se ejecutó con el Stockfish distribuido. El recorrido de proveedor bloquea el service worker para interceptar las respuestas. El de invitado instala el service worker y recarga realmente en modo sin conexión. Las pruebas son de navegador local. Quedan pendientes la instalación en un iPhone físico, sus áreas seguras y teclado nativos, y una comprobación con lector de pantalla. Las reglas automáticas de accesibilidad no certifican conformidad integral.
