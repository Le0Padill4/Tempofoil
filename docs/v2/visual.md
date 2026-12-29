# Revisión visual de Tempofoil 2.1

## El mate que no se jugó

Tras 3…Cf6, las blancas devolvieron la dama a d1 y la partida de prueba terminó en tablas. Para explicar el mate alternativo en f7, el entrenador muestra la diagonal del alfil desde c4 con una flecha discontinua y el jaque al rey de e8 con una flecha continua. El texto identifica ambas relaciones. En la versión anterior el tablero salía del área visible al leer la explicación en vertical.

| Antes · [4592f1a](https://github.com/Le0Padill4/Tempofoil/commit/4592f1a6669692ca6322f718f41a7a5e6a7b8691) | Después · 2.1 |
| --- | --- |
| ![Explicación de la mejor jugada en el entrenador anterior](img/antes/webkit-390-tactics.png) | ![El alfil protege la dama en f7 mientras la dama da mate en e8](img/despues/webkit-390-tactics.png) |

WebKit a 390 × 844. En ambos casos se consultó la mejor jugada. La segunda captura incluye además la pregunta sobre la defensa que incorpora 2.1. Las capturas conservan la notación internacional de la sesión de prueba. Q representa la dama.

## Evidencia original

Los enlaces abren los PNG completos de cada pantalla. Las primeras 17 filas corresponden a WebKit a 390 × 844. Las siguientes incluyen WebKit a 320 × 568 y Chromium en horizontal y escritorio a 1440 × 900. En la prueba de espera se usó la actualización manual anterior y, en 2.1, la opción «Acabo de jugar una partida».

| Pantalla | Versión anterior | Versión 2.1 |
| --- | --- | --- |
| Hoy con la última partida | [Antes](img/antes/webkit-390-home.png) | [Después](img/despues/webkit-390-home.png) |
| Primera conexión | [Antes](img/antes/webkit-390-sync.png) | [Después](img/despues/webkit-390-sync.png) |
| Espera de otra partida | [Antes](img/antes/webkit-390-waiting.png) | [Después](img/despues/webkit-390-waiting.png) |
| Historial | [Antes](img/antes/webkit-390-history.png) | [Después](img/despues/webkit-390-history.png) |
| Análisis del motor | [Antes](img/antes/webkit-390-progress.png) | [Después](img/despues/webkit-390-progress.png) |
| Resumen y acciones | [Antes](../evidence/v2-antes-webkit-390-report.png) | [Después](../evidence/v2-despues-webkit-390-report.png) |
| Gráfica de ventaja | [Antes](img/antes/webkit-390-graph.png) | [Después](img/despues/webkit-390-graph.png) |
| Tipos de jugadas | [Antes](img/antes/webkit-390-classes.png) | [Después](img/despues/webkit-390-classes.png) |
| Rendimiento y tamaño de la muestra | [Antes](img/antes/webkit-390-performance.png) | [Después](img/despues/webkit-390-performance.png) |
| Decisión antes del error | [Antes](img/antes/webkit-390-decision.png) | [Después](img/despues/webkit-390-decision.png) |
| Preguntas del entrenador | [Antes](img/antes/webkit-390-coach.png) | [Después](img/despues/webkit-390-coach.png) |
| Explicación de la omisión | [Antes](img/antes/webkit-390-why.png) | [Después](img/despues/webkit-390-why.png) |
| Hipótesis y partida real | [Antes](img/antes/webkit-390-comparison.png) | [Después](img/despues/webkit-390-comparison.png) |
| Reintento sin solución visible | [Antes](img/antes/webkit-390-retry.png) | [Después](img/despues/webkit-390-retry.png) |
| Lección de la apertura C23 | [Antes](img/antes/webkit-390-opening.png) | [Después](img/despues/webkit-390-opening.png) |
| Ejercicios del día | [Antes](img/antes/webkit-390-exercises.png) | [Después](img/despues/webkit-390-exercises.png) |
| Progreso | [Antes](img/antes/webkit-390-dashboard.png) | [Después](img/despues/webkit-390-dashboard.png) |
| Pantalla pequeña · 320 × 568 | [Antes](img/antes/webkit-320-decision.png) | [Después](img/despues/webkit-320-decision.png) |
| Horizontal · 844 × 390 | [Antes](img/antes/chromium-844-tactics.png) | [Después](img/despues/chromium-844-tactics.png) |
| Escritorio · Hoy | [Antes](img/antes/chromium-1440-home.png) | [Después](img/despues/chromium-1440-home.png) |
| Escritorio · Resumen | [Antes](../evidence/v2-antes-chromium-1440-report.png) | [Después](../evidence/v2-despues-chromium-1440-report.png) |
| Escritorio · Táctica | [Antes](img/antes/chromium-1440-tactics.png) | [Después](img/despues/chromium-1440-tactics.png) |

## Qué cambió al probar la interfaz

- **Visibilidad.** En las diez combinaciones de teléfono vertical y navegador, al leer la respuesta anterior el tablero quedaba por encima del área visible. En 2.1 quedó entero a la vista en las diez. En la decisión de 390 × 844 mide aproximadamente 335 píxeles por lado.
- **Prioridad.** Se eliminó la repetición de «Mate omitido» y se colocó «Comenzar revisión» encima de los accesos secundarios. A 390 × 844 se puede empezar la revisión sin desplazar la pantalla. A 320 × 568 hace falta desplazarse para leer el resumen completo.
- **Lectura y tacto.** La gráfica pasó de 34 a 44 píxeles de alto en vertical. A 320 píxeles de ancho, el objetivo de profundidad pasa a su propia línea. Se reservó espacio al enfocar una pregunta o su respuesta para dejar visible el tablero y la barra inferior.
- **Coherencia.** El caso de medianoche UTC mostró una discrepancia de un día entre el historial y el resumen. Ambos usan la fecha UTC y muestran el ritmo en minutos.
- **Contraste.** Por luminancia relativa de la paleta oliva oscura, el texto principal sobre el panel alcanza 12,31 a 1 y el secundario 7,52 a 1. Se corrigió el texto de la pregunta seleccionada en tema claro. Con el fondo verde de ese tema, el blanco alcanza 6,55 a 1 frente a los 2,50 a 1 del texto oscuro anterior. Son pares de colores concretos, sin certificación global de accesibilidad.

## Pruebas de interacción

Se generaron **308 capturas por versión**. Cada navegador registró 17 estados en nueve tamaños y una captura del análisis en curso a 390 × 844. Ninguna de las 616 capturas presentó desbordamiento horizontal del documento y los perfiles terminaron sin errores de página. En 2.1 los controles medidos de la revisión, sincronización y reintento alcanzaron aproximadamente 44 × 44 píxeles CSS. Las casillas se excluyeron de ese umbral y se midió el tablero completo.

Tras afinar el desplazamiento del entrenador en pantallas altas, se repitieron las 18 paradas de WebKit a 390 × 844. La galería conserva las imágenes de esta última pasada y una selección de la matriz para los otros tamaños.

En la versión 2.1 se comprobó la navegación con teclado desde la gráfica hasta 1.e4 y de vuelta al inicio. Se abrió la lección C23 para blancas desde el informe y se volvió a la decisión original. Tras consultar la defensa, se verificaron la dama en f7, las dos flechas y el reflejo de los dos extremos de la diagonal al girar el tablero. Al cerrarse el entrenador, la dama volvió a h5. El ejercicio ocultó la respuesta y aceptó el mate mediante dos toques. La flecha defensiva declaró una transición de 180 ms y se desactivó al solicitar movimiento reducido.

## Método

- Dos perfiles de navegador independientes con entrada táctil emulada y tamaño variable, uno de Chromium y otro de WebKit. El recorrido se efectuó a 390 × 844 y se redimensionó la ventana en cada parada para inspeccionar el diseño.
- Partida sintética de siete medias jugadas, respuesta de archivo simulada y análisis local de Stockfish. Los valores del motor pueden cambiar según el tiempo de búsqueda disponible. La partida es demasiado corta para estimar rendimiento.
- Nueve tamaños en píxeles CSS. Se probaron 320 × 568, 375 × 667, 390 × 844, 393 × 852, 430 × 932, 844 × 390, 768 × 1024, 1440 × 900 y 1920 × 1080.
- Se detuvieron las animaciones al capturar imágenes. Esta prueba aísla la interfaz con el servicio de caché de la PWA desactivado. La instalación en un iPhone físico, VoiceOver y la latencia real de Chess.com requieren pruebas distintas.

## Reproducción local

Desde la raíz del proyecto con Node 24 y el commit de referencia en Git, elegir una carpeta temporal vacía para la versión anterior. Si ya existe una compilación anterior en `output/v2/base/dist`, se puede reutilizar.

```sh
npm ci
npx playwright install chromium webkit
mkdir -p output/v2/base
git archive 4592f1a6669692ca6322f718f41a7a5e6a7b8691 | tar -x -C output/v2/base
(cd output/v2/base && npm ci && npm run build)
node scripts/v2-visual.mjs before
npm run build
node scripts/v2-visual.mjs
```

Los PNG y el archivo `results.json` de cada ejecución quedan en `output/v2/visual-before` y `output/v2/visual-after`. Para inspeccionar otra compilación local se puede indicar su carpeta con `VISUAL_DIST`.
