# Tempofoil · Control de implementación 1.4 a 1.8

Se parte de 2b8525f en dev/tempofoil-v1.4, once confirmaciones posteriores al PR 1 en borrador (9a37af0). main sigue en a8edf86. Los dos últimos trabajos remotos pasaron para 9a37af0. El trabajo nuevo es local en feature/leonardo-app-v14-v18. No se altera la otra copia de Tempofoil. La especificación de la tarea permanece en output/leo/goal.txt.

## Estado de salida

La tabla de la línea base conserva los fallos observados al entrar. La matriz siguiente registra el resultado posterior. La verificación local cubre el trabajo de Leonardo. Los resultados del proveedor real, los dispositivos físicos y la publicación se comprueban por separado.

| Caso del encargo | Resultado de aplicación | Evidencia principal y dependencia |
|---|---|---|
| 1 · Alta 1200 | Verificado | Tres toques, invitado y objetivo de f7 antes de mover. `home14` y `lesson18` |
| 2 · Alta interrumpida | Verificado | Raíz, enlace directo, Atrás y elección conservada en `onboarding18` |
| 3 · Volver a la Caro-Kann | Verificado | `activities`, `sequence`. Se conserva también la sesión anterior al cambiar de práctica |
| 4 · Fin veraz | Verificado | `lesson18` y H0/H5. Tiempo nuevo, cinco saltos sin XP y cinco aciertos independientes |
| 5 · Selección 102 → 100 | Verificado | Archivos controlados con orden comprobado, 64 e4 c5 y 36 d4 d5. Importaciones públicas separadas |
| 6 · Omitir mate | Verificado | `personal-insights`, `v04`, R. Dos partidas, Dd1 registrada, Dxf7# en variante y reintento desde antes |
| 7 · Misma posición | Verificado | `recurring-errors.test.ts`. Una partida por identidad, posición normalizada y SAN real. De2 y Dd1 no se agrupan |
| 8 · Informe 390 × 844 | Verificado | E100. Decisiones propias y ajenas, recuento y acción a primera vista |
| 9 · Revisión 390 × 844 | Verificado | R. Tablero, explicación y acciones principales visibles. Los filtros secundarios pueden exigir desplazamiento |
| 10 · Proveedor | Contrato verificado | Ausente, parcial, incompatible y respuestas completas sintéticas. Falta el motor de Soaks |
| 11 · Ab5 | Contrato y actividad local verificados | `learning-integration`. Se conserva la alternativa sin filtrar Ac4. Repetir con la implementación externa |
| 12 · Repertorio | Verificado | `collections.test.ts`, `branches`, `prepare16`, `simulator16`. Grafo y PGN. Los consejos personalizados por rama requieren al proveedor |
| 13 · Tres cuentas | Verificado localmente y con política de prueba | `network18`, `relations`, `contests`, `community`, `session-change` y `scripts/social18.mjs`. No hay clasificación real |
| 14 · Recuperación sin red | Verificado | G y `academy`. Pista, pausa, reanudación prioritaria, reparación de caché y reconexión |
| 15 · Migración | Verificado | J13, J14 y SQLite con respaldo, recuperación de código y borrado en cascada |
| 16 · Siete regresiones RC2 | Verificado | Fichas independientes, PGN separado de variantes, reintento sin duplicar XP, navegación por media jugada, reloj/pausa/pista, doble perspectiva y transferencia estrictamente posterior. `rc2*`, `v04`, `v06`, `linked-profiles` |

Ver [entrega](V18-DELIVERY.md), [responsabilidades](COLLABORATION.md) y [pruebas visuales](v18/README.md).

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
- [x] 1.8 Funciones sociales opcionales en Node con SQLite.
- [x] Pruebas integradas, auditoría independiente, galería e instrucciones finales.

## Registro de aceptación

- 1.4. En la nueva rama se verificaron los casos históricos aplicables a la base según la tabla de recorridos y las pruebas. Las pruebas de acuerdos con Soaks usaron proveedores de prueba. [Recorridos A–J](LEO-JOURNEY.md), [diseño](V18-DESIGN.md) y [coordinación](COLLABORATION.md). La revisión posterior corrigió la cabecera de Morris, el formulario de Chess.com, la acción del informe y el estado de carga. Se comprobó visualmente el resultado en F y L. El informe de catálogo conservó todas sus filas y métricas al actualizar su huella de entradas obsoleta.
- 1.5. El entrenador conserva la posición y compara alternativas. Abre la consulta sólo tras resolver una práctica. Hoy conserva la sesión y permite 5, 10 o 15 minutos. La agenda enlaza actividades por identificadores locales efímeros y respeta el orden de la respuesta. Se verificaron Ab5 y una agenda de dos posiciones con un proveedor sintético. En ausencia del motor educativo se muestran las funciones locales previas, hechos del tablero y líneas verificadas. Informe móvil a 7, 30 y 90 días con comparación y denominadores. Se pasó el control completo con 417 pruebas y una externa omitida, además de las pruebas dirigidas de Chromium. Evidencia local en output/leo.
- 1.6. Grafo, edición, cobertura por posiciones observadas, preparación y simulación con transición al análisis. Se verificaron 429 pruebas locales y la regresión dirigida del simulador con el selector de accesibilidad corregido. La valoración formativa por rama y la priorización siguen a cargo de Soaks.
- 1.7. Academia con catálogo local del taller, navegación y recuperación de sesión. Se verificaron las 14 modalidades del reproductor con guiones sintéticos en dos navegadores, y la persistencia del resumen después del guardado. El contenido, el dominio y la secuenciación de cursos externos siguen pendientes de Soaks.

- 1.8. SQLite en un único proceso. El alta, la privacidad, las amistades, la denuncia, las copias y las revocaciones se probaron con cuentas de prueba. La política competitiva solo existe en pruebas. La revisión independiente detectó la sesión cruzada, un pase de turno inválido y una acción de reanudación secundaria. Se corrigieron y se probaron de nuevo.
