# Revisión de partidas en Tempofoil 1.4

## Recorrido

Una partida terminada sin informe ofrece analizar en el dispositivo. Si ya hay informe, la entrada general abre **Resumen** con jugadores, Elo disponible, resultado, ritmo del PGN, última apertura reconocida, gráfica, precisión, recuentos y práctica relacionada. Una apertura sin coincidencia no genera una recomendación inventada. Las aperturas y la notación del tablero siguen la posición seleccionada.

**Comenzar revisión** lleva a la mayor pérdida confirmada del jugador o a su primera decisión si no hay momentos clave. **Mis jugadas** recorre el color declarado en la partida. **Ambos jugadores** incluye al rival. El recorrido usa el color real de cada turno, incluso si el PGN comienza con negras. La gráfica, las flechas de teclado y la notación permiten navegar por cada media jugada. Un momento clave exige una pérdida de al menos cuatro puntos porcentuales y excluye jugadas forzadas e inciertas. Ese criterio de navegación puede incluir una jugada clasificada como buena.

La revisión habitual comienza antes de la decisión. **Reintentar** inicia el ejercicio a ciegas. **Ver mejor jugada** reconstruye la posición previa, señala la pieza con una flecha verde y deja avanzar la jugada legal. Con movimiento reducido se omite la espera y se respeta la preferencia del tablero. Se muestran la evaluación de partida, la evaluación tras cada opción y la respuesta rival si el motor proporcionó una continuación legal. **Volver a la partida** recupera la jugada registrada. La acción de solución del informe de errores abre directamente esa demostración. Recargar la dirección normalizada vuelve a la decisión sin solución.

La aplicación identifica la línea registrada y las continuaciones hipotéticas por separado. La vista de solución termina en la jugada propuesta. Las respuestas del PGN no se adjuntan a la hipótesis. El PGN original permanece intacto y se puede descargar por separado del PGN comentado y del análisis JSON. Las variantes exploradas pertenecen a la sesión.

## Cálculo

El motor local es Stockfish 19.0.2 Lite en un trabajador WebAssembly. Se conserva el clasificador propio `tempofoil-wdl/3`. Sus cifras son estimaciones dependientes de la búsqueda, sin equivalencia garantizada con calificaciones de otros productos.

- Las evaluaciones y los signos de mate usan la perspectiva de las blancas. El botón de la gráfica permite invertir solamente su lectura. Al ejecutar una jugada de mate se muestra el resultado terminal. Si mueve el bando que da mate, el contador de movimientos restantes disminuye en uno.
- El motor compara la línea principal y la jugada registrada en la misma raíz y a la mayor profundidad común. Si la jugada registrada está ausente, se busca por separado en esa raíz. La evaluación tras la jugada puede diferir del siguiente punto independiente de la gráfica.
- La puntuación esperada usa victorias más la mitad de tablas sobre el total WDL, con los colores ajustados a quien decide. Si falta WDL, se usa la aproximación logística `1 / (1 + exp(-cp / 210))` con centipeones desde su perspectiva. El mate se trata como victoria o derrota. La pérdida es la diferencia favorable a la mejor opción, acotada inferiormente por cero.
- La precisión de cada jugador es el promedio de `100 × exp(-pérdida_en_puntos / 18)` redondeado, sin forzadas ni inciertas. Cuando no quedan decisiones puntuables se muestra una raya.
- La tabla siguiente resume el orden ordinario. Las opciones equivalentes sin mate requieren una diferencia máxima de 40 centipeones y menos de dos puntos perdidos. Para un mate a favor se admiten otras victorias forzadas. En contra se exige igual distancia.

| Categoría | Pérdida en puntos porcentuales |
| --- | --- |
| Mejor jugada | Principal o equivalente verificada |
| Excelente | Menos de 2 |
| Buena | Desde 2 hasta antes de 5 |
| Imprecisión | Desde 5 hasta antes de 10 |
| Error | Desde 10 hasta antes de 20 |
| Error grave | Desde 20 |

La teoría de aperturas aporta contexto. Se marca **De libro** si la jugada está en el catálogo y pierde menos de cinco puntos, salvo una distinción más específica. Salir de la teoría por sí solo no penaliza. Una única jugada legal se etiqueta **Forzada**. Una evaluación insuficiente, contradictoria o sin confirmación de una pérdida relevante se etiqueta **Incierta** y no produce una solución entrenable. La interfaz usa una categoría principal por turno y conserva los campos históricos.

Las distinciones especiales requieren comprobación adicional, profundidad alcanzada de al menos ocho y una línea legal. **Brillante** exige un sacrificio significativo aceptado en la línea, compensación, otra candidata evaluada y una continuación concreta de jaque o mate. **Gran jugada** exige una principal crítica con al menos 15 puntos de ventaja sobre la siguiente opción. **Astuta** exige una amenaza táctica con respuestas defensivas que difieran al menos 15 puntos. **Omisión** exige una oportunidad decisiva con pérdida mínima de 20 puntos y evidencia de mate forzado o ganancia material. Los criterios exactos están en `src/domain/classification.ts`. Una búsqueda breve puede pasar por alto recursos.

## Análisis solicitado

