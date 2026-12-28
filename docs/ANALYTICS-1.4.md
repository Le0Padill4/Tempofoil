# Informe de aperturas y aprendizaje en 1.4

En **Partidas → Ver mi informe** aparecen las elecciones propias, las del rival, los errores frecuentes y la práctica sugerida. Al abrir una elección se ven el tamaño de la muestra filtrada, el porcentaje de aparición, las victorias, las tablas, las derrotas, la precisión disponible, las respuestas y una partida de referencia. La sugerencia distingue el repertorio del jugador, el cálculo del motor y una opción de libro. La salida del catálogo por sí sola no indica que la jugada sea mala.

## Atribución y denominadores

El informe selecciona por defecto las 100 partidas más recientes. Para ordenar usa el fin registrado si es coherente y, en su ausencia, la fecha de la partida. Los filtros de fecha siguen usando la fecha original. La transferencia al juego real es más estricta y exige que el inicio fiable sea posterior al entrenamiento. Cada perfil conserva su perspectiva. Un mismo identificador cuenta una vez dentro de la muestra.

Cada nombre se atribuye al bando que alcanza esa posición por primera vez. Por cada bando se cuenta la última familia nueva que introdujo en la partida. Las decisiones de variante se suman por separado y pueden superponerse. Después de 1.e4 c5, las negras introdujeron la Siciliana. Tras 1.e4 c6 2.d4 d5 3.e5, las negras eligieron la Caro-Kann y las blancas la variante del avance. Se reconoce también 1.d4 d5 2.e4 c6 3.e5. Las primeras jugadas reales se agrupan por posición incluso cuando carecen de una etiqueta nueva. Las respuestas se dividen por las partidas donde hubo respuesta.

La puntuación asigna un punto por victoria y medio por tablas. Los resultados describen la muestra, sin inferir que una apertura causó un resultado. La precisión abarca las decisiones evaluables de los primeros veinte medios movimientos. La media tras la décima jugada negra excluye mates y evaluaciones ausentes o por debajo de profundidad cinco.

- Se comparan grupos de cinco o más partidas. Una puntuación inferior al 40 % llama la atención sobre una línea o una respuesta rival.
- Una decisión fiable requiere cinco evaluaciones no forzadas de profundidad mínima seis y al menos un 80 % de jugadas buenas u óptimas. Una línea sólida requiere además un 60 % de puntuación. Una línea personal solo se destaca con el mismo color y secuencia completa de la rama guardada, cinco partidas evaluables y al menos el 80 % sin errores en esa secuencia.
- Las pérdidas tempranas destacadas requieren al menos dos partidas y un 40 % de la muestra evaluada con una caída de diez o más puntos esperados en una decisión desde la apertura estudiada hasta la jugada diez.
- La tendencia se muestra al poder dividir cronológicamente las partidas fechadas en dos períodos con al menos cinco casos por período y sin empates de fecha en el corte. Se excluyen fechas en conflicto. Los dos denominadores se muestran por separado.
- El intervalo programado por FSRS se distingue del recuerdo observado. Destacar una decisión retenida a catorce días requiere dos respuestas independientes separadas por al menos catorce días, la segunda al vencer el repaso y una tarjeta de solución única. Un fallo posterior o la ayuda interrumpen esa evidencia. El informe de 24 horas y siete días distingue decisiones nuevas, aciertos asistidos, respuestas independientes, correcciones, repasos y aplicación a partidas.

## Repeticiones y evidencia

La clave compartida de error exacto se construye con el tablero, el turno, los derechos de enroque, la captura al paso legal y la jugada SAN canónica registrada. Se ignoran los relojes de FEN. Se exige una jugada del jugador, profundidad mínima seis, al menos cinco puntos de pérdida esperada, evaluación concluyente y una solución distinta. Dos partidas diferentes deben contener la misma jugada desde la misma posición. Dos decisiones equivocadas con una misma solución generan ejercicios compatibles, pero conservan identidades de error distintas.

Los temas requieren al menos dos partidas y dos posiciones diferentes, nueva verificación de Stockfish a profundidad mínima ocho, ambas continuaciones legales y pérdida de cinco puntos esperados o más calculada desde la misma raíz. Se examinan hasta seis medios movimientos por continuación. La pérdida de pieza, la amenaza ignorada, el ataque doble y el cambio desfavorable exigen un déficit material neto de al menos dos peones en esa línea. Las recapturas en la misma casilla se estudian como cambios. Las etiquetas estratégicas exigen además una pérdida de diez puntos, una alternativa con al menos 45 puntos esperados y una decisión tranquila fuera de libro y sin jaque previo. Son observaciones sobre las líneas analizadas. No establecen lo que el jugador pensaba ni garantizan el resultado de toda variante posible.

