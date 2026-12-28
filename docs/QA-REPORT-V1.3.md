# Verificación de Tempofoil 1.3

## 1.0 RC2

En RC1 se reprodujeron los 7 fallos antes de corregirlos. Dos aperturas conservaban una única tarjeta, Qd1 recibía una continuación ficticia, el reintento generaba conflicto, el reloj perdía los 40 segundos y la pausa, Bc4 abría Nf6, una partida importada desde ambos jugadores perdía la segunda perspectiva y una partida solapada contaba para transferencia. Los casos están en test/rc2*, e2e/rc2* y test/transfer.test.ts. La prueba de navegador usa una partida sintética y Stockfish real.

La primera integración pasó 287 pruebas automáticas, 16 escenarios Chromium y 32 vistas a 390 px sin hallazgos del guion, incluida la [revisión](v13/rc2.png). Se repitieron las pruebas específicas tras endurecer la detección de etiquetas de tiempo incompatibles. El registro posterior al mate se corta también en la tira de jugadas y en la notación. La rama no altera el PGN. El retorno usa el historial de la pestaña. Cada 10 segundos activos y en pausa, cambio de vista u ocultación se intenta persistir el tiempo. Un cierre abrupto puede perder el intervalo aún pendiente.

## Base 1.0

Revisión sobre un directorio temporal con npm ci. Se añadió una prueba de interrupción de un módulo bajo demanda con exportación del perfil y recuperación. El primer recorrido pasó 78/79. La única regresión se reprodujo desde Tendencias al volver a una partida a través del reintento. Durante esa vuelta el historial perdía el origen y devolvía al usuario a Partidas. Con el origen conservado pasaron las nueve pruebas dirigidas, las 293 estándar, las ocho comprobaciones WebKit y las 32 vistas de [móvil sin conexión](v13/stable.png). Ver también [revisión independiente](QA-RC2-INDEPENDENT.md).

El guion `node scripts/v13-lab.mjs [dist]` abre un perfil nuevo por navegador y tamaño, elige 1200 con teclado y continúa como invitado. En Chromium a 390 y 1440 px la primera vista de RC1 registró LCP 396 y 376 ms, antes de entrar al tablero. En la base estable fueron 380 y 384 ms. CLS por debajo de 0,001 y evento más largo de 24 ms o menos en Chromium. No hubo desborde ni excepciones en Chromium, WebKit o Firefox. Son muestras de laboratorio local. El evento más largo no acredita INP real. Presupuesto de referencia para la versión final de 2500 ms LCP, 0,1 CLS y 200 ms por interacción.

Se mantienen el motor local, su código fuente, licencia, avisos y verificación de hashes. Se probó la caché del motor desde una página nueva sin conexión. La aplicación comprueba los límites de exportación en servidor. Conservar una exportación privada antes de cambiar de cliente y servidor. Un perfil cercano al límite de almacenamiento requiere comprobar el tamaño de la versión actualizada. Las pruebas no otorgan certificación de accesibilidad, mediciones de batería o verificación en un iPhone físico.

Repetición completa con la corrección del historial en la compilación aislada de la base estable. Pasaron las 79 pruebas de Chromium en 1,3 minutos con tres procesos de prueba.

## 1.1 · Educación

Pasaron 303 pruebas estándar y las seis comprobaciones finales de entrenador, comparación y taller. También pasaron 31 escenarios Chromium del conjunto de lecciones, repeticiones y regresión. Las seis están incluidas en esa selección. Las nueve vistas de la herramienta learning-visual a 390 y 1440 px no presentaron desborde ni excepciones y los seis controles axe en Chromium no detectaron infracciones en esas vistas. Se inspeccionaron a mano [guía](v13/dossier.png), [comparación](v13/compare.png), [taller](v13/workshop.png) y [entrenador](v13/coach.png). El archivo HTTP de 100 partidas se simuló, la selección de prioridades y el cálculo de Stockfish fueron locales. LCP Chromium inicial de 384 ms en ambas anchuras.

El informe de lotes se reproduce con `node scripts/verify-dossiers.mjs --check` y queda en `output/v13/dossier-coverage.json`. 7.730 vistas ES/EN, 149 familias, 3.865 líneas y 7.983 posiciones. Se contaron 133 prefijos alcanzados por 121 notas específicas nuevas, 32 heredados, 82 advertencias y 8.554 por reglas. Total 8.801. Las fuentes se asignan por prioridad, por lo que la serie heredada aquí no se compara directamente con los 67 originales. Sin validación humana de las explicaciones. No se importan partidas reales en el material publicado.

## 1.2 · Ruta y práctica

316 pruebas estándar tras incorporar las evidencias de dominio. La primera pasada integral detectó dos defectos en 89 escenarios. La transición de texto reducía el contraste y un desplazamiento automático al pedir pistas movía el tablero en la Italiana. Se quitó el cambio de opacidad del texto y se limitó el margen de desplazamiento a elementos ajenos a las casillas y botones de respuesta. Las 15 comprobaciones afectadas y adyacentes pasaron después de la corrección. Otras 15 vistas de las rutas nuevas en WebKit y Chromium dieron cero hallazgos en el guion, incluidas diez comprobaciones axe. Ver [ruta en WebKit](v13/path.png) y [problema de dos decisiones](v13/tactics.png).

