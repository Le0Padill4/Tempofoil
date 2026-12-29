# Tempofoil · Control de entrega personal

Rama local `feature/personal-academy` desde `88a0cb2fc5be50e6d3123d1ba67e989894bf9a3b`. El marcador señala trabajo implementado y comprobado dentro del alcance descrito. Las cifras de cobertura se obtienen de los archivos, no del número de módulos.

- [x] 0. Inspección de ramas, PR, documentación, tecnologías, almacenamiento y estado original. Se preservaron la otra copia de trabajo y los datos. En los remotos consultados solo estaba el borrador 1. No se encontró una entrega del motor de Soaks o Claude.
- [x] 1. Trabajo paralelo con responsabilidades separadas en datos, análisis, explicaciones, Academia, experiencia de aprendizaje, almacenamiento y revisión. Línea base de 72 capturas, compilación previa reservada para las pruebas de actualización.
- [x] 2. Cuatro destinos, estudio personal como invitado. Funciones sociales y de publicación fuera de la compilación normal. El archivo histórico se prueba en un servidor separado y temporal.
- [x] 3. [Fuentes y derechos](PERSONAL-SOURCES.md). Muestras de titulados y aficionados separadas. Atribución en las vistas pertinentes.
- [x] 4. [Inventario original](personal/inventory.json), secuencias y grafo, las cinco tablas y tres ejemplos locales identificados.
- [x] 5. Preparación reanudable de 3.868 rutas. [Resumen](personal/summary.json) y [manifiesto de los paquetes](../src/infrastructure/study-manifest.json). Las terminaciones reglamentarias se registran con sus correcciones.
- [x] 6–8. [Explicaciones por posición](UNDERSTANDING.md) en los dos idiomas, con procedencia, comparación de alternativas y controles de contenido. [Auditoría independiente](PERSONAL-AUDIT.md).
- [x] 9. Lecciones largas, memoria, variantes, cambios de orden, respuestas aleatorias, corrección, repaso y paso al medio juego en ambos colores. Pruebas de ocultación, orientación, pistas, vuelta y recarga.
- [x] 10–12. [Revisión y análisis](PERSONAL-REVIEW.md) de partidas terminadas, conservación del original, pausa, comparación y solución jugable. Importaciones públicas comprobadas por separado.
- [x] 13–14. [Patrones y tiempos](PERSONAL-PATTERNS.md), repaso FSRS, planes de 5, 10, 15 y 30 minutos, diez materias con 30 actividades. Migración de tarjetas al ampliar respuestas compatibles.
- [x] 15–16. [Estudio de productos](PERSONAL-REVIEW.md), adaptación móvil y [mediciones](PERSONAL-PERFORMANCE.md). Los 162 paquetes se descargaron y validaron en Chromium y WebKit. Recuperación tras corrupción, actualización y modo sin red.
- [x] 17. Casos A–H, muestra estratificada de 100 líneas, auditoría independiente de datos, variantes, ejercicios y búsquedas. [Resultado bruto](personal/audit.json).
- [x] 18. [Pruebas y comparación](personal/VISUAL.md) en navegadores de laboratorio. Comprobación de formatos, tipos, reglas, recorridos, accesibilidad, migración e instalación limpia. El iPhone físico queda fuera de la evidencia.
- [x] 19. Cobertura individual en [HTML](personal/coverage.html) y [JSON](personal/coverage.json), totales independientes y alcance explicado.
- [x] 20. Compilaciones verificadas, guía reproducible, informe de resultados y entrega local en 127.0.0.1, puerto 5511.

## Reanudación

`npm run study:generate` retoma lo compatible en `output/personal/generation.json`, registros de Stockfish y rutas individuales. Una copia limpia incluye los paquetes y puede ejecutar `npm run study:check` sin volver a calcular las búsquedas. La verificación contra el registro UCI local necesita los registros de la generación. Consultar [la guía de entrega](PERSONAL-DELIVERY.md).
