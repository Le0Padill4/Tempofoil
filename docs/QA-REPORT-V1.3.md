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
