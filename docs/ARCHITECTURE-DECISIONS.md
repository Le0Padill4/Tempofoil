# Decisiones de ingeniería

- Conservar React, TypeScript, Vite, chess.js, FSRS, IndexedDB, SQLite y el motor local. La URL de producción sigue en main. La rama de desarrollo nace del árbol público para excluir la historia local privada.
- Las vistas consumen reglas puras. Cargar por ruta las funciones intensivas, mantener cálculos derivados fuera de los efectos y leer el tiempo con referencias. Decisiones basadas en las guías de React y diseño accesible.
- El catálogo conserva su revisión, secuencias, derechos de enroque y captura al paso legal. Las claves de memoria existentes no se migran a claves de sesión. Los campos nuevos son opcionales para leer perfiles anteriores. Probar con copias y conservar el respaldo original para poder retroceder.
- Playwright verifica estados visibles y táctiles. Las pruebas sintéticas y la emulación no acreditan el funcionamiento en hardware real.

## Separación de responsabilidades

- El dominio calcula identidades, hechos del tablero, transferencia, árbol de preparación, clasificación y conceptos de medio juego a partir de datos de entrada. Las recomendaciones separan frecuencias de observaciones y pesos de exploración.
- La aplicación arma sesiones y conserva la fecha de las decisiones. La importación usa fechas de fin explícitas. Ni la hora del navegador al importar ni el resultado de la partida se toman como prueba de progreso.
- El motor ejecuta búsquedas abortables en un trabajador. Las vistas de revisión cambian una posición visible derivada de la misma decisión. La presentación de la notación no cambia el almacenamiento SAN.
- El perfil sigue usando el esquema 2 con campos opcionales. La migración se valida en memoria antes de guardar. La versión anterior y la actual pueden abrir un respaldo previo. Para volver atrás, exportar primero, usar el commit anterior con su lockfile y restaurar una copia anterior, ya que aquella versión desconoce los campos nuevos. SQLite mantiene su versión 1.
- Los navegadores guardan IndexedDB con revisión y el servidor SQLite hace comparación de revisión. Las diferencias de cuenta se combinan en un trabajador. Las cronologías divergentes se bloquean en vez de recalcular FSRS sin evidencia.

## RC2 · La posición y la decisión son entidades distintas

La clave posicional normalizada mantiene el grafo y sus transposiciones. La memoria añade objetivo, ejercicio, soluciones y contexto de línea. Las tarjetas anteriores se migran al leer y se conservan los eventos. Un acierto posterior completa el mismo intento. La sincronización acepta el cambio monotónico sin duplicar XP. La partida y sus variantes de motor tienen historiales distintos. La perspectiva del alumno cambia sin copiar el PGN. La transferencia exige inicio posterior demostrable. Ver [memoria](RC2-MEMORY.md) y [partidas](RC2-GAMES.md).

## 1.1 · Lecciones locales

La fuente ECO permanece inmutable. Las notas educativas se derivan al abrir una guía y se cargan en un módulo separado. El verificador procesa lotes con huella de entradas y emite cobertura por prefijo, posición, familia y fila. Las búsquedas de comparación se cancelan al cambiar de ejercicio. Las prioridades del entrenador no requieren un servicio de IA ni guardar comentarios personales en un servidor.

## 1.2 · Ruta y problemas

El dominio agrupa evidencias y la aplicación prepara las sesiones. El componente de ruta no calcula XP. Las pruebas usan el mismo mecanismo transaccional de sesión, memoria e historial que la práctica normal. Los problemas de partidas utilizan continuaciones legales de Stockfish y una posición previa oculta. Ver [problemas](PERSONAL-TACTICS.md). Se suspenden los análisis de lote al entrar al tablero táctico.
