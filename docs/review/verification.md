# Validación del entrenador de partidas

Pruebas locales del 29 de diciembre de 2026. Node 24.14, macOS arm64, versión web `tempofoil-62a8f9b2fd8425`. La aplicación funciona en [127.0.0.1:5511](http://127.0.0.1:5511/#games). Ese enlace se abre desde el mismo equipo. Para reiniciarla desde la raíz usa las [instrucciones de ejecución](../../README.md#ejecutar-desde-el-código-fuente). La compilación y el análisis de invitados funcionan sin credenciales.

[Galería interactiva](galeria.html) · [Capturas comparadas](visual.md) · [Método y validación estadística](performance.md)

## Resultado de las pruebas

[Resumen legible por máquina](verification.json). Se ejecutó la compilación final con las comprobaciones siguientes.

| Comprobación | Resultado |
| --- | --- |
| `npm run check` con consulta pública activada | Formato, lint, tipos, 538 pruebas de 104 archivos, compilación y verificador de la PWA aprobados |
| `npm run coach:check` y `npm run catalog:check` | Aprobadas, 7.710 combinaciones jugables por color |
| `npm run study:check` y `npm run study:interactive` | Aprobadas, 96.808 posiciones verificadas en los paquetes oficiales y 3.868 recorridos incluidos los ejemplos |
| `npm run study:performance` | Tres repeticiones por navegador, incluidas búsquedas y apertura sin conexión |
| `npm run qa` | 175 pruebas de navegador aprobadas, comprobación de integridad, ocho recorridos WebKit y tres mediciones de rendimiento completados |
| Repetición móvil adicional | 13 pruebas aprobadas con configuración WebKit, incluida la pareja de pruebas que abre explícitamente Chromium y WebKit |
| Galería y comparación | 146 capturas por versión. Los 14 pares de la galería se abrieron en ambos navegadores |

La repetición móvil reutiliza escenarios del conjunto principal. No se suman como pruebas independientes. Al entrar dos veces en Ajustes sin sesión, WebKit registró dos respuestas 401 de `/api/account/revision`. Se reprodujeron por separado con un invitado y no bloquearon el perfil local. La comprobación móvil acabó sin errores de página ni de anchura. No se inició una sesión del usuario.

## Qué se probó

- **Proveedores reales.** La prueba voluntaria de lectura pública obtuvo partidas terminadas con Chess.com y Lichess. Se verificó también la ruta local de archivos de Chess.com, que respondió HTTP 200 con ETag y luego HTTP 304 sin cuerpo para la misma versión. No se accedió a la cuenta del usuario ni se midió el tiempo entre el final de su partida y la publicación. No se incluyen respuestas personales en el repositorio.
- **Proveedor simulado.** Los [casos de ciclo de vida](../../e2e/provider-lifecycle.spec.ts) cubren alta, acceso posterior, ráfagas de eventos, desconexión, desactivación, recepción tardía de una partida, dos pestañas, cambio de jugador y mes UTC, notas de PGN, duplicados, 304 y 429. En WebKit la respuesta 304 se simuló dentro del navegador por una limitación al interceptar redirecciones. La [cobertura del adaptador](../../test/provider-archive.test.ts) incluye enriquecimiento de precisión, fechas iguales y fallo de escritura tras 100 de 105 partidas. Un segundo intento encontró las cinco pendientes y el siguiente no añadió duplicados.
- **Motor y almacenamiento reales.** La [prueba de recuperación](../../e2e/automatic-analysis.spec.ts) induce un fallo del trabajador y una suspensión. Cubre el retorno desde otra pestaña y recarga. Se corrigió una carrera real observada en la revisión independiente. El bloqueo de análisis se conserva hasta finalizar la escritura y se vuelve a consultar la revisión almacenada al adquirirlo. La cola conserva informes superiores y descarta respuestas obsoletas. No se da por hecho que un móvil ejecutará los análisis con la pantalla apagada.
- **Recorrido del alumno.** El [escenario continuo](../../e2e/game-learning-flow.spec.ts) pasa del usuario público con importación automática a una nueva partida, informe, gráfica, decisión, pista, solución, comparación, regreso y recarga. Tras resolver con ayuda, la tarjeta permaneció pendiente. Tras resolver de nuevo de forma independiente registró una repetición, sin duplicar la tarjeta. La [prueba del entrenador](../../e2e/game-retry.spec.ts) comprueba la pregunta sobre el caballo, la protección del alfil, el mate y las tablas originales. Se probó adicionalmente el selector de archivo con un PGN de la Caro-Kann con negras a 180+2. En ambos navegadores se comprobó además el botón de errores por apertura desde el servidor local. Abrió el intento anterior a 4.Dd1 sin revelar f7. Los PGN de aceptación son artificiales.
- **Academia.** Se mantienen 149 familias, 3.177 nombres, 3.865 secuencias oficiales y tres ejemplos propios. La verificación de catálogo cubrió los 37.700 movimientos de origen, 7.710 combinaciones jugables entre línea y bando y 500 códigos ECO. Las continuaciones de los paquetes oficiales conservan 163.993 medias jugadas y 164.042 decisiones de práctica. Las 155 líneas principales alcanzan la jugada 20 y 908 líneas llegan a la 25. Se respetan tres finales naturales. De las explicaciones, 15.015 tienen aportación editorial y 148.978 se generan por reglas. La [auditoría interactiva](../interactive/README.md) incluye tres ejemplos adicionales, por eso sus totales son superiores. No se revisó manualmente cada frase ni cada jugada.
- **Diseño y accesibilidad.** La [galería](galeria.html) permite cotejar la base y la versión actual. Se comprobaron 320 × 568, 390 × 844, 430 × 932, 844 × 390, 768 × 1024 y 1440 × 900 con Chromium y WebKit. Se usaron navegador, emulación táctil, reducción de movimiento y perfiles temporales. Hubo revisión visual independiente de una muestra y ajustes de los extremos de la gráfica, el formato de tiempo y la repetición del tablero en Hoy. No se usó hardware iPhone ni se certificó la interfaz con un lector de pantalla.

## Tiempos del motor

[Datos por navegador, profundidad y etapa](engine.json). Un caso por motor con un archivo local simulado, siete medias jugadas y Stockfish real a 390 × 844. Se registró la finalización de cada transacción IndexedDB. Las duraciones por etapa son incrementales. No representan la velocidad típica de partidas largas ni la espera del proveedor.

| Medida | Chromium | WebKit |
| --- | ---: | ---: |
| Desde la disponibilidad local hasta guardar | 4 ms | 4 ms |
| Vista previa | 262 ms | 271 ms |
| Estándar | 1.208 ms | 1.054 ms |
| Verificación crítica | 2.792 ms | 2.357 ms |
| Total hasta el informe verificado | 4.266 ms | 3.686 ms |
| Intervalo entre fotogramas, percentil 95 | 18 ms | 18 ms |
| Intervalo máximo observado | 31 ms | 44 ms |
| Recarga sin conexión hasta ver el lote | 59 ms | 1.082 ms |
| Memoria de JavaScript de la página | 31,4 MiB | Sin medición |

En ambos motores las siete decisiones llegaron a D14 y las tres posiciones críticas a D18. La memoria de la página excluye el proceso completo del navegador y no representa toda la memoria del trabajador WASM. La [medición adicional de aperturas](openings.json) usa tres perfiles por navegador, control del trabajador de la PWA, búsqueda por nombre, texto español, secuencia y ECO, primera lección y recarga sin conexión. Las medianas para abrir la lección fueron 351,8 ms en Chromium y 380 ms en WebKit. Las búsquedas tardaron 31 ms y 73,5 ms de mediana respectivamente.

## Reproducción

Tras instalar dependencias, prepara las partidas sintéticas con `npm run demo:v1`. Las pruebas de proveedor en vivo son opcionales y dependen de la red y del servicio. En el proceso de verificación local se ejecutaron los comandos siguientes.

```sh
PUBLIC_SMOKE=1 npm run check
npm run coach:check
npm run catalog:check
npm run study:check
npm run study:interactive
npm run study:performance
E2E_WORKERS=4 npm run qa
node scripts/review-benchmark.mjs
node scripts/game-coach-visual.mjs
```

La variable opcional `PWA_PREVIOUS_DIST` apuntó a la compilación anterior conservada en `output/review/before`. El argumento `before` de la herramienta visual requiere esa compilación. Los resultados de la prueba estadística y cómo repetirla están en [rendimiento y validación externa](performance.md). La ausencia de calibración para el rendimiento de una partida impide ofrecer un Elo o intervalo de confianza individual defendible.
