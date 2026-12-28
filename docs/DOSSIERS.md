# Guía de las aperturas · 1.1

En el explorador, **Guía de la familia** enlaza las lecciones de ambos colores y permite elegir una jugada. En la lección guiada, **¿Qué cambia ahora?** amplía la explicación tras el acierto. Las opciones de comparación son legales y se proponen para calcular. El orden de los botones no es una evaluación.

## Alcance verificado

El catálogo de Lichess fijado en `48a8c0e733facfdc9a3723fe882e51ec28014074` incluye 149 familias literales, 3.865 secuencias, 8.801 prefijos y 7.983 posiciones normalizadas. Se comprobaron 7.730 vistas de secuencias en español e inglés. Las agrupaciones pedagógicas de Londres conservan los nombres originales.

Hay 121 notas bilingües nuevas vinculadas a la posición anterior y la jugada, además de 19 planes para pasar al medio juego en las aperturas prioritarias. La transposición permite que esas notas cubran 133 prefijos. Otros 32 usan notas anteriores, 82 muestran primero una advertencia del motor y 8.554 emplean reglas de posición. Estas reglas pueden comparar el tablero antes y después para explicar un ataque a una cadena, una línea que se abre, una retirada o un cambio de control. Los planes de referencia, la estructura de la variante y una continuación concreta son evidencias diferentes.

Las notas editoriales son texto elaborado por el agente. No hubo revisión humana ni de un jugador titulado. Las evaluaciones proceden de `catalog/engine.json`. Solo se presenta como sugerencia de Stockfish el tramo calculado por el motor. Una jugada histórica marcada interrumpe la continuación guiada.

## Adaptación y reproducción

Las franjas de Elo empiezan en 0, 800, 1000, 1200, 1400, 1600, 1800 y 2000. Ajustan la pregunta, las marcas, el vocabulario, las alternativas y el horizonte de cálculo de una a ocho medias jugadas según la evidencia disponible. Los controles nunca bloquean el acceso a una variante.

- `node scripts/verify-dossiers.mjs --check` valida el catálogo completo sin leer lotes anteriores.
- `node scripts/verify-dossiers.mjs --resume` permite reanudar lotes de cien filas si se conservan los mismos archivos de entrada.
- `npx vitest run test/dossier.test.ts` comprueba los límites de Elo, transposiciones, advertencias, mate y enlaces.

El informe local `output/v13/dossier-coverage.json` vincula secuencias, familias, identificadores de nodo y huellas de ambos idiomas. El verificador reproduce jugadas y continuaciones, comprueba los enlaces y busca duplicados exactos o similitud de vocabulario de al menos 90 % entre notas editoriales. La validación automática no acredita la calidad pedagógica de cada explicación.
