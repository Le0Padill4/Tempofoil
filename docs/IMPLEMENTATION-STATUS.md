# Estado de implementación

El estado se refiere a las mejoras solicitadas, no a la disponibilidad de las funciones previas.

| Versión | Estado | Pruebas y riesgos |
|---|---|---|
|0.2|COMPLETE|7e36816. V02-EVIDENCE.md. Reloj móvil revisado en 0.3|
|0.3|COMPLETE|008531b. V03.md. Matriz final en 1.0|
|0.4|COMPLETE|4b4fc0b. V04-REVIEW.md. Motor y reintento probados|
|0.5|COMPLETE|10794f7. V05.md. Huecos y alta desde una partida verificados|
|0.6|COMPLETE|f439fe6. V06.md. Comparación estrictamente posterior y prueba de recarga|
|0.7|COMPLETE|143d09a. V07-EDUCATION.md y V07-OPPONENT.md. Sin certificación humana|
|0.8|PARTIALLY COMPLETE|e52cead. V08.md, V08-SYNC.md. OAuth real bloqueado por aprobación externa|
|1.0|PARTIALLY COMPLETE|7377d8b. Candidato local. Comprobar la revisión remota en la solicitud y sus controles|

## Criterios de aceptación y trazabilidad

La [ruta](ROADMAP-V1.md) describe el comportamiento de partida. El [registro](QA-REPORT.md) recoge pruebas y riesgos. Para ver el conjunto exacto de archivos afectados por una fase, usa `git show --stat <commit>`. Los apartados A–F corresponden a los requisitos de cada versión.

| Fase y ámbito | Estado | Implementación y aceptación |
|---|---|---|
|0.2 A, D|COMPLETE|courses, training, duration, useStudyClock. Preguntas distintas, pausa, recuperación del mismo perfil y meta separada del tamaño de sesión. e2e/v02 y test/v02|
|0.2 B, C, E, F|COMPLETE|evidence, personal-stats, plan y TrainingPlan. El color, las pérdidas demostrables y el denominador determinan las primeras tres prioridades editables. test/plan-evidence|
|0.3 Estilos, pantallas y movimiento|COMPLETE|v1.css, Board, boardMotion, GameHistory y Preferences. Seis muestras de tablero, preferencias persistentes, teclado, gesto, cancelación y reducción de movimiento. e2e/v03 y matriz visual|
|0.4 A, D, E, F|COMPLETE|AnalysisView, ReviewDecision, ReviewGraph, theory y Practice. Misma decisión en cada vista, apertura dinámica, gráfica y reintento sin pistas involuntarias. e2e/v04|
|0.4 B, C|COMPLETE|classification, review-facts, engine. Once distinciones y abstención con evidencia insuficiente. test/engine, classification y review-stage|
|0.5 A–D|COMPLETE|repertoire-lab y RepertoireLab. Primer hueco, árbol por color, seguimiento y sugerencias. test/repertoire-lab y e2e/v05|
|0.6 A–D|COMPLETE|transfer y TransferPanel. Corte por fecha de aprendizaje, alternativas, tableros y resumen semanal. test/transfer y e2e/v06|
|0.7 A, B|COMPLETE|opponent, middlegame y ContinueStudy. Semilla reproducible y respuestas legales desde el último tablero. e2e/v07-opponent y v07-continue|
|0.7 C, D|COMPLETE|position-comparisons y coach-ideas. Lotes bilingües con comprobación de 173 medias jugadas. e2e/v07-comparisons. Alcance editorial limitado a las decisiones documentadas|
|0.8 A, API pública, PGN y contrato|COMPLETE|providers, Games y provider-auth. Consentimiento, cambio, interrupción, desconexión y casos OAuth controlados. e2e/learning y test/provider-auth|
|0.8 A, OAuth real|BLOCKED BY EXTERNAL DEPENDENCY|Faltan aprobación y configuración oficial del proveedor. Ver V08.md|
|0.8 B|COMPLETE|sync, account, snapshot y AccountMerge. Combinación manual por revisión y revocación con e2e/v08-sync. Lectura inicial completa y escritura incremental con PATCH. Las listas modificadas se envían enteras|
|0.8 C|COMPLETE|offline, AppUpdate y OfflineResources. Descarga verificable, recuperación y bloqueo con cambios pendientes. e2e/v08-offline, v08-storage y pwa-update|
|0.8 D|PARTIALLY COMPLETE|pgn, learner y test/performance. Medición de lotes, búsquedas, caché y memoria JS. Sin medición de batería o memoria completa en teléfono|
|1.0 A|COMPLETE|Revisión defensiva, aislamiento y licencias del candidato. No constituye auditoría externa de producción|
|1.0 B, E|PARTIALLY COMPLETE|Navegadores emulados, foco, teclado y accesibilidad automatizada. Queda pendiente un lector de pantalla real y hardware móvil|
|1.0 C, D, F|PARTIALLY COMPLETE|verify.yml, v1-journey y demo-v1. Consultar los resultados publicados de Actions y el clon del SHA en la solicitud de revisión|

El alcance de esta tabla es el árbol de la rama al escribir el informe. Los controles remotos posteriores se registran en la solicitud para identificar correctamente el SHA probado.
