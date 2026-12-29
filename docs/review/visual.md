# Cambios de la experiencia de análisis

Misma partida artificial y perfiles de prueba, sin datos del usuario. La base fue `90af897`. Las vistas de teléfono son de WebKit a 390 × 844 y la de escritorio de Chromium a 1440 × 900. Antes del rediseño algunas funciones carecían de vista propia. En esos casos se capturó la sección más cercana del recorrido anterior. Por ejemplo, en rendimiento se muestra la precisión anterior. La posición de las barras de progreso varía al trabajar el motor.

| Pantalla | Antes | Ahora |
| --- | --- | --- |
| Inicio y última partida | [Original](antes/home.png) | [Actual](despues/home.png) |
| Vinculación de partidas | [Original](antes/sync.png) | [Actual](despues/sync.png) |
| Progreso del motor | [Original](antes/progress.png) | [Actual](despues/progress.png) |
| Resumen de partida | [Original](antes/report.png) | [Actual](despues/report.png) |
| Gráfica y cursor | [Original](antes/graph.png) | [Actual](despues/graph.png) |
| Clasificaciones | [Original](antes/classes.png) | [Actual](despues/classes.png) |
| Decisión crítica | [Original](antes/decision.png) | [Actual](despues/decision.png) |
| Explicación ampliada | [Original](antes/why.png) | [Actual](despues/why.png) |
| Comparación de variantes | [Original](antes/comparison.png) | [Actual](despues/comparison.png) |
| Reintento | [Original](antes/retry.png) | [Actual](despues/retry.png) |
| Rendimiento en el informe | [Original](antes/performance.png) | [Actual](despues/performance.png) |
| Entrenamiento de hoy | [Original](antes/exercises.png) | [Actual](despues/exercises.png) |
| Progreso personal | [Original](antes/dashboard.png) | [Actual](despues/dashboard.png) |
| Escritorio a 1440 × 900 | [Original](antes/desktop.png) | [Actual](despues/desktop.png) |

También se comprobó [el aviso de espera del archivo](despues/espera.png) y [una Caro-Kann con negras desde un PGN](despues/negras.png).

| Antes | Después |
| --- | --- |
| ![Inicio anterior](antes/home.png) | ![Última partida y plan](despues/home.png) |
| ![Reintento anterior](antes/retry.png) | ![Pregunta desde la posición previa](despues/retry.png) |

![Informe con tablero y explicación en paralelo](despues/desktop.png)

Las [mediciones anteriores](antes/results.json) y [actuales](despues/results.json) incluyen 146 capturas por versión. Se midieron 12 vistas en seis tamaños y dos motores, más el progreso en ambos motores a 390 × 844. Ningún caso registró desbordamiento horizontal del documento ni excepción de página. Esto no certifica accesibilidad universal ni el comportamiento de Safari en un iPhone físico. Las capturas de la matriz completa se generan localmente en `output/review/visual-before` y `output/review/visual-after`.