**Comparar líneas** muestra candidatas verificadas de la posición actual. **Profundizar** solicita hasta tres variantes. El objetivo inicial es al menos profundidad 16 y 2,4 segundos de presupuesto, con tope de profundidad 22. La profundidad efectiva depende del dispositivo. Se prioriza una iteración común completa, se descartan profundidades menores de cinco, duplicados y secuencias con discrepancias de SAN, UCI o legalidad. Se muestra la pérdida relativa en puntos porcentuales para quien mueve. Las explicaciones proceden de la posición y de la continuación comprobada. Tocar una candidata inicia una rama interactiva.

El historial reversible forma parte de la búsqueda y de su clave de caché. Una posición terminal no inicia otra búsqueda. Cambiar de posición, cambiar de partida o cerrar la comparación cancela la búsqueda puntual. El análisis de una partida completa permite explorar entretanto, sin desplazar al usuario de la posición que seleccionó.

## Verificación reproducible

Desde la raíz del proyecto con dependencias y navegadores Playwright instalados, ejecutar cada comando por separado.

```sh
npm run typecheck
npx vitest run test/review14.test.ts test/analysis.test.ts test/classification.test.ts test/review-stage.test.ts test/engine.test.ts
npm run build
npx playwright test e2e/review14.spec.ts e2e/platform.spec.ts e2e/v04.spec.ts e2e/rc2.spec.ts e2e/chess.spec.ts e2e/learning.spec.ts e2e/redesign.spec.ts --grep 'before, played|actual final|completed demo|PGN|Analysis navigation|Next key|summary'
node scripts/engine-browser.mjs
node scripts/review14-visual.mjs
```

Las pruebas de reglas usan puntuaciones sintéticas explícitas. La integración y los recorridos ejecutan el motor distribuido en partidas de prueba. El barrido visual crea un servidor temporal local, recorre Chromium y WebKit, español e inglés, ambos temas y orientaciones del tablero, diez tamaños y texto al 150 % en tres anchuras. Escribe capturas y mediciones en `output/v14/review`. Verifica desbordamiento horizontal, separación entre mensaje y acciones, y acceso al tablero y acciones a 390 × 844. La comprobación en navegador no acredita una prueba en un iPhone físico.

### Resultados locales de la revisión 1.4.0-rc.1

Se usó una copia aislada con la compilación de producción, almacenamiento temporal y partidas sintéticas. TypeScript y el análisis estático de los módulos de revisión pasaron. Las cinco suites de reglas, clasificación y motor sumaron **41 pruebas correctas**. Pasaron **9 recorridos Playwright** seleccionados, incluida la búsqueda de tres candidatas con el motor real, la cancelación de búsquedas, la descarga del informe y el retorno a la partida tras un ejercicio sin conexión.

En la partida `1. e4 e5 2. Bc4 Nc6 3. Qh5 Nf6 4. Qd1`, el PGN conservó su último movimiento. La revisión identificó la omisión, señaló la dama en h5 y mostró `Qxf7#` al solicitar la solución. La explicación señala el apoyo desde c4. Antes del reintento no había flecha, marca ni recomendación en el ejercicio.

| Medición en español a 390 × 844, píxeles CSS | Antes | Después |
| --- | --- | --- |
| Tablero, coordenadas verticales | 66–402 | 66–402 |
| Texto de orientación | 767–807 | 462–502 |
| Acción para practicar | 813–857 | 508–552 |
| Acceso directo a la mejor jugada junto al reintento | Ausente | 508–552 |

Chromium y WebKit coincidieron en esas posiciones redondeadas. La barra inferior empezaba en 784. Las dos acciones y el mensaje quedaron accesibles sin desplazar la página. El barrido automatizado produjo **208 mediciones** y ninguna incidencia según los criterios indicados. Las capturas de antes y después y el archivo `matrix.json` se guardaron localmente en `output/v14/review`.

En una ejecución independiente de la partida de cuatro medias jugadas `1. f3 e5 2. g4 Qh4#`, el análisis rápido y la interfaz tardaron 214 ms en frío y 62 ms en caché con Chromium 161.0.8219.4. Con WebKit 27.2 fueron 208 ms y 23 ms. Son observaciones de esa partida breve, con servidor local y equipo de desarrollo. No estiman el tiempo de procesar cien partidas ni el rendimiento de un teléfono.

## Aplicación 1.5 a 1.8

El panel de preguntas consume la posición previa, el turno, la secuencia legal, SAN, UCI, la evaluación desde las blancas, profundidad y hasta tres candidatas. Los cambios de variante descartan una respuesta pendiente. La práctica no revela el entrenador durante el intento a ciegas. El tablero hipotético usa un estado separado y permite volver a la partida sin modificar el PGN. Una práctica de simulador inacabada conserva el resultado abierto y se revisa en una sesión temporal ajena a la estadística personal.

Para distinguir recurrencias, la clave une la posición legal normalizada con la jugada realmente registrada. Se cuenta una vez por partida distinta. Una omisión de mate con Dd1 y otra con De2 desde la misma posición son decisiones diferentes. Los patrones temáticos devueltos por un proveedor educativo se muestran separadamente en la Academia. La ausencia de una respuesta del proveedor no cambia la clasificación de Stockfish. [Pruebas finales](V18-DELIVERY.md).
