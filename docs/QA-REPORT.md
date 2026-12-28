# Registro de calidad

Base a8edf86, Node 24.14.0. Instalación limpia y 216 pruebas aprobadas con PUBLIC_SMOKE=1. El repositorio original tenía 118 entradas de estado respecto a su historia local, sin diferencias de contenido respecto a la rama pública. La revisión oficial 48a8c0e733facfdc9a3723fe882e51ec28014074 seguía vigente al consultar el repositorio de Lichess.

El sondeo inicial devolvió cinco e4 en la misma posición para cinco Grob, tres partidas de Caro-Kann asignadas al primer color, dos ejercicios de debilidad tras una derrota sin análisis y cobertura 3/3 sin líneas personales. Archivo local de reproducción en output/v1/visual. Las mediciones de rendimiento usan el mismo test/performance.mjs para ambas versiones.

## 0.2

224 pruebas aprobadas con PUBLIC_SMOKE=1. Tres recorridos de navegador con datos sintéticos cubren ajuste y recarga de sesión, pausa y visibilidad con reloj virtual e importación con duplicados. En la comprobación visual de 390 px el botón del reloj ocupaba una columna implícita. Se traslada a la fila de progreso en la revisión de diseño 0.3.

Con node scripts/decision-metrics.mjs --check se puede reproducir el recuento a Elo 1200. Hay 15.026 tarjetas, 4.648 posiciones, 6.834 combinaciones de posición y solución y 106 instancias de corrección histórica. Grob devuelve dos preguntas distintas para las cinco fuentes. El informe de tres Caro-Kann devuelve dos blancas y una negra. La derrota sin analizar no genera evidencia de debilidad. La cobertura con repertorio vacío es 0 de 9 y la del curso inicial 9 de 9. La migración conserva las tarjetas anteriores. Las estimaciones no reconstruyen el tiempo dedicado a sesiones antiguas.

## 0.3

La comprobación aislada de la versión pasó npm run check. En los recorridos iniciales se detectaron contraste durante la transición y la aserción obsoleta que interpretaba 15 minutos como 15 ejercicios. Se corrigió la transición y se amplió la prueba para verificar primero que cambiar la meta mantiene cinco decisiones y después elegir 15 de forma explícita. Se verificaron 20 casos en conjunto y el ajuste del selector de perfil con una repetición individual. Los dos motores se probaron mediante emulación. V03.md documenta medidas y riesgos. La revisión manual detectó que el reloj sobraba durante la etapa Aplica y se limitó a las sesiones libres.

## 0.4

238 pruebas pasaron en el árbol aislado del índice y siete recorridos en Chromium con compilación estática. El PGN de mate omitido con Dd1 muestra la posición antes de la jugada y la alternativa Dxf7#. Prueba táctil a 390 px con el motor local. Las explicaciones de motivos son heurísticas y solo se presentan con condiciones verificables. La regeneración de catalog-coverage.json cambió únicamente la huella de los archivos de entrada. La validación independiente revisó 3.865 secuencias y 125 muestras detalladas.

## 0.5

243 pruebas y dos recorridos de navegador en compilación aislada. Se probó el aviso de borrador, alta de rama, árbol tras recargar, siguiente hueco y guardado idempotente desde la posición de una partida. Las tasas se limitan a las partidas observadas. Las propuestas del catálogo no son garantías de ventaja.

## 0.6

246 pruebas en compilación aislada. Cuatro recorridos de navegador y repetición del caso de transferencia tras cambiar la división cronológica al instante de la primera práctica. La fecha de fin, el color, la normalización de transposiciones y los objetivos incompatibles tienen pruebas específicas. Las fechas de PGN son declaraciones del archivo. No se autentica su procedencia.

## 0.7

262 pruebas y 20 recorridos de navegador en el árbol de esta versión. Se probaron las variantes con ambas orientaciones, interrupción y recuperación, semillas reproducibles, transición al motor y deshacer. Se corrigieron dos advertencias de orden de selectores. La muestra independiente conserva 125 líneas y 2.360 descripciones. Las frases de presión que coinciden literalmente con el patrón automático bajaron de 311 a 301 por las explicaciones específicas. Las comparaciones están separadas del catálogo fuente. Ver V07-EDUCATION.md y V07-OPPONENT.md. Las ponderaciones del rival se basan en observaciones, sin calibración de fuerza humana.

