# Verificación independiente de RC2

Repetí las pruebas en copias temporales de RC1 (`1533ce6166557b670dbe53b48811ea2f9d763fff`) y del árbol de trabajo de RC2 con las mismas dependencias. Usé Chromium, el motor local, una base SQLite temporal y perfiles ficticios. Las respuestas de los proveedores proceden de archivos de prueba. Ninguna cuenta externa intervino en el ensayo.

| Caso | Observación en RC1 | Resultado en RC2 |
| --- | --- | --- |
| 1. Tarjetas | 1.e4 y 1.d4 dejaban una sola tarjeta. | Se recuperan dos objetivos. También se separan …c5 y …e5 tras 1.e4. Una táctica equivalente por transposición conserva una sola identidad. Una tarjeta antigua se asigna una vez y se conservan los puntos históricos. |
| 2. Acta y cálculo | En el empate que termina con 4.Qd1, el panel añadía Nxe4 Nc3 Nf6 Nd5 d6 a la partida. | El acta acaba en Qd1. La respuesta y la recomendación Qxf7# aparecen como hipótesis. Tras explorar la solución se regresa a la jugada grabada. |
| 3. Reintento | Combinar la respuesta ya resuelta con el fallo anterior lanzaba `reviewConflict`. | Dos resoluciones distintas conservan la primera fecha de éxito, el fallo, la tarjeta y los XP. Diez ciclos de serialización y aplicación del parche en cada dirección conservaron un solo intento. Cambiar la nota original aún provoca conflicto. |
| 4. Enlaces | Al tocar 3.Bc4 se abría 3…Nf6. | Se abre la decisión 4 contando desde cero. Tras recargar se vuelve al informe original. Un enlace directo posterior vuelve a Partidas. |
| 5. Tiempo | La pausa de 40 segundos desaparecía al recargar. | Un presupuesto de 60 s conserva pausa, pista y 40 s. Los 90 s siguientes en pausa quedan excluidos. Tras reanudar, el vencimiento permite acabar la posición y sobrevive a otra recarga. |
| 6. Perspectiva | La muestra de negras perdía la partida compartida. | Ana y Bea muestran colores, rival y resultado propios. Tras 20 cambios de perfil y restauraciones JSON persisten un registro y dos perspectivas. Se probó la desconexión. |
| 7. Fechas | Una partida de 08:00 a 10:00 contaba como aplicación de la práctica de las 09:00. | El solapamiento, una hora idéntica o un inicio desconocido quedan fuera. Un comienzo acreditado a las 09:00:01 sí cuenta. Dos inicios explícitos incompatibles tampoco acreditan transferencia. |

## Casos adicionales encontrados y corregidos

- Si el acta seguía con 4…Nxe4, al previsualizar la solución se mezclaban 4.Qxf7# y 4…Nxe4. Tras corregirlo comprobé que la tira y la notación terminaban en el mate. El acta permaneció intacta.
- Tras entrar por transferencia y volver a práctica, un enlace directo a la misma URL conservaba el informe previo. Repetí la navegación y verifiqué el retorno a Partidas.
- Un PGN con StartTime 08:00 UTC y UTCTime 09:59 del mismo día produjo una aplicación falsa. El mismo caso volvió a ejecutarse con la corrección y devolvió cero.
- A 390 × 844 px, en español, con notación española seleccionada y entrada táctil emulada, comprobé que las partidas terminadas en 2…Dh4#, 4.Dd1 con resultado 0-1 y 1…e5 con tablas conservaban exactamente la última jugada. La notación internacional es una preferencia independiente del idioma.

## Pruebas repetibles

En una copia limpia con dependencias instaladas y Chromium disponible, estos grupos de RC2 pasaron con 46 pruebas de Vitest y cinco de navegador. Los recuentos corresponden al árbol revisado en esta fase. Las pruebas nuevas pueden ampliarlos.

```sh
npx vitest run test/rc2* test/sync.test.ts test/transfer.test.ts test/providers.test.ts test/backup.test.ts test/account.test.mjs
npm run build
E2E_PORT=5146 npx playwright test e2e/rc2*.spec.ts
```

También pasaron las cuatro comprobaciones complementarias de `v02` y `v04` y las 17 de la muestra de estabilidad siguiente. Un primer cierre de Chromium falló al compartir la carpeta de trazas con otra ejecución. Los dos recorridos de `v1-journey` se repitieron con una carpeta independiente y pasaron. Los experimentos adicionales descritos arriba no se suman a las cifras de las suites. Los registros locales de la revisión quedaron en `output/v13/research/qa/`.

```sh
E2E_PORT=5142 npx playwright test e2e/v02.spec.ts e2e/v04.spec.ts
E2E_PORT=5142 npx playwright test e2e/v08-*.spec.ts e2e/pwa-update.spec.ts e2e/board.spec.ts e2e/v1-journey.spec.ts
```

## Límites para Stable

La muestra cubre teclado, tacto emulado, promociones de ambos colores, pausa y reanudación de un lote simulado de 100 partidas, actualización y descarga incompleta de la PWA, almacenamiento sin conexión, fallo de escritura en IndexedDB y sincronización con revocación. No certifica suspensión del sistema operativo en un iPhone físico, cierre forzado durante una escritura, proveedores en vivo ni persistencia de un despliegue remoto. El reloj guarda puntos de control cada diez segundos y al recibir eventos del ciclo de vida. Un cierre sin aviso puede perder el último intervalo pendiente. Conservar un respaldo anterior a la migración para volver a RC1.
