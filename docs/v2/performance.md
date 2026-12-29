# Rendimiento local de Tempofoil 2.1

Mediciones del 29 de diciembre de 2026 en macOS ARM64 con Node 24.14.0, Chromium 161.0.8219.4 y WebKit 27.2. Se usaron perfiles de prueba separados, un servidor local, pantallas táctiles emuladas de 390 × 844 y Stockfish 19.0.2 Lite. El archivo público es sintético. Las mediciones excluyen la espera de publicación en Chess.com, la red móvil y el consumo de batería de un iPhone real.

La referencia se compiló desde `4592f1a`. Los identificadores de los paquetes locales permiten distinguir las compilaciones de prueba de la publicación. El equipo ejecutó otras verificaciones a la vez, en especial durante las búsquedas largas. Las diferencias de tiempo incluyen la carga del equipo y la profundidad que pudo terminar cada búsqueda. Una pasada por caso permite detectar fallos y registrar costes, pero resulta insuficiente para atribuir un cambio de velocidad a la versión.

## Desde la publicación simulada al informe

El [recorrido de navegador](../../scripts/review-benchmark.mjs) abre una sesión nueva, introduce el nivel, importa una partida y espera cada confirmación de IndexedDB. La partida contiene siete medias jugadas con 4.Dd1 y mate omitido en f7. La última columna mide una recarga adicional sin red hasta ver la partida procesada. Tiempos en milisegundos.

| Compilación y navegador | Importar | Vista previa | Estándar | Críticas | Total hasta guardar | Recarga sin red |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Base · Chromium | 5 | 265 | 1 262 | 2 678 | 4 210 | 59 |
| Base · WebKit | 5 | 289 | 1 040 | 2 335 | 3 669 | 1 090 |
| 2.1 con carga · Chromium | 8 | 611 | 3 433 | 7 535 | 11 587 | 135 |
| 2.1 con carga · WebKit | 17 | 695 | 2 775 | 6 265 | 9 752 | 1 146 |

Las cuatro pasadas encontraron Dxf7#. La referencia `tempofoil-bdd8ec494f788f` llegó a profundidad 18 en las tres decisiones críticas. La compilación `tempofoil-d7fe98577617b2` alcanzó D6–8 en vista previa y D14 en estándar. Bajo carga, Chromium conservó D17, D15 y D18 en las últimas tres decisiones. WebKit conservó D18, D17 y D18. Ambos indicaron evidencia insuficiente y admiten reintentar las decisiones pendientes.

El percentil 95 del tiempo entre fotogramas durante el proceso fue 18 ms en ambos navegadores para la base y 18 y 19 ms para 2.1. En Chromium la memoria JavaScript usada al finalizar fue 31,4 MiB en la base y 22,0 MiB en 2.1. Es una muestra puntual del contexto de la página. Excluye el resto de procesos y la memoria independiente de los trabajadores.

### Repetición final sin otras pruebas del proyecto en paralelo

Después de la última corrección de cancelación se repitió la partida de siete medias jugadas en la compilación local `tempofoil-d93b3f6a3744b0`. Ambos navegadores llegaron a D14 en las siete decisiones y D18 en las tres críticas. El percentil 95 de los intervalos entre fotogramas fue 19 ms en ambos. La repetición muestra el efecto práctico de los presupuestos de búsqueda. Una sola ejecución por navegador no permite asegurar una mejora estadística.

| Navegador | Importar | Vista previa | Estándar | Críticas | Total hasta guardar | Recarga sin red |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Chromium | 6 | 286 | 1 116 | 2 539 | 3 947 | 76 |
| WebKit | 5 | 279 | 1 021 | 2 191 | 3 496 | 1 115 |

## Aprender con y sin conexión

La [prueba del curso](../../scripts/personal-performance.mjs) hizo tres recorridos por navegador con `tempofoil-cbccea8d57c94a`. Se muestran medianas en milisegundos. Las doce búsquedas de cada navegador incluyen nombre, español, notación y código ECO. El primer fotograma se mide tras introducir el movimiento. La espera de la respuesta completa incluye la pausa pedagógica.

| Acción | Chromium | WebKit |
| --- | ---: | ---: |
| Mostrar la selección de nivel | 559,2 | 630 |
| Abrir el explorador | 201,9 | 582 |
| Buscar | 46,7 | 92,5 |
| Abrir la primera lección | 367 | 392 |
| Volver a abrirla sin recargar | 40,4 | 47 |
| Recargar con conexión | 472,5 | 546 |
| Recargar sin conexión | 429,9 | 531 |
| Primer fotograma con conexión | 14,2 | 19 |
| Primer fotograma sin conexión | 15,3 | 22 |
| Respuesta rival lista con conexión | 1 833 | 1 847 |
| Respuesta rival lista sin conexión | 1 832,1 | 1 852 |

Se completaron las seis recuperaciones sin red. Ninguna carga inicial solicitó el motor ni paquetes de estudio. Los 162 paquetes suman 27 639 378 bytes y la mediana es 165 712 bytes por paquete. El conjunto de 252 recursos de la aplicación suma 5 956 078 bytes. Estos tamaños corresponden a archivos locales, no a tráfico comprimido. En Chromium la mediana de memoria JavaScript usada pasó de 6,2 MiB al inicio a 28,6 MiB en la lección y 57,9 MiB al reabrir sin red. La medición no permite diagnosticar una fuga. WebKit no expone la misma métrica en esta prueba.

