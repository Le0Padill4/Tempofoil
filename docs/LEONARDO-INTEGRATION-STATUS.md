# Estado de integración con Soaks

## Punto de partida de Leonardo

En la inspección de V1.4 solo se encontraron las ramas remotas `main` y `dev/tempofoil-v1`. No había contrato en `docs/learning-engine/CODEX-INTEGRATION.md` ni exportaciones en las rutas reservadas. Esta evidencia se limita al espacio autorizado en ese momento.

Quedó preparado el [contrato de consumo](LEARNING-ENGINE-CONSUMER-CONTRACT.md). El valor de producción de `installedEngine` permanece ausente hasta disponer de funciones revisadas y compatibles. La práctica admite feedback y pistas del adaptador. El motor instalado no se sustituye con datos de prueba. La integración sintética cubre las 16 operaciones cliente del contrato y valida las estructuras de las tres operaciones exclusivas de servidor. No acredita calidad pedagógica ni puntuación competitiva real.

## Comprobación y conexión

1. Revisar las últimas ramas, cambios en archivos compartidos y el contrato de Soaks antes de cada incorporación. Acordar la revisión y las rutas de importación.
2. Mapear exclusivamente exportaciones públicas en el adaptador local. Acordar las versiones y capacidades opcionales, estados de ejercicio, identificadores de ramas y conceptos, unidades de dominio, offline, seguridad de pistas y compatibilidad de lecciones guardadas.
3. Aislar en servidor las definiciones privadas, soluciones, validación y puntuación versionada. Mantener desactivadas las clasificaciones competitivas sin validación de confianza.
4. Ejecutar `npm run typecheck`, `npx vitest run test/integrations`, `npx playwright test e2e/learning-integration.spec.ts`, `npm run check` y `npm run qa`. Repetir con el motor real sin la sustitución de prueba. Tras 1.e4 e5 2.Nf3 Nc6, comprobar que Bb5 recibe trato de alternativa sin revelar Bc4 antes de tiempo. Verificar latencia, cancelación, idioma, datos inválidos y desconexión.

## Mensaje preparado para Soaks, sin enviar

Soaks, ¿puedes compartir la revisión del contrato de integración, los nombres de los exports públicos disponibles y un ejemplo tipado de entrada y salida por familia? Necesitamos feedback y pistas seguros antes de revelar la solución, catálogo y estado de ejercicios versionados, recomendaciones con evidencia, dominio y revisión, cobertura por rama, informes y preparación. Para competición necesitamos separar la definición pública de las soluciones, el validador y la política de puntuación versionada del servidor. Adaptaremos los nombres del lado de la app.

## Corte para revisión de 1.8

| Punto | Estado |
|---|---|
| Práctica, feedback y pistas | La respuesta se liga al tablero vigente. El doble de prueba reconoce Ab5 sin revelar Ac4. Los recorridos locales existentes continúan sin proveedor. |
| Entrenador | Preguntas, alternativas, explicaciones y conceptos consumen el contexto legal. Stockfish local sigue disponible sin un servicio de IA. |
| Plan, semanas y preparación | Los elementos solo enlazan a hechos y objetivos disponibles. Se muestran los datos de partidas cuando faltan recomendaciones. |
| Academia | Se conectan lista, lección, siguiente paso, temas, ejercicios individuales, dominio, intentos y pistas. Se conserva la revisión entregada. Se probaron los 14 formatos y un ejercicio personal tras recargar. |
| Servidor | Los métodos definidos en [retos](LEO-CONTESTS.md) se ejecutan con un proveedor de prueba de servidor en SQLite aislado. En el servicio normal no hay proveedor de evaluación ni clasificación habilitados. |

La rama remota y la documentación reservada de Soaks seguían ausentes en la última consulta de esta fase. Faltan la implementación publicada por su responsable, el acuerdo final de esquemas y versiones y la verificación conjunta con resultados de referencia. El mensaje anterior queda preparado para Leonardo, sin enviar.
