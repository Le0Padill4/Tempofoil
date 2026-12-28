# Rival de práctica

En Variantes al azar, abre Rival de práctica. La opción inicial mantiene el sorteo sin repetición por prefijo y color. Los modos personalizados usan partidas terminadas de ese color, excluyen las demostraciones y cuentan cada identificador y posición como máximo una vez. Solo se usan las primeras 52 medias jugadas y las posiciones en las que hubo oportunidad de responder.

## Selección

Cada jugada observada aporta 1. Se añade 0,5 si el ritmo coincide con el perfil y, si ambos niveles están disponibles, 0,5 / (1 + diferencia absoluta de Elo / 400). Cada respuesta del árbol de entrenamiento aporta 0,5 una sola vez, aunque figure en varias líneas. Este peso de exploración es una decisión de diseño. La interfaz muestra los recuentos observados por separado y avisa de la muestra escasa por debajo de cinco casos.

- Respuestas habituales sortea según esos pesos. Las respuestas de tus partidas pueden quedar fuera del árbol. En ese caso se abre la posición posterior en el entrenamiento con Stockfish local.
- Mis variantes difíciles busca respuestas seguidas de un error confirmado por el criterio de V0.2. Pondera por número de errores más 0,5.
- Respuestas sin preparar busca posiciones para las que no guardaste una contestación.
- Trampas y táctica prioriza jaques, capturas, mates inmediatos y ramas con una corrección táctica. Es un filtro de práctica, sin afirmar que cada candidato sea una trampa forzada.
- Familia elegida da prioridad a las continuaciones del grupo estudiado.
- Todo mi repertorio permite sortear una de tus ramas del color elegido para recordarla completa. Pesa 1 más el apoyo observado de las jugadas rivales de la rama. Las correcciones de seguridad siguen activas.

Si falta material de la categoría se marca la selección alternativa. La semilla opcional produce una secuencia determinista al reiniciar con los mismos datos y repetir las mismas decisiones. El sorteo sembrado sin datos usa pesos iguales, mientras que el modo aleatorio sin semilla rota su bolsa sin repetir. La opción de continuar al final abre Stockfish desde la posición exacta, salvo si la partida ya terminó.

## Comprobación

Ejecuta `npx vitest run test/opponent.test.ts test/variation-practice.test.ts` y `npx playwright test e2e/v07-opponent.spec.ts e2e/shuffle.spec.ts`. Las partidas de las pruebas son sintéticas.
