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
- [ ] 1.5 Entrenador, temas con evidencia, prioridades y balance semanal.
- [ ] 1.6 Repertorios, preparación y transición al medio juego.
- [ ] 1.7 Programa formativo jugable.
- [ ] 1.8 Funciones sociales opcionales en Node con SQLite.
- [ ] Pruebas integradas, auditoría independiente, galería e instrucciones finales.