| Tema | Evidencia buscada | Caso que se descarta |
| --- | --- | --- |
| Pieza indefensa | El rival captura de inmediato una pieza mayor o menor sin ataque sobre la casilla resultante | Hay posibilidad geométrica de recaptura |
| Mate omitido | Evaluación de mate a favor y continuación legal que termina en mate del jugador | Falta el mate en la continuación disponible |
| Amenaza sin respuesta | La captura anterior ya era posible por la misma pieza sobre el mismo objetivo antes de mover | La pieza capturada acaba de desplazarse allí |
| Ataque doble | La réplica ataca dos piezas no peones y el mismo atacante captura una de ellas en su turno siguiente | No consta la captura |
| Clavada | La mejor línea alinea una pieza rival y su rey detrás de ella | La pieza posterior no es el rey |
| Enfilada | La línea recomendada alinea una pieza rival más valiosa delante de otra menos valiosa | La pieza delantera vale igual o menos |
| Dama prematura | Sale de origen, una pieza menor rival se desarrolla atacándola y debe volver a moverse. El motor prefiere desarrollar | Es jaque, captura, teoría o ataque inmediato a otra pieza |
| Enroque retrasado | El motor recomienda enroque legal sin jaques inmediatos disponibles. La jugada real sí permite jaque en la línea | La posición tras enrocar permite jaque o tiene evaluación insuficiente |
| Pieza repetida | Se vuelve a mover la misma pieza menor sin estar atacada cuando el motor prefiere desarrollar otra | Hay jaque, amenaza sobre la pieza o jugada forzada |
| Centro | El rival ocupa de inmediato con un peón la casilla central que el motor proponía ocupar | Se disputan casillas diferentes |
| Desarrollo | Alternativa de desarrollo en vez de la salida de dama, la repetición descrita o un avance lateral seguido de desarrollo rival | No existe desarrollo concreto en la alternativa |
| Peón inseguro | Avance tranquilo seguido de jaque, ausente en la primera respuesta a la alternativa | La continuación alternativa también permite ese jaque en la línea principal |
| Seguridad del rey | El rival da mate en una | La réplica solo es jaque |
| Táctica ganadora | Mate, clavada, enfilada, doble ataque o captura de pieza con al menos 90 puntos esperados. La decisión cae por debajo de 75 | Solo hay una pequeña ventaja |
| Cambio desfavorable | Captura y recaptura en una misma casilla a cambio de una pieza más valiosa | Intercambio de igual valor |
| Alternativa teórica | Desvío evaluado cuando la mejor jugada estaba en el catálogo. Se agrupa por la familia alcanzada antes del error | La jugada también era de libro o la familia aún no se había alcanzado |

Cada patrón muestra un ejemplo por partida. Se prioriza la pérdida mayor y se conserva una posición diferente si hace falta para demostrar la variedad. El impacto es la media de puntos esperados perdidos en esos ejemplos. Los temas pueden coincidir. La práctica parte del tablero anterior a la decisión sin mostrar la respuesta. La acción explícita **Ver mejor jugada** abre la solución y la recarga vuelve a la posición inicial de ese ejercicio. El historial original permanece separado de las líneas del motor.

## Pruebas reproducibles

Desde la raíz del proyecto, con dependencias y navegadores instalados.

```sh
npx vitest run test/{opening-report,error-patterns,personal-stats,trends,recurring-errors,transfer,plan-evidence,personal-tactics,personal-coach,import-insights}.test.ts
npm run build
npx playwright test e2e/personal-insights.spec.ts e2e/personal-coach.spec.ts
npx playwright test e2e/personal-insights.spec.ts --browser=webkit
node scripts/analytics14-visual.mjs
TEMPO_BUILD=/ruta/a/la/build-1.3 node scripts/analytics14-visual.mjs --before
```

La referencia es la compilación local aislada de 1.3 en `9a37af0`. El directorio indicado con `TEMPO_BUILD` debe contener `server/index.mjs`, sus dependencias y `dist`. El script guarda capturas y medidas en `output/v14/analytics`. Se importaron dos partidas PGN sintéticas diferentes con la misma omisión de mate y se esperó hasta completar ambos análisis de Stockfish local. Las coordenadas corresponden al borde superior del texto en píxeles CSS con el informe cerrado y una ventana táctil de 390 × 844.

| Navegador y versión | Lo que juego | Lo que me juegan | Errores frecuentes | Práctica | Altura del documento |
| --- | ---: | ---: | ---: | ---: | ---: |
| Chromium 1.3 | 1994 | 2165 | 3164 | 1235 | 4408 |
| Chromium 1.4 | 163 | 235 | 307 | 399 | 2916 |
| WebKit 1.3 | 1995 | 2166 | 3165 | 1236 | 4410 |
| WebKit 1.4 | 164 | 236 | 308 | 399 | 2919 |

Los ejemplos de geometría y umbrales en Vitest usan posiciones legales y puntuaciones controladas. La regresión de identidad fallaba antes del cambio con Qd1 y Qe2. La selección independiente de 102 PGN conserva los últimos 100 con 47 Sicilianas enfrentadas, 22 Sicilianas propias y 31 Caro-Kann propias. La prueba de navegador usa el motor real para dos omisiones de Qxf7#, verifica el PGN antes y después en IndexedDB y compara el reintento con la solución explícita. El archivo de Chess.com en la prueba de cien partidas está interceptado por Playwright. Las pruebas de WebKit son de navegador automatizado y no acreditan un iPhone físico.
