# Cómo interpretar el informe personal

> Para la edición personal actual, consulta [sincronización, análisis por etapas y límites](review/README.md) y [métricas de rendimiento](review/performance.md). El texto que sigue documenta la versión anterior.

En **Mis partidas → Tendencias → Tus decisiones por fase y tiempo**, abre el informe después de analizar una partida terminada. El informe respeta los filtros de la pantalla. Lee los relojes y reconstruye las variantes solo cuando abres esta sección. Los ejemplos de demostración se excluyen. No hace falta conectar una cuenta.

## Muestra y confianza

Cada partida cuenta una vez. Solo se evalúan decisiones del estudiante con la jugada original comprobada, profundidad mínima 6, al menos una alternativa legal y valoración concluyente. Se muestra el número de decisiones a profundidad inferior a 12. Se consideran errores las imprecisiones y pérdidas mayores con una caída de al menos 5 puntos esperados sobre 100 y una solución diferente verificada. El resultado final de la partida no interviene en este criterio.

Cada grupo muestra errores sobre decisiones y partidas distintas. La precisión de Tempofoil se muestra a partir de diez decisiones de tres partidas como mínimo. El informe utiliza la misma media de `100 × exp(−pérdida / 18)` que la revisión. Una cifra alta de errores es una señal para investigar, especialmente si la muestra es pequeña.

La fase usa el clasificador del análisis. El final comienza al quedar como máximo 20 puntos de material sin peones ni reyes, sumados ambos bandos. En los demás casos las primeras 20 medias jugadas se consideran apertura y el resto medio juego. El ritmo estimado corresponde al tiempo base más cuarenta incrementos. Los ritmos por días o desconocidos se separan.

## Recurrencias y ejercicios

- Un error exacto exige la misma posición normalizada, el mismo turno y la misma jugada en al menos dos partidas. Una transposición puede producir esa coincidencia.
- Se identifica la última apertura alcanzada antes de decidir. Tiene prioridad la secuencia exacta del catálogo. Se acepta la posición equivalente por transposición. El denominador de una variante solo incluye partidas con alguna decisión evaluable en esa línea.
- Los motivos tácticos y estratégicos exigen dos partidas y dos posiciones distintas. Las continuaciones contrastadas se comprueban desde la posición real. La etiqueta de peones exige observar más peones aislados o doblados que antes y que con la alternativa. Otras señales incluyen una pieza recién movida que puede ser capturada, menos protección del rey o una captura en la segunda respuesta del adversario con déficit de material. Una coincidencia no demuestra por qué se equivocó el estudiante.
- **Practicar** genera hasta cinco ejercicios desde la posición inmediatamente anterior a cada decisión. Para no repetir una posición en la misma serie se conserva un ejercicio por posición, con prioridad para recurrencias, pérdidas grandes y repasos vencidos. La sesión conserva las pistas progresivas y el registro FSRS de la práctica habitual. **Estudiar** enlaza la lección correspondiente de la Academia cuando procede.
- Una aplicación posterior requiere una práctica terminada antes del inicio comprobado de otra partida, la misma posición y el mismo bando. Solo se cuenta una aparición por posición y partida. Las metas incompatibles se excluyen. Para repetir un error se exige además análisis de ambas decisiones y un error verificado en la original. Los dos denominadores pueden diferir.

## Relojes

Se admiten las centésimas de segundo de [Lichess](https://github.com/lichess-org/api/blob/96cb4b27d944fe006f2f9043a127c6af7901c4c9/doc/specs/tags/games/api-games-user-username.yaml) cuando el vector cubre toda la partida y los comentarios PGN `[%clk H:MM:SS.sss]` de la línea principal. Se conserva el PGN original. Las alternativas entre paréntesis y etiquetas incompletas no desplazan el reloj a otra jugada. Las lecturas conflictivas se descartan. Los perfiles antiguos siguen siendo válidos y pueden aprovechar comentarios existentes sin migración.

La lectura tras el movimiento anterior del **mismo jugador** aproxima el tiempo disponible antes de decidir. El primer turno de cada bando carece de esa lectura. Como umbral operativo se toma el menor de 30 segundos y el 10 % del tiempo inicial. El tiempo empleado se estima como reloj anterior más incremento menos reloj posterior. La mediana requiere tres pares válidos y se muestra su cobertura. Se excluyen controles desconocidos, por días o sin base positiva, aumentos imposibles del reloj y lecturas fuera del intervalo plausible. El redondeo, los créditos de tiempo y el retraso de la red pueden afectar las estimaciones.

## Verificación reproducible

```sh
npx vitest run test/learner-patterns.test.ts test/learner-clocks.test.mjs
npm run build
npx playwright test e2e/learner-patterns.spec.ts
```

Las pruebas de agrupación usan puntuaciones controladas y jugadas legales. La prueba móvil usa Chromium con pantalla simulada de 390 × 844 y Stockfish local. Importa un PGN construido para la prueba, recarga el informe y resuelve el mate omitido desde la posición original. No certifica un dispositivo físico.

La configuración de Playwright ejecuta las pruebas de compartir y cambio de sesión contra un segundo servidor local. El proyecto `archive` construye una copia temporal con `VITE_ARCHIVE_SERVICES=1` y una base de datos en memoria. El proyecto `personal` sigue sirviendo el directorio habitual `dist`. Las dos versiones verifican de forma independiente el acceso en una sesión temporal.
