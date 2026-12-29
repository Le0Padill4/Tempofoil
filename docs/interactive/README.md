# Academia interactiva de Tempofoil

[Probar Aperturas en este equipo](http://127.0.0.1:5511/#openings) · [Abrir la Italiana](http://127.0.0.1:5511/#study/f21db3f039822f3d/w) · [Instalación](../../README.md#ejecutar-desde-el-código-fuente)

Rama local `feature/interactive-opening-coach`. La base de comparación es `4d2569273315ba5343c8cf4dc7e7644f34c6b868` de `feature/personal-academy`. La consulta de ramas, cambios locales, historial y solicitudes de integración no mostró trabajo posterior que incorporar. Se mantuvieron la otra copia de desarrollo, el catálogo, los paquetes y el historial de práctica. Esta entrega no cambia producción.

## Un recorrido de cinco minutos

1. En **Aperturas** elige **Blancas** y pulsa **Apertura italiana**. La ficha abre la lección profunda. La lección breve y el acceso directo de Londres siguen disponibles.
2. Lee **Entender la apertura** y avanza con **Siguiente**. En la posición tras 1.e4 e5 2.Cf3 Cc6 3.Ac4 Ac5, pulsa **Practicar aquí**. La pregunta te invita a preparar la recaptura de peón en d4. Pide una pista si la necesitas.
3. Juega 4.c3 y pulsa **Ver el plan**. Puedes detener la animación y recorrer 4…Cf6 5.d4 exd4 6.cxd4. El peón ataca al alfil de c5 y el abandono de c3 abre la diagonal para 6…Ab4+. **Volver a mi posición** conserva el punto anterior.
4. En **Variantes** compara la primera diferencia y regresa. Al recargar, **Continuar** retoma la posición, el color y el modo guardados. En **Practicar** el rival contesta automáticamente.
5. Prueba **Medio juego** y **Repasar**. En **Mis partidas** puedes importar un PGN terminado y comparar la decisión jugada con una estudiada. El ejemplo de prueba usa una partida sintética donde se juega la Española en vez de la Italiana.

| Pantalla | Antes | Ahora |
| --- | --- | --- |
| Biblioteca, WebKit 390 × 844 | [Anterior](images/biblioteca-antes.png) | [Cursos y filtros](images/biblioteca.png) |
| Italiana, WebKit 390 × 844 | [Anterior](images/leccion-antes.png) | [Aprender](images/leccion.png) |
| Italiana, Chromium 1440 × 900 | [Anterior](images/escritorio-antes.png) | [Tablero y profesor](images/escritorio.png) |

[Pregunta sin solución](images/pregunta.png) · [Plan en movimiento, última posición](images/plan.png) · [Caro-Kann con negras y tema claro](images/negras.png) · [Comparación con un PGN de prueba](images/partida.png)

## Qué se tomó de la investigación

Se consultaron las páginas y guías públicas de Chess.com. El análisis se limita a lo visible públicamente. Las piezas, la interfaz, las explicaciones y las demostraciones pertenecen al proyecto o se generan con sus propios datos.

- El [índice de cursos](https://www.chess.com/lessons/learn-the-openings) y la [guía de lecciones](https://support.chess.com/en/articles/8609703-how-do-lessons-work-on-chess-com) muestran una ruta de aprendizaje y señales visuales de avance. Aquí las tarjetas muestran una posición real, el color y cuántas decisiones se resolvieron sin ayuda. Los minutos se estiman a partir de la extensión y el ritmo de estudio.
- La [lección de la Italiana](https://www.chess.com/lessons/learn-the-italian-game) presenta ideas de ambos bandos, temas tácticos y una partida ilustrativa. La [presentación de los cursos](https://www.chess.com/news/view/chesscom-releases-50-opening-lessons) explica el uso de desafíos, pistas y comentarios. En Tempofoil el tablero explica la idea, deja ensayarla desde esa posición y muestra sus consecuencias paso a paso.
- La [revisión móvil de partidas](https://support.chess.com/en/articles/10328363-how-do-i-use-game-review-on-the-app) conecta el comentario con la jugada, permite ver continuaciones y reintentar. Adaptamos ese recorrido a partidas terminadas, con ramas comparables y enlaces de regreso al estudio.

## Cómo enseña

La lección distingue la introducción, la línea principal y las variantes, los retos en bloques de hasta diez decisiones, la táctica temática, las partidas modelo, el recuerdo independiente, la transición al medio juego y el repaso. Se puede elegir **Explicación breve**, **¿Por qué?** o **Análisis profundo**. La jugada de cada bando espera al lector en modo educativo. La reproducción continua es opcional.

La [guía por familia](../../src/domain/opening-focus.ts) y los [planes anteriores](../UNDERSTANDING.md) aportan temas estratégicos. El [profesor](../../src/domain/lesson-coach.ts) calcula qué cambió, ataques, defensas, casillas en disputa y posibles respuestas. Las alternativas se reproducen desde la misma posición cuando hay candidatas. Las cuatro ayudas progresan de idea a pieza, origen y solución explicada. Una demostración no registra un acierto independiente. En recuerdo, las preguntas no adelantan la jugada, la flecha, el marcador del motor ni la continuación.

La teoría del catálogo, las transposiciones, las muestras magistrales o prácticas, el motor y los ejemplos tienen procedencia separada. Una partida personal completa se ofrece cuando su inicio y el bando coinciden. Las decisiones críticas de esas partidas proceden del análisis guardado. Sin una partida correspondiente se utiliza un ejemplo identificado como educativo. Las muestras de posiciones no acreditan partidas completas de maestros.

En recuerdo exacto se comprueba la secuencia elegida. En aplicación, la [regla de equivalencia](../../src/domain/deep-study.ts) acepta candidatas verificadas a 22 centipeones o menos de la referencia y exige igualdad en valores de mate. Una desviación legal puede conducir a otra apertura. El juicio de calidad requiere evaluación comparable. Las etiquetas de [táctica](../../src/domain/lesson-activities.ts) describen geometría o una continuación calculada. Una captura o una entrega de material no garantiza una ganancia forzada.

Los seis pasos de la ruta reutilizan los identificadores de ejercicios y el historial FSRS. La [recomendación local](../../src/application/lesson-suggestion.ts) da prioridad a lo interrumpido, los repasos vencidos, los fallos repetidos, las decisiones de partidas propias y el contenido nuevo. El recuento de actividades de la Academia procede de cada materia. La [comparación de partidas](../../src/application/game-lesson.ts) considera solo posiciones efectivamente estudiadas y separa la primera desviación del primer error respaldado por el motor.

## Cobertura y calidad

Se reprodujeron los cinco archivos de [Lichess en la revisión fijada](https://github.com/lichess-org/chess-openings/tree/48a8c0e733facfdc9a3723fe882e51ec28014074). El [informe por secuencia](interactive.json) se une al [catálogo detallado](../personal/coverage.json) por el campo `id`. Las columnas de ejercicios cuentan oportunidades por secuencia y bando. Una posición puede aparecer en distintas rutas y modos.

| Medida | Resultado |
| --- | ---: |
| Familias literales / nombres completos / códigos ECO | 149 / 3.177 / 500 |
| Secuencias oficiales / ejemplos didácticos de Zaragoza | 3.865 / 3 |
| Cursos guiados por color contando los ejemplos | 147 blancas / 147 negras |
| Principales oficiales que llegan a la jugada 20 / total | 155 / 155 |
| Líneas oficiales que llegan a la jugada 25 | 908 |
| Medias jugadas explicadas en ambos idiomas, sin ejemplos / con ejemplos | 163.993 / 164.123 |
| Decisiones practicables, sin ejemplos / con ejemplos | 164.042 / 164.172 |
| Decisiones con ejemplos por bando | 82.085 blancas / 82.087 negras |
| Rutas corregidas / medias jugadas adicionales en correcciones | 263 / 9.525 |
| Paquetes de estudio / posiciones únicas con ejemplos | 162 / 96.808 |
| Bloques de 1 a 10 decisiones | 17.502 |
| Oportunidades temáticas / líneas con al menos una | 46.205 / 3.868 |
| Pausas en ejemplos educativos | 57.193 |
| Pasos de demostración comprobados, incluidas correcciones | 173.648 |

De los cursos de negras, 146 proceden directamente del catálogo y el restante se completa con los ejemplos. Tres secuencias acaban en mate tras 4, 19 y 37 medias jugadas. La lección respeta esos finales. Las correcciones permiten estudiar errores históricos sin exigir su memorización. Los temas incluyen 20.273 capturas o cambios y 6.067 ataques dobles. No deben sumarse al total de decisiones como ejercicios distintos.

La base oficial conserva 15.015 explicaciones con aportación editorial y 148.978 generadas mediante reglas. La nueva capa bilingüe combina orientación por familia, preguntas de posición, consecuencias y comparaciones. La [auditoría de pistas](spoilers.json) comprobó 347.296 combinaciones de posición e idioma sin encontrar la notación de la solución o su destino en la pregunta y las tres primeras pistas. También se comprobaron 7.572 casos de pregunta para otra candidata táctica. Son pruebas de consistencia, legalidad y ausencia de pistas explícitas. No constituyen una lectura humana integral ni demuestran que cada frase sea la mejor explicación posible.

La [auditoría del motor](engine-audit.json) comprobó 526.507 registros de búsqueda, 833 transposiciones y una muestra de 100 líneas de A a E. Se ejecutaron ocho búsquedas adicionales a profundidad 15 o 16. El contenido en paquetes usa Stockfish local a profundidades de 8 a 15. Se señalan 163 evaluaciones grandes, cinco pasos de continuación de mate y cuatro discrepancias de puntuación entre búsquedas restringidas y libres. La selección de ejercicios temáticos evita candidatas donde otra puntuación supera a la cabecera. Los resultados a estas profundidades son estimaciones revisables. Véanse también las [fuentes y licencias](../PERSONAL-SOURCES.md).

## Pruebas y reproducción

Se utilizaron Node 24.14.0, Chromium y WebKit con perfiles de prueba separados. Se verificó el inicio de la Italiana desde la biblioteca y la recarga de una posición guardada también en el servidor local de entrega. La aplicación mantiene **Hoy**, **Aperturas**, **Mis partidas** y **Progreso**. El almacenamiento sigue en el navegador y el servidor privado es opcional. Conserva el mismo navegador, perfil, dirección y puerto para recuperar un progreso existente.

| Verificación | Resultado |
| --- | --- |
| `PUBLIC_SMOKE=1 npm run check` | Formato, análisis estático, tipos, 511 pruebas en 100 archivos, compilación y verificación de 229 recursos de la PWA |
| `npm run catalog:check` | 3.865 filas reproducidas, 8.801 prefijos, 7.983 posiciones de catálogo y 8.192 aristas |
| `npm run coach:check` | 7.710 pares de línea y color elegibles en el tramo breve de catálogo. En 20 filas solo existe la primera jugada blanca |
| `npm run study:check` | Regeneración en modo de comprobación, inventario, paquetes, cobertura y auditoría independiente |
| `npm run study:interactive` | Las 3.868 rutas, su geometría, sus preguntas y sus soluciones se comprobaron por identificador |
| `npm run qa` | 163 casos de navegador, más pruebas de integridad, WebKit y rendimiento con PGN sintéticos |
| `node scripts/interactive-visual.mjs` | [60 capturas de lección y biblioteca](screens.json) sin desbordamiento horizontal ni acción principal medida detrás de la navegación |

Se capturaron siete vistas en cada combinación de navegador y resolución, [antes](previous-routes.json) y [después](routes.json). Se probaron 320 × 568, 390 × 844, 430 × 932, 844 × 390, 768 × 1024 y 1440 × 900 en los dos motores. Las 84 capturas finales de navegación y las 60 adicionales tienen cero errores de página registrados. La galería de esta carpeta es una selección. Los resultados corresponden a navegadores de escritorio con vistas y toques simulados, sin certificación en un dispositivo iOS físico.

El [recorrido automatizado](../../e2e/interactive-lesson.spec.ts) cubre la pregunta de 4.c3, intento incorrecto, pista, acierto, lectura, demostración, variante, regreso, recarga, continuación, medio juego y repaso. Incluye la Española como alternativa y una interrupción deliberada de la escritura para comprobar que se recupera una sola calificación. Se probaron también [negras, ayudas y reanudación](../../e2e/coach-extra.spec.ts), [movimiento de piezas](../../e2e/board-motion.spec.ts), [partida frente a lección](../../e2e/game-lesson.spec.ts) y [actualización con datos previos](../../e2e/pwa-update.spec.ts). La prueba en vivo consultó pequeñas muestras públicas de Chess.com y Lichess. Los casos de importación masiva y de desvíos controlados usaron datos sintéticos. No se accedió a una cuenta personal.

Para repetir las comprobaciones, usa los comandos del [README principal](../../README.md). Para la actualización entre versiones, apunta `PWA_PREVIOUS_DIST` al directorio compilado de la revisión base antes de ejecutar `npm run qa`. La auditoría opcional `node scripts/personal-audit.mjs --logs --engine` requiere conservar los registros locales de generación de los paquetes. Sus resultados se adjuntan sin juegos privados ni credenciales.

```sh
npm run study:interactive
node scripts/coach-spoilers.mjs
node scripts/interactive-visual.mjs
node scripts/personal-screens.mjs after22 dist
npm run study:performance
```

El [registro de pruebas](checks.json) incluye el nombre de cada caso de navegador, los 20 controles de anchura adicionales en WebKit y las mediciones de importación con datos artificiales. Se recuperaron las 500 partidas de la prueba de mayor volumen después de reabrir el almacenamiento. La cancelación del motor devolvió el control y el análisis siguiente produjo dos líneas.

## Rendimiento

[Mediciones completas](performance.json) de la compilación `tempofoil-8c2856baeb584a`. Medianas de tres ejecuciones por navegador a 390 × 844 en el equipo local. Para las búsquedas se agruparon cuatro consultas por ejecución. Los tiempos incluyen la actividad concurrente de otras comprobaciones y dependen del equipo.

| Medida | Chromium | WebKit |
| --- | ---: | ---: |
| Abrir por primera vez la lección | 331,6 ms | 349 ms |
| Volver a abrirla en la misma página | 17,1 ms | 21 ms |
| Buscar por título, español, jugadas o ECO | 15,3 ms | 41 ms |
| Primer fotograma tras tocar la casilla de destino con conexión | 15,8 ms | 14 ms |
| Recargar la lección sin red | 374,9 ms | 376 ms |
| Ensayos sin conexión correctos | 3 de 3 | 3 de 3 |

El inicio no solicitó paquetes de lecciones ni el motor. La primera lección pidió un paquete y las reaperturas usaron la caché. Los 162 paquetes comprimidos ocupan 27.639.378 bytes. Para estudiar nuevas líneas sin conexión, descarga antes los paquetes correspondientes en **Descargas**. No se necesita una clave de Lichess.
