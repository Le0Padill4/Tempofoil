# Decisiones de ingeniería

- Conservar React, TypeScript, Vite, chess.js, FSRS, IndexedDB, SQLite y el motor local. La URL de producción sigue en main. La rama de desarrollo nace del árbol público para excluir la historia local privada.
- Las vistas consumen reglas puras. Cargar por ruta las funciones intensivas, mantener cálculos derivados fuera de los efectos y leer el tiempo con referencias. Decisiones basadas en las guías de React y diseño accesible.
- El catálogo conserva su revisión, secuencias, derechos de enroque y captura al paso legal. Las claves de memoria existentes no se migran a claves de sesión. Los campos nuevos son opcionales para leer perfiles anteriores. Probar con copias y conservar el respaldo original para poder retroceder.
- Playwright verifica estados visibles y táctiles. Las pruebas sintéticas y la emulación no acreditan el funcionamiento en hardware real.