En revisión cruzada se añadió un caso de salida del repertorio en la jugada 11, se separaron rivales por plataforma y se descartó el nombre desconocido. La indicación de una respuesta fuera del árbol comunica su muestra antes de pasar al motor. La primera ejecución adicional en el puerto reservado 5060 fue rechazada por Chromium antes de navegar y se repitió en un puerto local apto.

La repetición final de los catorce recorridos afectados pasó en Chromium. Incluye las cinco decisiones del examen con recarga en la tercera, retorno a la ruta, cero decisiones prematuramente dominadas y partidas múltiples de Stockfish.

## 1.3 · Integración

En la primera prueba conjunta falló uno de 97 recorridos. El cambio de escala en el botón de ayuda podía desplazar el tablero 250 px al pasar de pista a solución. En el barrido visual cuatro vistas del repertorio mostraban 56 centros de casillas accesibles al abrir en apaisado. Se fijó la geometría del botón y se desplazó el enlace para compartir debajo del editor. Pasaron cuatro repeticiones seguidas de la Italiana y el conjunto de 100 recorridos de Chromium. Pasaron los ocho controles de WebKit. Las pruebas de denegación, desconexión y reintentos generan errores de red esperados.

El guion scripts/v1-visual.mjs comprobó 832 estados tras las correcciones, cero incidencias en los controles definidos y 32 ejecuciones de axe. Se midieron 32 estados, dos motores, once anchos de 320 a 1920 px y dos tamaños apaisados adicionales. Se conservan las capturas de 390 y 1440 y cualquier incidencia. Con ALL_SHOTS=1 se conservan todas. Ver [galería](v13/index.html), [revisión por usuario](QA-V13-REVIEW.md) y [verificación de datos](QA-V13-DATA.md). Los 27 estados adicionales de learning-visual incluyen 18 controles axe. La galería se verificó en sus 24 combinaciones de pantalla y tamaño y contiene 36 PNG originales.

El análisis de privacidad posterior añadió dos pruebas de aislamiento para impedir que el modo temporal use las sesiones de cuenta o la consulta pública del explorador. También se simularon las carreras de desconexión y los fallos remotos de revocación. Se verificó el formato alternativo del enroque de Lichess únicamente cuando chess.js acredita la legalidad. Las cifras de las diferentes pasadas se solapan y no se suman.

### Rendimiento de laboratorio

| Medición | RC1 | 1.3 integrada |
|---|---:|---:|
| Entrada gzip, kB |79,02|83,26|
| JS cargado en el recorrido Chromium, bytes|680131|715125|
| LCP 390 y 1440, ms |396 y 376|396 y 384|
| CLS 390 y 1440 |0,000174 y 0,000058|0,000174 y 0,000054|
| Evento más largo 390 y 1440, ms|24 y 24|24 y 24|
| 500 PGN sintéticos, parsear / ordenar / reabrir, ms|49 / 29 / 38|48 / 29 / 39|

Muestra de scripts/v13-lab.mjs y test/performance.mjs sobre la integración previa al último refuerzo de sesiones. No se corrigieron cifras por ruido de ejecución. La carga inicial creció. WebKit y Firefox completaron el recorrido con LCP de hasta 478 ms, sin desborde ni excepción. Para vigilar una regresión, repetir con Node 24 y los tres motores instalados, sin competir por CPU con otras suites. No se midieron INP de campo, gasto de batería ni accesibilidad en lectores de pantalla físicos.

Tras el refuerzo de la sesión pasaron 341 pruebas estándar, con una prueba opcional de red omitida. El nuevo escenario de recuperación esperaba una segunda entrada al modo temporal después de cambiar de sección. Se corrigió la navegación del guion manteniendo todas las comprobaciones de privacidad. Pasaron los nueve escenarios afectados, 18 vistas de diseño y las 27 vistas educativas. La verificación de la rama completa se registra por SHA en el PR.

### Correspondencia de los 25 recorridos de aceptación

| Recorridos | Casos de referencia | Datos y comprobación |
|---|---|---|
|1–3|v1-journey, personal-coach|Proveedor simulado, 100 partidas elegibles, elección propia, respuesta rival y tres prioridades cuando hay evidencia|
|4–6|branches, coach, v11-contrast, daily-notation|Decisiones distintas, corrección, pistas, idioma de la notación y alternativas verificadas|
|7–10|rc2, v12-path, shuffle, v02|Mate antes de Qd1, examen reanudable, repaso, tiempo activo y pausa|
|11–14|rc2-memory, rc2-games, linked-profiles, auto-sync|Identidades de memoria, transposición, perspectivas, combinación y reintento idempotente|
|15–18|transfer, v06, v07-opponent, middlegame|Fechas posteriores y solapadas, rival con semilla y continuación con motor|
|19–22|v08-offline, pwa-update, auto-sync, backup|Sin conexión, actualización en sitio, dos contextos, restauración de datos sintéticos|
|23–25|rc2, share, QA-V13-REVIEW|Acta separada del cálculo, enlace de solo lectura revocable y migración real de compilación RC1 con datos sintéticos|

### Comprobación del recorrido interactivo

En la revisión local de las diez rutas del recorrido sintético, Chromium y WebKit completaron las diez sin desborde a 390 px. Stockfish procesó 49 medias jugadas de ocho partidas. La comparación de Ac4 mostró dos coincidencias en esta muestra ficticia. Se aclaró el texto del procesamiento en una sesión temporal. La nueva prueba de navegador comprueba que no se prometa guardado duradero en ese modo. Pasaron las seis comprobaciones dirigidas y las 27 vistas adicionales.