## 0.8

273 pruebas y seis recorridos aislados. Se verificó el aviso de actualización, la conservación de la versión ante una descarga incompleta, reintentar una escritura fallida simulada de IndexedDB y abrir sin red tras preparar el motor. La prueba de dos navegadores verifica combinación y revocación usando el servicio local. Los controles de OAuth usan un adaptador sintético.

El sondeo en vivo con scripts/public-history-smoke.mjs usó un perfil público en una sesión efímera, Chromium a 390 × 844, interfaz en español y nivel 1200. Importó 100 partidas únicas en 2,752 s. El análisis terminó en 138,574 s desde el inicio, con 6.726 medias jugadas y 6.709 clasificaciones. La recarga y Tendencias se verificaron a los 144,357 s. No se otorgó XP por importar. No se conservan partidas ni capturas de esta cuenta en el repositorio. Esta medición precede al último ajuste del margen temporal de búsqueda. Una ejecución paralela dejó una evaluación inicial sin clasificación. Se incorporó un reintento para búsquedas insuficientes y se volvió a ejecutar el conjunto sin rebajar la exigencia.

### Medición local comparativa

Mismo guion test/performance.mjs y versión 161.0.8219.4 de Chromium, sin ralentización. Milisegundos por operación, una ejecución por versión, sin intervalos estadísticos.

| Partidas | Parseo antes → después | Priorización antes → después | Reapertura antes → después | Escritura | Primera búsqueda |
|---|---|---|---|---|---|
|100|222 → 62|173 → 28|203 → 33|1 → 1|137 → 197|
|500|1008 → 60|844 → 35|965 → 46|1 → 2|123 → 168|

Las cifras favorecen la reutilización porque hay diez trayectorias legales repetidas con encabezados distintos. No predicen los tiempos de un archivo de 500 partidas diferentes. El heap medido en el navegador para el lote de 500 bajó de 39 a 15 MiB. Primera búsqueda y escritura no mejoraron. Son sensibles a la carga simultánea. No hay medición de batería ni de memoria del proceso completo en hardware móvil.

## 1.0.0-rc.1

Se añadieron dos recorridos en e2e/v1-journey.spec.ts. El primero importa el archivo de cuatro partidas sintéticas, comprueba los cuatro contrincantes y vuelve a abrir el historial. El segundo usa un archivo mensual simulado con 101 partidas estándar y una partida de otra modalidad. Se seleccionan las 100 últimas elegibles, se pausa el lote, se recarga el navegador, se continúa hasta completar 400 medias jugadas con el motor local y se vuelve a recargar. Ambos pasaron por separado. El sondeo real de 100 partidas en 0.8 fue una prueba distinta.

En la primera ejecución integrada pasaron los 70 recorridos de Chromium entonces presentes. La comprobación posterior en WebKit detectó que la indicación del reintento de la demo había cambiado a «Busca tu jugada». La aplicación ahora reconoce una petición de mejora y muestra una frase fija, sin revelar la respuesta de un título importado. Se conservó la aserción original. Pasaron las ocho comprobaciones de WebKit, incluida práctica sin red, y se repitió la medición de rendimiento. La nueva ejecución de la batería completa incluye los dos recorridos añadidos. El registro de la solicitud recoge los resultados finales.

### Alcance de recorridos

| Casos solicitados | Evidencia reproducible |
|---|---|
|1–8 · Inicio, Elo, invitado, PGN, importaciones y fallos|learning, v1-journey, v04 y pruebas de proveedor. El sondeo público se habilita aparte|
|9–16 · Plan, deduplicación, colores, lecciones, variantes y continuación|v02, coach, concept-quiz, black-courses, white-courses, shuffle, sequence y v07|
|17–22 · Motor, filtros, reintento, árbol, huecos y transferencia|platform, redesign, v03, v04, v05 y v06|
|23–28 · Sin red, actualización, sincronización, exportación, borrado y error de guardado|learning, pwa-update, v08-offline, v08-sync y v08-storage|

### Accesibilidad y pantallas

