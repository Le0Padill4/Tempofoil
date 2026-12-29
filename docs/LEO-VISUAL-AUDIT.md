# Auditoría visual independiente · corte de V1.6

Se extrajo `fdff34dd57664b1061d0f9bd52eb1377e21b86aa` en una carpeta temporal, con las dependencias instaladas y los archivos locales de Stockfish. `npm run build` produjo `7ce19c607cf06d`, con 201 recursos sin conexión. Se usaron perfiles desechables, servidor local y SQLite en memoria. Las evidencias locales de esta revisión están en `output/leo/visual16/`. Se excluyen de Git.

## Matriz del producto

`VISUAL_OUT="$PWD/output/leo/visual16" node scripts/v14-visual.mjs` registró **1.116 estados**, 558 por motor, **400 capturas** y **0 incidencias** según las reglas del guion. El detalle está en `report.json`. El ensayo incluyó Chromium y WebKit, español e inglés, tema claro con movimiento reducido y tema oscuro con movimiento normal, toque móvil y teclado de escritorio.

| Comprobación | Resultado observado |
| --- | --- |
| Ventanas en píxeles CSS | 320 × 568, 375 × 667, 390 × 844, 393 × 852, 430 × 932, 844 × 390, 768 × 1024, 1024 × 768, 1440 × 900 y 1920 × 1080 |
| 13 vistas en la matriz | 1.040 estados. Incluye inicio, preferencias, Elo, conexión, aprendizaje, ruta, práctica, partidas, progreso, aperturas, repertorio y dos estados del ejercicio diario |
| Invitado, lección y partida | 76 estados adicionales. La importación recibe respuestas sintéticas. El navegador ejecuta el importador, IndexedDB y Stockfish reales. La interceptación del proveedor desactiva el service worker solo en ese recorrido |
| Controles y tablero | Desbordamiento horizontal máximo de 0 px. Altura mínima observada de botones principales visibles de 44 px. Los 290 estados con tablero contenían 64 casillas dentro de sus límites. Esta medida no implica visibilidad completa en pantalla |
| Accesibilidad automatizada | 67 análisis de axe en Chromium sin infracciones detectadas en las reglas seleccionadas de WCAG A y AA hasta 2.2 |

En la muestra inspeccionada a 390 × 844, la elección de Elo 1200 y la entrada como invitado llevan a un tablero de 343 px. El reloj sigue a cero mientras se lee. Bb5 se acepta como alternativa y no descubre Bc4. La pausa, la reapertura sin red y la pista se recorrieron con el almacenamiento del navegador. Véanse `webkit-guest-390-daily.png` y `webkit-guest-390-alternative.png`.

En `webkit-review-390-review.png`, el tablero de 335 px, la explicación de 4.Qd1 y las acciones de reintento y mejor jugada caben en pantalla. El selector secundario «Mis jugadas» requiere desplazar la página para verlo entero. Se comunicó también una inconsistencia en este corte entre la notación del error recurrente en el plan (Dd1) y la revisión (Qd1) en el mismo perfil.

## Defecto corregido en pantallas pequeñas

En Chromium a 320 × 568, al forzar `:root { font-size: 200% !important }`, «Apertura italiana» quedaba recortada en una columna de 4,86 px de ancho y 592 px de alto. El tablero comenzaba en y = 690,50 px. Se corrigió la distribución en `src/ui/polish.css` para dar al título una línea completa cuando el tamaño de texto lo requiere. La lista de jugadas desplegable sigue disponible en lugar de la última jugada recortada junto al turno.

Se repitieron las pruebas específicas sobre una segunda compilación aislada, `9cf6ef718e1f41`, con el mismo código base y solo este cambio de estilos. En los ocho casos de Chromium y WebKit, ES y EN, con texto normal y al 200 %, las 64 casillas respondían a la comprobación de visibilidad. No hubo solapamientos entre progreso, título, reloj y tablero, ni desbordamiento horizontal. Con el texto ampliado el título español mide 230,19 px de ancho y el tablero comienza en y = 184,59 px. En tamaño normal empieza en y = 92 px.

| Evidencia local | Ruta relativa |
| --- | --- |
| Antes, español al 200 % | `safe/es-EC-320-large-start.png` |
| Después, español al 100 % y al 200 % | `after/chromium-es-EC-100.png`, `after/chromium-es-EC-200.png` |
| Después, inglés al 200 % | `after/webkit-en-US-200.png` |
| Medidas y prueba específica | `after/header.json`, `after/qa16-header.mjs` |

## Prueba complementaria y límites

Se adaptó una copia temporal de `scripts/design-access.mjs` para reconocer la alternativa Bb5, el foco del botón de pista y el primer botón de la fila de partida. La copia está en `safe/qa16-safe.mjs`. No se cambiaron los criterios de visibilidad. Los 72 estados por ejecución incluyen texto ampliado, ventanas estrechas e inserciones de zona segura simuladas en Chromium a 390 × 844 y 844 × 390.

De 14 avisos iniciales quedan 12 en la repetición. Se resolvieron los dos del tablero inicial al 200 %. Los restantes corresponden al requisito adicional de ver simultáneamente los seis botones de navegación en el primer encuadre del **Resumen** de partida con un nombre de rival sintético de 120 caracteres. El tablero sí muestra sus 64 casillas y se puede alcanzar la navegación al desplazar y recorrer con teclado. Consultar `safe/results.json`, `after/safe/results.json` y `after/safe/es-EC-390-safe-review.png`.

La matriz completa precede al ajuste. Después se repitieron los ocho casos específicos y los 72 estados complementarios. El tamaño de fuente CSS ampliado es una simulación. Quedan fuera de esta comprobación un iPhone físico, VoiceOver, proveedores reales, una comparación automática píxel por píxel y los cambios posteriores a este corte.

## Comprobación de cierre en 1.8 RC1

Se repitió la matriz principal sobre la compilación limpia de `9cbf5dc`. Se verificaron 1.116 estados en diez tamaños con Chromium y WebKit, con 400 capturas y sin incidencias según el guion. Los 67 análisis de axe tampoco detectaron infracciones en las reglas seleccionadas. El ensayo complementario con nombres largos de la sección anterior tiene otro criterio. Para alcanzar algunos controles secundarios puede hacer falta desplazar la vista. [Resultados](v18/verification.json) · [Galería](v18/index.html).
