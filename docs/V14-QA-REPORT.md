# Tempofoil 1.4.0-rc.1 · Informe de verificación

**Resultado.** Candidata para revisión local. Se validaron dos compilaciones con Node 24.14.0. La aplicación se probó con la configuración de producción en el equipo local. La instalación física en iOS, la operación en un servicio alojado, el acceso OAuth externo y la ejecución remota de CI quedan sin verificar.

[Galería de 12 comparaciones](v14/README.md) · [Auditoría de 1.3](V14-PRODUCT-AUDIT.md) · [Investigación](V14-COMPETITIVE-RESEARCH.md) · [Diseño](V14-DESIGN-SYSTEM.md) · [Estado y preparación para revisión](V14-IMPLEMENTATION-STATUS.md)

## Pruebas ejecutadas

| Control | Resultado |
| --- | --- |
| Instalación desde el índice de Git en un directorio limpio | npm ci, formato, lint, TypeScript, compilación y verificación de licencias, límites de capas, inventario, manifiesto y motor correctos. npm audit informó 0 vulnerabilidades. |
| Vitest 5.1.2 con consultas públicas habilitadas | 388/388 en 71 archivos. La ejecución normal sin red externa da 387 correctas y una omitida de manera explícita. |
| Chromium 161.0.8219.4 | 109/109 recorridos en dos minutos, con tres trabajadores. Incluyen datos sintéticos y respuestas de proveedores controladas. Las pruebas de importación pública se ejecutaron aparte. |
| WebKit 27.2 | 8/8 comprobaciones en la compilación Node y otras 8/8 en la de dispositivo, con perfil de iPhone 13. Incluyen toque, teclado, restauración, PGN y Stockfish sin red. |
| Regresión de actualización | 4/4 con las dos compilaciones reales, más 4/4 repitiendo el escenario habitual que cambia el identificador de caché. Estas últimas ya se incluyen en los 109 recorridos. |
| Presentación y accesibilidad | 1.116 estados, 558 por navegador, con 400 capturas y 67 inspecciones axe en Chromium. Cero incidencias en las reglas evaluadas. También se comprobaron 33 pantallas de aprendizaje, la demo española y 13 estados adicionales de dispositivo. [Criterios](V14-VISUAL.md). |
| Catálogo | 3.865 secuencias legales, 149 familias literales, 3.177 nombres, 500 códigos ECO, 8.801 prefijos y 7.983 posiciones. La comprobación de ambos idiomas recorrió 7.730 combinaciones de secuencia e idioma. [Método y cifras](V14-LEARNING-SYSTEM.md). |

La validación independiente de 25 líneas por volumen A–E cubrió 125 secuencias, 1.071 medias jugadas, 2.611 ejercicios, 57 líneas con transposición, 5 trampas, 2 mates y 10 advertencias. Verificó también las 62 notas nuevas. El muestreo contrasta legalidad, SAN, UCI, posición, idioma, opciones, objetivos y continuaciones. No supone aprobación por parte de un maestro. De los 8.801 prefijos, 229 tienen texto editorial como fuente principal, 7.740 una regla causal, 750 una regla geométrica y 82 una advertencia respaldada por motor. Ningún prefijo quedó sin fuente. La precisión didáctica de todas las explicaciones permanece abierta a revisión especializada.

## Diez escenarios de aceptación

| Prueba | Resultado observado |
| --- | --- |
| 1 · Invitado | Tras indicar 1200 y continuar como invitado se puede jugar la primera posición de la Italiana. |
| 2 · Volver | Un toque en Hoy recupera la posición y las ayudas. Una pausa explícita se conserva hasta pulsar Reanudar. |
| 3 · Cien partidas | En dos archivos simulados y desordenados se eligieron las 100 más recientes de 102. Salieron 64 partidas de e4 contra c5 y 36 de d4 contra d5. Antes quedaban 62 de las 64 de e4. |
| 4 · Dama en d1 | Dos partidas distintas terminan en 4.Dd1. Se cuenta la repetición, se conserva el PGN y al pedir ayuda se muestra Dxf7 mate desde la posición anterior. El reintento permanece oculto hasta jugar o pedir la solución. |
| 5 · Errores diferentes | Dd1 y De2 desde la misma posición dejaron de contar como el mismo error. Se comprueban bando, derechos de enroque, captura al paso legal, jugada canónica y partidas distintas. |
| 6 · Alfil | Ab5 se reconoce como alternativa española sin revelar Ac4. Al acertar se ilustra la diagonal c4–d5–e6–f7. |
| 7 · Informe móvil | A 390 × 844 los tres resúmenes empezaban en 1.994, 2.165 y 3.164 px en Chromium. Ahora empiezan en 163, 235 y 307 px. [Informe](ANALYTICS-1.4.md). |
| 8 · Revisión móvil | En el mismo tamaño el tablero ocupa 335 px de ancho. El consejo y las acciones se ven antes del borde inferior. El botón de reintento subió de 813 a 508 px. [Revisión](V14-GAME-ANALYSIS.md). |
| 9 · Sin red | Pistas, tiempo activo, pausa y posición sobreviven a la recarga. La descarga de motor se comprueba por separado. |
| 10 · RC2 | Se volvieron a probar objetivos independientes para e4 y d4, PGN frente a variantes, reintentos y sincronización sin duplicar XP, navegación exacta, temporizador, ambas perspectivas y transferencia solo a partidas iniciadas posteriormente con evidencia temporal. |

## Importaciones públicas y motor

