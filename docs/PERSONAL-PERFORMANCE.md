# Rendimiento de la biblioteca y las lecciones

## Repetición local

Desde la raíz del repositorio, con las dependencias instaladas y los navegadores Chromium y WebKit de Playwright disponibles, ejecuta estos comandos. El segundo admite entre una y diez repeticiones por motor con la variable `PERF_RUNS`. El valor predeterminado es tres.

```sh
npm run build
node scripts/personal-performance.mjs
```

El medidor copia la compilación de `dist` a una carpeta temporal. Comprueba la identidad del documento y su trabajador de servicio, levanta el servidor local de Tempofoil en un puerto nuevo con la base de datos en memoria y usa un contexto de invitado sin historial previo en cada ejecución. El navegador se comparte entre repeticiones de un mismo motor. Se descartan los perfiles y la copia de la aplicación al terminar.

La salida `output/personal/performance.json` identifica la compilación, los navegadores y el entorno. Conserva las mediciones por ejecución y resume los tiempos en milisegundos con mínimo, mediana y máximo. Solo se escribe después de pasar las comprobaciones de ambos motores. Si una ejecución falla, hay que comprobar la versión y la fecha del informe anterior.

## Qué mide

- **Inicio** desde el origen temporal del documento hasta encontrar una opción de Elo visible. Incluye la carga de la aplicación. Se registra por separado el tiempo hasta que el trabajador de servicio controla la página. La apertura del explorador se mide desde el cambio de ruta hasta la disponibilidad de su campo de búsqueda.
- **Búsquedas** desde el evento de entrada hasta encontrar el primer resultado visible previsto. Cada contexto consulta un nombre, un nombre en español, una secuencia en notación española y un código ECO. Antes de escribir se comprueba que el resultado anterior no pueda satisfacer el criterio de la consulta siguiente.
- **Lección** desde el cambio de ruta hasta que la posición inicial de la italiana `f21db3f039822f3d` está en el tablero. La primera apertura incluye pedir el paquete. Después se vuelve al explorador y se reabre sin salir del documento. Las recargas en línea y sin conexión incluyen arrancar el documento de nuevo.
- **Respuesta táctil** desde que el dedo se levanta en la casilla de destino hasta la primera oportunidad de dibujar la pieza allí. Se registra por separado la espera hasta la respuesta automática del adversario, que incluye las pausas didácticas. La primera decisión se juega con conexión y la segunda sin ella. Se comprueban el ancho del tablero y el desbordamiento horizontal.
- **Caché** mediante un observador de lecturas reales de la API CacheStorage que conserva la respuesta nativa. Se cuentan únicamente las consultas del código de lecciones a `/study/`. Reabrir con el paquete en memoria debe evitar tanto la petición HTTP como otra consulta persistente. Se excluyen las lecturas posteriores que hace el medidor para contar bytes. La tasa de aciertos describe este recorrido concreto.
- **Disponibilidad sin conexión** tras jugar 1.e4 y recibir la respuesta. Se desconecta el contexto, se cierra el servidor y sus conexiones, se recarga la lección en la posición guardada y se juega 2.Cf3. La prueba exige la siguiente respuesta automática, cuatro medias jugadas en total y una sola descarga del paquete en todo el recorrido.
- **Almacenamiento** con los tamaños reales en bytes del inventario de la aplicación, archivos comprimidos de estudio y binarios opcionales del motor. El inventario se contrasta con los cuerpos guardados en CacheStorage. Se registra además la estimación de uso y cuota que devuelve cada navegador. Esas estimaciones pueden incluir sobrecarga y redondeos.
- **Memoria** con `Runtime.getHeapUsage` de Chromium en el inicio, el explorador, la primera lección y tras jugar sin conexión. Son muestras del montón de JavaScript de la página, sensibles al recolector de basura. No representan la memoria total del dispositivo. WebKit carece de esta interfaz y se registra un valor nulo.
- **Análisis** en el [ensayo separado de Stockfish](PERSONAL-REVIEW.md). Esta prueba comprueba que el motor no se descarga al comenzar.

Las sesiones usan una ventana móvil de 390 × 844 píxeles CSS con entrada táctil y configuración regional española. Se ejecutan en el equipo de desarrollo sin limitar su procesador o su red local. Las cifras sirven para comparar compilaciones bajo condiciones parecidas. No extrapolan la velocidad de un iPhone físico, una conexión móvil o una instalación de larga duración.

## Referencia de la entrega local

La compilación `tempofoil-beebd7ec457b03` se midió en macOS con Chromium 161.0.8219.4 y WebKit 27.2. Cada columna indica la mediana en milisegundos de tres contextos independientes por navegador. La fila de búsqueda agrupa las doce consultas de cada navegador. Se ejecutaron en paralelo otras verificaciones locales. [Muestras y tiempos individuales](personal/performance.json). Las compilaciones posteriores requieren otra medición.

| Acción | Chromium | WebKit |
|---|---:|---:|
| Inicio hasta la selección de Elo | 406,8 | 409 |
| Abrir el explorador | 80,1 | 337 |
| Buscar en el catálogo | 18,95 | 39 |
| Primera apertura de la lección | 330,9 | 339 |
| Reabrir en el mismo documento | 11,3 | 17 |
| Recargar en línea | 383,6 | 385 |
| Recargar sin servidor | 364,5 | 379 |
| Toque hasta el primer fotograma en línea | 15,5 | 14 |
| Toque hasta el primer fotograma sin conexión | 16,3 | 13 |
| Toque hasta la respuesta automática en línea | 2615,3 | 2631 |
| Toque hasta la respuesta automática sin conexión | 2616,3 | 2629 |

Las seis sesiones pasaron la prueba sin conexión. No hubo solicitudes de paquetes de estudio ni del motor al iniciar. Cada sesión descargó una sola vez el paquete de 184 353 bytes. En cada navegador hubo seis aciertos en nueve búsquedas de caché persistente, con tres fallos iniciales esperados y seis aciertos en seis recargas. La página reutilizó el paquete en memoria sin leer otra vez la caché persistente. El tablero ocupó 366 × 366 píxeles CSS sin desplazamiento horizontal.

El inventario descargado por el trabajador de servicio ocupa 5 580 438 bytes en 219 entradas. Los 162 paquetes opcionales suman 27 639 378 bytes comprimidos y los binarios de Stockfish suman 1 874 331 bytes. En Chromium, las medianas de memoria JavaScript en uso fueron 6,35 MB al inicio, 27,49 MB en el explorador, 27,08 MB al abrir la lección y 68,82 MB después de jugar sin conexión. Se usa 1 MB = 1 000 000 bytes.