## Cola de cien partidas y exploración repetida

La [prueba del lote](../../scripts/v2-queue.mjs) usó Chromium con la misma compilación del curso. El archivo de prueba contenía cien partidas terminadas con cien historiales distintos. Se eligieron 99 partidas de dos medias jugadas y una táctica de siete para probar el planificador completo con un coste acotado. Es una carga de 205 decisiones. Su duración no representa cien partidas largas.

- Se confirmaron las cien altas, el orden y el perfil en IndexedDB a los 90 ms de estar disponible la respuesta simulada. La primera vista previa llegó 706 ms después y correspondió a la partida más reciente.
- Las cien partidas alcanzaron un estado final en 180,216 s desde la disponibilidad de los datos. El lote completó 301 escrituras del perfil, sin contar los puntos temporales. Se verificaron 94 partidas y 6 quedaron con evidencia insuficiente. Las profundidades guardadas fueron D14 en 146 decisiones, D15 en una, D18 en 53 y D19 en cinco.
- En la partida táctica se probaron tres alternativas dos veces en el tablero. Desde el toque de destino hasta que la comparación mostró la candidata, Dh4 tardó 1 440 y 161 ms, Dh3 tardó 439 y 169 ms y Dg5 tardó 211 y 271 ms. La profundidad mostrada para la raíz fue 16 en las seis consultas. Volver restauró la dama en h5 y el resumen mantuvo el resultado de tablas. Las repeticiones reutilizaron la misma sesión con caché disponible. No se midió por separado el coste de cada acierto de caché.

## Partidas de distintas longitudes

La [prueba del motor](../../scripts/v2-engine.mjs) ejecuta Stockfish mediante trabajadores de Node y utiliza el adaptador y el esquema de informes de la versión seleccionada. Las partidas largas comienzan con diez jugadas dobles de la Italiana y siguen con jugadas legales pseudoaleatorias reproducibles. Son pruebas de carga. La frecuencia de errores y de posiciones críticas no representa el juego de una persona de 1200 Elo.

Los tiempos se expresan en segundos por pasada, sin interfaz, red ni persistencia. D indica la profundidad mínima y máxima conservada en las decisiones procesadas por esa pasada. El recuento final compara las posiciones que el informe pudo verificar con las posiciones procesadas durante la pasada crítica. El conjunto de posiciones críticas puede cambiar al recalcular el informe. La profundidad por sí sola no acredita una decisión estable.

| Medias jugadas | Versión | Vista previa | Estándar | Críticas | Verificadas / procesadas | Estado |
| ---: | --- | ---: | ---: | ---: | ---: | --- |
| 7 | Base | 0,464 · D6–8 | 1,401 · D14 | 2,676 · D18 | 3 / 3 | Verificado |
| 7 | 2.1 | 0,388 · D6–8 | 1,253 · D14 | 2,915 · D18 | 3 / 3 | Verificado |
| 70 | Base | 1,834 · D6–8 | 12,819 · D14 | 115,096 · D14–20 | 41 / 49 | Insuficiente |
| 70 | 2.1 | 1,005 · D6–8 | 14,169 · D8–14 | 156,234 · D8–19 | 27 / 49 | Insuficiente |
| 140 | Base | 1,862 · D6–8 | 21,119 · D13–14 | 215,812 · D14–20 | 102 / 122 | Insuficiente |
| 140 | 2.1 | 8,577 · D6–8 | 63,001 · D12–14 | 335,041 · D12–20 | 68 / 123 | Insuficiente |
| 200 | Base | 9,203 · D6–8 | 108,545 · D11–14 | 467,888 · D11–20 | 91 / 169 | Insuficiente |
| 200 | 2.1 | 6,673 · D6–8 | 75,281 · D8–14 | 406,026 · D8–20 | 104 / 168 | Insuficiente |

En 2.1 la partida de 35 jugadas por bando consumió 171,408 s en total. La de 70 consumió 406,619 s y la de 100 consumió 487,980 s. En las tres, la mayor parte del tiempo correspondió a verificar posiciones críticas. Aunque el proceso llegó al final de la partida, algunas decisiones quedaron por debajo del criterio de evidencia. Se pueden [reintentar las pendientes](analysis-engine.md) con un presupuesto mayor. El máximo muestreado de memoria residente del proceso Node al finalizar una pasada fue 594 MiB en la base y 626 MiB en 2.1. Incluye el entorno de medición y no describe el consumo de la PWA.

## Reproducción

Desde el proyecto con Node 24, las dependencias instaladas por `npm ci` y los navegadores de Playwright disponibles, se recomienda ejecutar las pruebas en serie. Para comparar otra versión, el script de motor admite la ruta a otra copia y una lista de longitudes, por ejemplo `node scripts/v2-engine.mjs ../base 140 200`. El script de cola acepta `--baseline` para omitir la interacción con el entrenador en compilaciones anteriores.

```sh
npm run build
node scripts/review-benchmark.mjs
npm run study:performance
node scripts/v2-queue.mjs dist chromium
node scripts/v2-engine.mjs
```

Los dos primeros recorridos escriben respectivamente `output/engine23/measure.json` y `output/personal/performance.json`. Los otros dos emiten los resultados por consola. Todo el historial de la prueba se limita a datos generados para esta ejecución.