- En navegador se probaron los dos servicios públicos. Se importaron 3 partidas por proveedor en el control de conectividad y hasta 20 por proveedor en dos recorridos completos adicionales. Ambos devolvieron 20. Se abrieron revisión, ejercicio y juego de origen. Los archivos de prueba con respuestas simuladas no forman parte de estas cifras.
- En una sesión aislada con un perfil público de Chess.com, la importación tardó 2,97 s. Stockfish 19 Lite analizó 100 partidas terminadas distintas y 6.726 medias jugadas. Hubo 6.709 clasificaciones y 17 movimientos sin etiqueta. El análisis completo tardó 111,60 s desde el inicio. A los 114,98 s se había recargado el perfil y reabierto el informe. Se conservaron las 100 revisiones y 386 posiciones programadas, con cero intentos de aprendizaje generados por la importación. En una ejecución previa el mismo lote tardó 149,55 s. No son tiempos garantizados en móvil.
- Las pruebas públicas usaron un perfil de prueba, sin importar la cuenta de Leonardo. El acceso por nombre público no acredita identidad. [Dependencias y proveedores](providers.md). La sincronización se probó con sesiones locales y datos sintéticos.

## PWA y rendimiento

La compilación con servidor produjo `tempofoil-2f151b68d2768b` con 188 recursos de inventario. La de dispositivo produjo `tempofoil-46db80915cdc2d` con 187. La prueba de actualización real partió de la compilación de 1.3 `tempofoil-c255a29eacfb9d` en el mismo origen local. Ajustes activó 1.4 con una recarga. Se conservaron el Elo de prueba 1463, el paso 2 de 6 de Londres y la última respuesta en d5. Tras desconectar la red, los archivos descargados del motor coincidían byte a byte. También se rechazó una actualización incompleta y se recuperó al reintentar.

Al cargar el historial en WebKit, una cuadrícula anidada en el formulario bloqueaba el toque más de cuatro segundos. La prueba aislada cambió solo la distribución. Con la corrección final los dos toques medidos fueron de 38 y 36 ms. Los límites de las pruebas originales se mantuvieron. Se reprodujo y corrigió además el salto de foco al volver desde la primera revisión por teclado.

Medición local de la ruta de invitado con el mismo guion, dos compilaciones consecutivas y cachés de navegador nuevas. LCP es el tiempo hasta renderizar el elemento principal. CLS mide el desplazamiento acumulado del diseño.

| Navegador y ancho | LCP 1.3 | LCP 1.4 | CLS 1.4 |
| --- | ---: | ---: | ---: |
| Chromium 390 | 384 ms | 388 ms | 0,000316 |
| Chromium 1440 | 388 ms | 388 ms | 0,000097 |
| WebKit 390 | 415 ms | 424 ms | Sin dato |
| WebKit 1440 | 398 ms | 405 ms | Sin dato |
| Firefox 390 | 476 ms | 482 ms | Sin dato |
| Firefox 1440 | 421 ms | 399 ms | Sin dato |

El JavaScript medido por Resource Timing en Chromium pasó de 715.605 a 724.663 bytes. El evento más largo observado en 1.4 duró 32 ms. No hay medición de INP de campo. Una corrida local por tamaño permite detectar problemas grandes, pero diferencias de pocos milisegundos no establecen una tendencia.

En la ejecución limpia de rendimiento, 500 partidas sintéticas con 30.000 medias jugadas tardaron 107 ms en procesarse en el trabajador y 84 ms en reabrirse. La evaluación rápida de prueba tardó 253 ms en frío y 13 ms reutilizando la caché. Con CPU ralentizada 4 veces, procesar 100 partidas llevó 114 ms y reabrirlas 222 ms. La prueba de integridad y cancelación pasó.

## Cómo repetir las comprobaciones

Desde la raíz de la aplicación, con Node 24.14.0, ejecuta estos comandos en un entorno de desarrollo. La prueba de Firefox requiere instalar ese navegador de Playwright.

```sh
npm ci
npx playwright install chromium webkit firefox
npm run check
npm run catalog:check
npm run coach:check
node scripts/independent-catalog.mjs
node scripts/verify-lesson-sample.mjs
npm run verify:v1
node scripts/verify-dossiers.mjs --check
npm run qa
node scripts/learning-visual.mjs dist v14
node scripts/v14-visual.mjs
node scripts/v13-lab.mjs
npm audit --audit-level=high
```

Para probar una actualización entre dos versiones, la ruta debe apuntar a la carpeta dist de una compilación anterior de confianza. La prueba usa un puerto efímero, sin modificar la instalación habitual.

```sh
PWA_PREVIOUS_DIST=/ruta/a/1.3/dist npx playwright test e2e/pwa-update.spec.ts
```

Opcionalmente, desde una copia separada, para evitar sustituir la compilación del servidor local, prueba la variante de dispositivo. El acceso a partidas públicas de esta configuración necesita el adaptador de archivo. Los recorridos siguientes usan invitado y datos de prueba.

```sh
VITE_DEVICE_DEMO=1 VITE_DIRECT_IMPORT=0 npm run build
node scripts/verify-release.mjs
node scripts/webkit.mjs
VISUAL_ONLY='chromium-guest|webkit-lesson' node scripts/v14-visual.mjs
```

Estas pruebas optativas consultan servicios externos. Para la última inicia antes el servidor Node con `PORT=5140 npm start` en otra terminal. Las capturas y trazas de consultas reales se excluyen del repositorio.

```sh
PUBLIC_SMOKE=1 npm test
PUBLIC_SMOKE=1 npx playwright test e2e/live.spec.ts --trace=off
PUBLIC_SMOKE=1 node scripts/public-history-smoke.mjs http://127.0.0.1:5140
```

Para evaluar una publicación todavía hay que comprobar los pasos físicos y operativos de la [lista de preparación](V14-IMPLEMENTATION-STATUS.md).
