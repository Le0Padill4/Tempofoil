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
