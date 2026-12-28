# Comparaciones de apertura

En **Práctica → Elige el plan → Comparar posiciones de apertura**, cada pregunta parte de un prefijo compartido. El jugador reconoce qué posición encaja con el plan, alterna entre los dos tableros y puede recorrer las continuaciones a su ritmo. El contador mide solo el primer intento dentro de esa sesión. No otorga XP ni modifica la memoria existente.

El lote `central-01` compara Italiana y Española, Caro-Kann del avance y del cambio, Siciliana abierta y Alapin, Gambito de dama aceptado y declinado. El lote `structures-02` incluye dos Francesas, dos sistemas de Londres, Vienesa y Gambito de rey, Grünfeld e India de rey. El criterio editorial prioriza decisiones de centro y desarrollo al nivel de 900 a 1500 Elo. No se han inferido frecuencias humanas del catálogo.

## Evidencia y autoría

| Alcance | Comprobación |
| --- | --- |
| Preguntas de comparación | 8 pares, 16 planes bilingües de autoría del agente. Cada lado del contraste se pregunta una vez |
| Validación automática | 16 recorridos y 173 medias jugadas con chess.js, incluidos prefijos compartidos. Cada ruptura ataca realmente el peón indicado |
| Revisión del agente autor | 16 ejemplos revisados con su estructura, pieza y objetivo de ruptura. Las líneas ilustran ideas y no afirman una ventaja objetiva |
| Revisión independiente de la redacción y revisión humana | 0 certificadas en ambos casos |
| Correspondencia con el catálogo | 11 rupturas están en el grafo oficial. Las restantes sirven de ejemplos adicionales sin modificar la fuente |
| Entrenador completo | 65 decisiones distintas con redacción específica frente a 56 anteriores. Hay 62 en el catálogo y 3 suplementarias |
| Contenido generado del entrenador | 8.734 prefijos con explicación geométrica y 67 con texto específico, de 8.801 prefijos. Por separado, 78 correcciones geométricas y 4 específicas |

Se conservaron los textos existentes del entrenador cuando ya cubrían una decisión. La biblioteca enlaza las nuevas notas por posición legal normalizada y SAN. En la [muestra independiente](platform/sample.json) la métrica `pressure` pasó de 311 a 301 porque cuenta coincidencias literales de una frase automática en inglés que en diez casos se reemplazó por redacción específica. Siguen verificándose las 125 variantes, 2.360 descripciones y 8.447 tarjetas de la muestra. Las 16 rupturas tienen una comprobación adicional de ataque independiente de la redacción.

## Reproducción

- `node scripts/check-comparisons.mjs` compara los resultados con [el informe](comparisons.json). La opción `--resume` reutiliza lotes verificados para los mismos datos y versión de dependencias. Tras revisar cambios de contenido, `--write` regenera el informe.
- `npm run coach:check`, `node scripts/verify-opening-feedback.mjs` y `node scripts/independent-catalog.mjs` verifican el conjunto de origen.
- `npx vitest run test/comparisons.test.ts` comprueba las bifurcaciones, ambos idiomas, la legalidad y la resolución de notas.
- `npx playwright test e2e/v07-comparisons.spec.ts` cubre el ejercicio interactivo y los anchos móviles y de escritorio.

En esta revisión pasaron las nueve pruebas de comparaciones y cuatro recorridos locales entre Chromium y WebKit, incluidos el plan anterior y el nuevo. Se probó con emulación de pantalla y tacto.
