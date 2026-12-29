# Tempofoil · Control de implementación 1.4 a 1.8

Se parte de 2b8525f en dev/tempofoil-v1.4, once confirmaciones posteriores al PR 1 en borrador (9a37af0). main sigue en a8edf86. Los dos últimos trabajos remotos pasaron para 9a37af0. El trabajo nuevo es local en feature/leonardo-app-v14-v18. No se altera la otra copia de Tempofoil. La especificación de la tarea permanece en output/leo/goal.txt.

## Línea base

Se usó una copia limpia aislada de Git, npm ci, la compilación de producción y perfiles de prueba de navegador. 387 pruebas unitarias y de integración pasaron, una externa se omitió y 109 recorridos de Chromium pasaron. Aun así se reprodujeron problemas reales al interrumpir la elección de importación y al saltar cinco ejercicios. Las personas A–H y el control R están documentados por separado.

| Fase y control de aceptación | Estado al arrancar | Evidencia y criterio de salida |
| --- | --- | --- |
| Inventario, recorrido A–H y comparación pública | VERIFIED | Auditoría de 1.4 en output/v18/journey y [comparativa](V18-COMPETITIVE-RESEARCH.md) |
| 1.4 · RC2 y recurrencias, casos 5–8 y 16 | VERIFIED | test/rc2*, test/recurring-errors.test.ts, e2e/personal-insights.spec.ts. Dd1 y De2 separados. |
| 1.4 · Alta y navegación, casos 1–3 | PARTIALLY IMPLEMENTED | main.tsx, Setup.tsx y Games.tsx. Atrás y relanzamiento pierden la elección pendiente. |
| 1.4 · Sesiones, ayuda y fin, casos 3, 4 y 15 | PARTIALLY IMPLEMENTED | Practice.tsx, TodayHome.tsx. Una sesión sin aciertos vuelve al primer ejercicio con tiempo antiguo. |
| 1.4 · Experiencia móvil, importación, diagnóstico y revisión, casos 5–10 | PARTIALLY IMPLEMENTED | 100 partidas de 102, historias y revisión correctas. Falta explicar la siguiente decisión y actuar en ausencia de datos. |
| 1.4 · Contrato educativo, casos 10 y 11 | DEPENDENCIA DE SOAKS | Puerto de consumo y alternativa Ab5 simulada. Faltan exportaciones reales. |
| 1.5 · Consultas y hábitos | PARTIALLY IMPLEMENTED | ReviewDecision y error-patterns. Falta conversación con posición, planes y alternativas. |
| 1.5 · Plan diario y semana | PARTIALLY IMPLEMENTED | daily-guide y trends. Falta una prioridad semanal justificada. |
| 1.6 · Grafo, edición, cobertura y práctica, caso 12 | PARTIALLY IMPLEMENTED | RepertoireLab, Prepare y VariationPractice. Validar ciclos, anotaciones e identidades en ida y vuelta. |
| 1.7 · Educación, transferencia y retención, caso 14 | PARTIALLY IMPLEMENTED | Workshop y LearningPath contienen ejercicios, falta el programa por áreas y niveles. Lo define Soaks. |
| 1.8 · Acceso, retos, amistades y concursos, caso 13 | MISSING | El servidor ya mantiene cuentas y enlaces privados. Faltan las funciones competitivas y su validación. |
| 1.8 · Comunidad y moderación | PARTIALLY IMPLEMENTED | share-schema.sql, Share.tsx. Falta descubrimiento y control de abuso. |
| PWA, regresión, accesibilidad, revisión independiente, documentación | IMPLEMENTED BUT UNVERIFIED | Repetir sobre el último commit, con las dos compilaciones. |
| iPhone físico y OAuth externo | BLOCKED BY EXTERNAL DEPENDENCY | Se distinguen las pruebas en navegadores, la emulación y las observaciones en equipos reales. |

## Secuencia

- [x] Inspección y auditoría de la aplicación instalada en un origen local. Reproducir fallos y registrar pantallas iniciales.
- [x] Verificar fuentes e interacciones accesibles antes de editar.
- [x] 1.4 Conservar estado y enseñar antes de evaluar. Comprobar persistencia y diagnóstico.
- [x] 1.5 Entrenador, temas con evidencia, prioridades y balance semanal.
- [x] 1.6 Repertorios, preparación y transición al medio juego.
- [x] 1.7 Programa formativo jugable.
- [ ] 1.8 Funciones sociales opcionales en Node con SQLite.
- [ ] Pruebas integradas, auditoría independiente, galería e instrucciones finales.

## Registro de aceptación

- 1.4. En la nueva rama se verificaron los casos históricos aplicables a la base según la tabla de recorridos y las pruebas. Las pruebas de acuerdos con Soaks usaron proveedores de prueba. [Recorridos A–J](LEO-JOURNEY.md), [diseño](V18-DESIGN.md) y [coordinación](COLLABORATION.md). La revisión posterior corrigió la cabecera de Morris, el formulario de Chess.com, la acción del informe y el estado de carga. Se comprobó visualmente el resultado en F y L. El informe de catálogo conservó todas sus filas y métricas al actualizar su huella de entradas obsoleta.
- 1.5. El entrenador conserva la posición y compara alternativas. Abre la consulta sólo tras resolver una práctica. Hoy conserva la sesión y permite 5, 10 o 15 minutos. La agenda enlaza actividades por identificadores locales efímeros y respeta el orden de la respuesta. Se verificaron Ab5 y una agenda de dos posiciones con un proveedor sintético. En ausencia del motor educativo se muestran las funciones locales previas, hechos del tablero y líneas verificadas. Informe móvil a 7, 30 y 90 días con comparación y denominadores. Se pasó el control completo con 417 pruebas y una externa omitida, además de las pruebas dirigidas de Chromium. Evidencia local en output/leo.
- 1.6. Grafo, edición, cobertura por posiciones observadas, preparación y simulación con transición al análisis. Se verificaron 429 pruebas locales y la regresión dirigida del simulador con el selector de accesibilidad corregido. La valoración formativa por rama y la priorización siguen a cargo de Soaks.
- 1.7. Academia con catálogo local del taller, navegación y recuperación de sesión. Se verificaron las 14 modalidades del reproductor con guiones sintéticos en dos navegadores, y la persistencia del resumen después del guardado. El contenido, el dominio y la secuenciación de cursos externos siguen pendientes de Soaks.
