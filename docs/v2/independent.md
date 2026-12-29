# Revisión independiente de Tempofoil 2.0 y 2.1

Primera pasada sobre la rama `feature/tempofoil-v2-analysis-coach`, con cambios locales sobre `4592f1a`. Esta revisión separa el comportamiento de los módulos, la interacción en Chromium y la verificación de producción. Todas las partidas y cuentas utilizadas son sintéticas.

## Hallazgos reproducidos y corregidos

| Riesgo | Reproducción | Verificación tras la corrección |
| --- | --- | --- |
| Pérdida de una partida al importar | Dos partidas con idénticos jugadores, fecha y movimientos con dos enlaces distintos en el encabezado `Site`. Se repite luego la primera. | Persisten dos identidades al importar y al migrar. |
| Comparar otra variante | Solicitar d4 y devolver desde un motor simulado una respuesta para Cf3 sobre la misma posición. | Se rechaza la comparación. |
| Copia inmediata considerada independiente | Resolver con guía, restaurar el perfil y repetir al segundo en modo recuerdo. | El intento consta como asistido, con cero puntos. |
| Ayuda olvidada en una transposición | Mostrar la solución y conservar el mismo tablero y derechos con otros contadores de jugada. | La ayuda sigue ligada a la misma posición hasta que expira el plazo. |

Las cuatro regresiones fallaron antes del ajuste y pasaron después. Otras tres pruebas comprueban que cancelar una búsqueda deja el intento intacto, que un cuarto mate válido de negras se admite sin buscar y que una pausa descarta una continuación ilegal o de otro historial, etapa o configuración. Las pruebas de respuestas tardías y cancelación sustituyen la búsqueda. La legalidad se comprueba con chess.js. La recuperación unitaria usa una copia de sesión simulada.

## Cobertura de esta pasada

| Caso | Evidencia examinada |
| --- | --- |
| A y B | Cola compartida de importaciones, espera acotada, reconciliación de un PGN con la copia del proveedor, selección de bando ambiguo y conservación de notas. |
| C y D | Contacto de la dama, defensa del alfil y ausencia de escape tras Dxf7#. Variantes legales, finales y mates alternativos en ambos colores. |
| E | Prueba de desvío en la jugada 17 para ambos colores sobre el paquete de la Italiana. |
| F | Práctica asistida, posterior recuerdo independiente, fecha de repaso y conservación de la tarjeta. |
| G | Selección de la evaluación más sólida por decisión, descarte de datos incompatibles, interrupción y recuperación. |
| H | Migración de perfiles sintéticos con anotaciones y perspectiva manual. La actualización de una instalación de producción requiere su propia verificación. |

Ejecuté 73 pruebas de los seis módulos indicados abajo y las siete pruebas independientes. Los 80 casos pasaron. Los números corresponden a pruebas de software, no a una revisión humana de todas las explicaciones.

```sh
npx vitest run test/analysis-v2.test.ts test/exercise-v2.test.ts test/sync-v2.test.ts test/position-coach.test.ts test/opening-v2.test.ts test/coach-motifs.test.ts --maxWorkers=1
npx vitest run test/independent-v2.test.ts
```

## Chromium local

Pasaron tres escenarios en 46,0 segundos con un solo navegador sobre la compilación local disponible durante la inspección. Dos pestañas compartieron una consulta simultánea y conservaron una copia por partida. El PGN importado antes de la publicación conservó identificador, notas y análisis. Una avería simulada al iniciar el trabajador permitió comprobar que el motor WebAssembly real retomaba el análisis tras pasar a segundo plano y recargar. La compilación de esta pasada es anterior a las últimas cuatro correcciones, comprobadas a nivel de módulo.

```sh
E2E_PORT=48631 E2E_WORKERS=1 npx playwright test --project=personal --output=output/v2/qa-tab-results e2e/provider-lifecycle.spec.ts e2e/automatic-analysis.spec.ts --grep='dos pestañas comparten|a foreground restart|un PGN guardado'
```

## Revisión de la integración

Volví a ejecutar las siete pruebas independientes junto con las seis suites de módulos ampliadas. Pasaron 87 de 87 casos en 10,85 segundos con un único trabajador. Incluyen una ayuda antigua malformada, el reconocimiento de una posición con otros contadores de jugada y la distinción entre enseñar e4 y pedir d4 en el mismo tablero.

