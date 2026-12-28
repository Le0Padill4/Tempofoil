# Revisión de uso de Tempofoil 1.3

Se compilaron copias de desarrollo aisladas. El servidor se ejecutó en la interfaz local y las cuentas de prueba usaron SQLite en memoria. Se crearon perfiles sintéticos en navegadores nuevos. Esta revisión cubre la integración del taller y del intercambio de repertorios, que también implementó su revisor. [La revisión de datos](QA-V13-DATA.md) documenta las comprobaciones cruzadas de otro agente.

## Recorridos

| Perspectiva | Acción y resultado comprobado |
| --- | --- |
| Principiante | En WebKit con interfaz en español se eligió «No sé mi Elo» y se continuó como invitado. Al jugar el alfil de f1 a b5, la corrección reconoció la Española como variante legal y explicó la diferencia en el control de d5. Al jugar a c4 se aceptó la Italiana. |
| Elo 1200 | Con archivos mensuales simulados en la interfaz pública, el cliente seleccionó las 100 partidas elegibles más recientes, conservó la pausa tras recargar y completó 400 medias jugadas. En otro conjunto sintético, el entrenador mostró tres prioridades y abrió el reintento de mate antes de la jugada errónea. Stockfish local ejecutó el análisis. |
| Avanzado | Un invitado de 2100 resolvió la primera decisión y avanzó a la siguiente. También se probaron el contraste con Stockfish, el guardado de la decisión original, el examen de dominio interrumpido por una recarga y las respuestas alternativas válidas. |
| Usuario de RC1 | Se compiló el código de `1f8d551` y se actualizó la instalación local desde Ajustes con una segunda compilación de 1.3. Se conservaron Elo, línea, nota, vencimiento FSRS, 10 XP y la posición 2 de 5 del entrenamiento. La línea siguió disponible para compartir tras reiniciar sin conexión. |
| Móvil | WebKit a 390 × 844, controles táctiles y movimiento reducido. Tras el sacrificio de alfil en f7 se esperó la respuesta del rey, se giró a 844 × 390 y se completó el mate con el caballo en d5. Volver a vertical conservó el resultado. |
| Conexión limitada | Con el recurso de la PWA ya instalado, se desconectó Chromium y se recargó la aplicación. Se abrió el taller, se resolvió la decisión italiana, se completó la práctica de memoria tras otro reinicio y se comprobó un acierto de un intento en Tendencias. También se verificó la descarga opcional del motor y una respuesta local sin red. |
| Solo teclado | En Chromium y Firefox se eligió 2100, se continuó sin cuenta y se movió el alfil de f1 a c4 con tabulación, flechas, Intro y espacio, sin enfocar la casilla por código. Se avanzó al segundo ejercicio. El botón de Elo recibió un contorno de 3 px en Chromium. |
| Dos dispositivos simulados | Dos contextos independientes sincronizaron Elo y ritmo tras un cambio sin red. Dos valores incompatibles del mismo campo pausaron la sincronización sin perder el valor local. Se verificó la salida de la cuenta. |

## Defecto corregido

En la práctica diaria en español, la misma jugada figuraba como `Bb5` en el aviso y `Ab5` en la corrección. El marcador, el historial, el contraste posicional, los jaques, las capturas y la comparación del motor usan ahora la misma convención. La práctica diaria usa notación internacional por defecto y admite la preferencia de notación española. Los cursos localizados conservan el idioma de enseñanza. Se repitió el caso con las dos preferencias, incluyendo una captura de caballo, y con los cursos para ambos colores.

## Intercambio de repertorios

En Chromium y Firefox se verificó que la vista previa no enviaba la línea al servidor. La anotación privada quedó fuera del cuerpo publicado y del PGN descargado sin conexión. El invitado vio el comentario público y la flecha, importó una copia y evitó duplicarla. La dirección mostró la segunda versión antes de ser revocada. Tras la revocación se bloqueó la lectura externa y la copia importada continuó disponible. La prueba se ejecutó contra el servidor local.

## Alcance medido

- En la integración `tempofoil-7a515e92dd9fb3` pasaron dos grupos de Chromium de 34 y 11 casos, 7 recorridos en Firefox y 43 pruebas de almacenamiento, copia, memoria, cuentas y sincronización. Con Stockfish en búsqueda, los 20 intervalos entre clic y siguiente cuadro estuvieron entre 1,8 y 32,6 ms. Es una medición de laboratorio de ese recorrido.
- Se generaron 18 capturas de acceso, Hoy y taller en ambos temas con Chromium y WebKit. Se comprobaron automáticamente los límites del tablero y se inspeccionó visualmente una muestra a 320 y 390 px. Las 12 vistas de Chromium pasaron el análisis automático de axe. Otras 13 rutas a 320 px no mostraron infracciones con las reglas WCAG 2.0 y 2.1 A/AA activas. Se aumentó el tamaño de fuente raíz al 200 % en 12 rutas a 390 px y se comprobó el ancho de página y los límites horizontales de los botones.
- La integración corregida `tempofoil-3c9ba569125191` superó 23 casos de cursos, secuencias, variantes y correcciones, 2 de notación, 5 recorridos complementarios y 5 pruebas unitarias del contraste. Varios casos se repitieron entre compilaciones. Los identificadores corresponden a los recursos locales de la PWA.
- Para el ensayo de actualización se sirvieron sucesivamente `tempofoil-c56e3a926153a3` de RC1 y la integración corregida en el mismo origen de Chromium con el trabajador de servicio activo. Se compararon las exportaciones JSON antes y después de pulsar Actualizar y se comprobó el perfil sin red. La clave de memoria de la posición inicial de la Italiana pasó a incluir la decisión `Bc4`.
- Las dimensiones y los gestos son emulados. Quedan fuera de esta comprobación un iPhone físico, VoiceOver, auditoría manual completa de WCAG, credenciales de terceros, tráfico real de usuarios y despliegues externos. A 320 × 568 se requiere desplazamiento vertical para leer la explicación del taller bajo el tablero.

## Repetición de las pruebas del repositorio

Con Node 24 y los navegadores de Playwright instalados, ejecutar desde la raíz del proyecto.

```sh
npm run build
node scripts/verify-design.mjs
npx playwright test e2e/daily-notation.spec.ts e2e/coach.spec.ts e2e/branches.spec.ts e2e/sequence.spec.ts e2e/shuffle.spec.ts e2e/white-courses.spec.ts e2e/black-courses.spec.ts e2e/v11-contrast.spec.ts
npx playwright test e2e/share.spec.ts e2e/workshop.spec.ts --browser firefox
npx playwright test e2e/v1-journey.spec.ts e2e/personal-coach.spec.ts e2e/auto-sync.spec.ts e2e/pwa-update.spec.ts e2e/v08-offline.spec.ts e2e/board.spec.ts
npx vitest run test/opening-feedback.test.ts test/shares.test.mjs test/rc2-memory.test.mjs test/backup.test.ts
```