Se capturaron 460 estados de referencia y 640 del candidato durante el desarrollo. El segundo barrido incluye 32 vistas por combinación de motor y tamaño. Chromium y WebKit recorrieron 320 × 568, 375 × 667, 390 × 844, 430 × 932, 768 × 1024, 1024 × 768, 1440 × 900, 1920 × 1080, 568 × 320 y 844 × 390. Se revisaron dos orientaciones del jugador, modo claro y oscuro, y controles de las seis paletas de tablero. Se corrigieron la superposición del reloj en teléfonos bajos, la partición de jugadas SAN y textos de vista y etapa en horizontal. La matriz no registró recortes ni casillas faltantes en las vistas activas. Las vistas de lectura con desplazamiento se evalúan por separado. La corrección final de etiquetas se comprobó de nuevo en los 128 estados horizontales.

Axe recorrió 16 vistas en Chromium a 390 y 1440 px, sin violaciones detectadas por las reglas configuradas. La navegación de teclado incluye el alfil de f1 a c4, foco posterior, traslado por el gráfico y corrección. Los resultados automáticos y de emulación no certifican conformidad WCAG, VoiceOver, batería o rendimiento físico de iOS. La [galería](INFORME-V1.md) usa únicamente perfiles de prueba. Para repetir la matriz en un equipo con Playwright, inicia la compilación con npm start y en otra terminal ejecuta `node scripts/v1-visual.mjs http://127.0.0.1:4173 rc`.

### Revisión defensiva

- Se comprobaron aislamiento por sesión, validación del nombre y revisión del usuario, límites de solicitud, cambio concurrente, revocación y eliminación. Se limita el acceso por IP y se rechazan solicitudes de escritura sin cabecera de cliente. La cookie exige HTTPS al configurar el origen público. Se debe mantener el archivo de cuentas fuera del directorio servido.
- Se comprobaron tamaño y legalidad de PGN, restauración, límites de respuestas, política de contenido y exclusión de las API de la caché sin red. Evitar trazas de cuerpos de petición, rutas con nombres de usuario o backups en sistemas de registro. El sondeo real solo escribe totales.
- Ningún paquete nuevo de ejecución. npm audit informó cero vulnerabilidades en esta consulta. Se cotejaron los avisos y las huellas de Stockfish 19, su licencia y el archivo de código fuente. Las dos compilaciones pasaron verify-release, con 140 recursos del modo Node y 139 del modo dispositivo.
- [Condiciones y privacidad](providers.md), [licencias](licenses.md), [operación y recuperación](operations.md). El análisis de código y los ensayos locales no sustituyen una evaluación de capacidad y seguridad de un servicio público.

### Revisión de GitHub y corrección de instalación

El clon anónimo del primer SHA publicado, cdd839e, pasó instalación, verificación, catálogo, auditoría, 72 recorridos de Chromium y ocho comprobaciones de WebKit. El segundo verificador, python-chess 1.11.2, reprodujo 37.700 medias jugadas de una descarga independiente de las cinco tablas de Lichess en la misma revisión y validó las 82 correcciones. Se repitió la matriz de 640 estados con 32 evaluaciones de accesibilidad sobre la compilación tempofoil-830a8172f38127, sin alertas.

Las dos ejecuciones iniciales de GitHub Actions fallaron en el inventario de recursos sin red. En Linux, Ajustes pudo consultar la caché antes de que el primer service worker controlara la página. Una nueva prueba de regresión retiene la respuesta del inventario hasta que el usuario ve el estado inicial. Reprodujo el fallo localmente. Ahora el componente vuelve a consultar la caché al activarse el controlador y descarta lecturas anteriores que terminen tarde. La prueba exige que aparezca el catálogo y que el motor siga sin confirmar hasta su descarga. Se mantuvieron los tiempos de espera de la verificación original.

### Sensibilidad al contenido de las partidas

Para separar la reutilización del coste de analizar datos nuevos se repitió test/performance.mjs en una copia temporal, con `paths.length < count` y exclusión de secuencias repetidas al generar el lote. Se mantuvieron el prefijo de la Italiana, el generador determinista y 60 medias jugadas por partida. En 500 trayectorias diferentes, el parseo pasó de 1.197 a 1.167 ms, la priorización de 1.035 a 1.011 ms y la reapertura de 1.204 a 1.179 ms. Con 100 trayectorias el parseo pasó de 287 a 336 ms y la reapertura de 254 a 250 ms. Son observaciones individuales con otras pruebas activas. No se puede inferir una mejora general de velocidad.