En la primera comprobación conjunta de la copia limpia, la verificación con Stockfish de una amenaza de mate no superó la profundidad 12. Tras ampliar el tiempo de búsqueda para mate inminente, repetí la prueba específica con el motor real y pasó. Las siete pruebas independientes también volvieron a pasar contra la copia limpia. Este resultado corresponde a esas pruebas y no acredita por sí solo una ejecución completa de `npm run check`.

```sh
npx vitest run --maxWorkers=1 test/independent-v2.test.ts test/exercise-v2.test.ts test/analysis-v2.test.ts test/sync-v2.test.ts test/coach-motifs.test.ts test/position-coach.test.ts test/opening-v2.test.ts
npx vitest run --maxWorkers=1 test/engine.test.ts -t 'real NNUE game review'
```

### WebKit con interacción táctil a 390 × 844

Comprobé que existía `dist/sw.js` y serví la copia limpia en un puerto local aislado con almacenamiento temporal. En la versión `tempofoil-f95b6114ccf908` pasaron cuatro escenarios en cerca de un minuto. Las pruebas emplean el motor WebAssembly y el almacenamiento IndexedDB del navegador.

| Escenario | Resultado observado |
| --- | --- |
| `e2e/coach-v2.spec.ts`, cuatro mates | Dg7#, Dg8#, Dh6# y Dh5# fueron aceptados con una sola tarjeta FSRS. |
| `e2e/coach-v2.spec.ts`, entrenador | La vista inicial permitió descubrir el mate. Consultar la defensa mostró la dama en f7 y las flechas de defensa y amenaza. Jugué Dh4 como alternativa, consulté la respuesta, pausé la reproducción y regresé a la decisión original. Se conservó el resultado de tablas. |
| `e2e/game-learning-flow.spec.ts` | La vuelta al primer plano detectó una nueva partida simulada. Tras usar una pista y copiar el mate, se conservaron una sola tarjeta y la fecha prevista. Con once minutos de avance del reloj de prueba, el siguiente acierto independiente actualizó el repaso. La recarga conservó el historial. |
| `e2e/provider-lifecycle.spec.ts`, dos pestañas | Una consulta concurrente produjo una sola copia de la nueva partida. Las dos pestañas mostraron la misma biblioteca y compartieron el cambio de preferencia automática. |

En la compilación con el ajuste de estilos, `tempofoil-1d3bb7ca4d6bb4`, repetí además los dos escenarios de `e2e/coach-v2.spec.ts`. Pasaron ambos en 24,3 segundos.

La revisión visual detectó que el botón «Reproducir» dejaba su última letra en otra línea. Tras el ajuste de estilos, repetí la comparación de la misma posición en `tempofoil-1d3bb7ca4d6bb4`. La etiqueta ocupó una sola línea, con anchos de botón de 174, 244 y 284 píxeles a 320, 390 y 430 píxeles respectivamente. En los tres casos medí cero píxeles de desbordamiento horizontal. La [captura corregida de WebKit a 390 píxeles](img/despues/webkit-390-comparison.png) muestra el mate hipotético y el resultado de la partida original.

### Cancelación manual y recarga inmediata

Revisé el control de cancelación y ejecuté `npx vitest run test/analysis-v2.test.ts --maxWorkers=1`. Pasaron las seis pruebas. Una copia anterior a la cancelación quedó descartada incluso al reintroducirla antes de terminar el borrado. Otra revisión nueva de la misma partida sí pudo reanudarse. La prueba simula la interrupción del borrado mediante almacenamiento en memoria.

También reproduje un fallo al cancelar dos partidas distintas. Dupliqué la copia de sesión de A y compartí el almacenamiento local entre dos pestañas simuladas. Al cancelar A y luego B en la primera pestaña, la segunda volvía a aceptar la pausa antigua de A. Se corrigió conservando un marcador por partida, con hasta 100 partidas durante 24 horas.

Repetí el ensayo con el reloj fijo para que todos los cambios ocurrieran en el mismo milisegundo. La segunda pestaña recuperó una decisión antes de cancelar, cero después de cancelar A y cero después de cancelar B. Al guardar de nuevo A, pudo recuperar una decisión de la nueva revisión. Las seis pruebas de `analysis-v2` volvieron a pasar con la comprobación de las dos cancelaciones incluida. Las pestañas de este ensayo se simularon con almacenes de sesión separados en memoria.

## Límites

Los ensayos de importación usan respuestas simuladas. Esta pasada no mide el retraso de publicación real de Chess.com. Tampoco certifica una cuenta personal, una actualización instalada en un iPhone físico, una pérdida de alimentación durante una escritura o una publicación en producción. Los controles visuales de otros tamaños y navegadores y las pruebas de entrega se registran por separado.
