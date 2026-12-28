# Problemas personales · V1.2

En `#tactics` se elige una mezcla, un tema o la colección de problemas guardados. Solo entran partidas terminadas y analizadas del lado del jugador. Cada ejercicio se identifica por su decisión y conjunto de respuestas. Las repeticiones de una posición no multiplican su intervalo FSRS. La colección se guarda en el perfil junto con los ejercicios existentes.

## Qué valida el motor

Se necesita una pérdida de al menos cinco puntos de expectativa sobre cien, un segundo análisis de Stockfish de profundidad mínima ocho, una respuesta diferente a la jugada y una variante legal. Se descartan los resultados inciertos y las listas de variantes ordinarias sin una segunda opción diferenciable. En los mates forzados se admiten alternativas ganadoras comprobadas de distinta longitud. Una jugada fuera de las líneas comprobadas se presenta como tal.

El rival sigue la variante del motor correspondiente a la respuesta elegida. Se vuelve a analizar la nueva decisión localmente con un máximo de tres candidatas. Si el análisis deja de ser concluyente, se detiene la serie en la última decisión validada. Se pueden tomar hasta tres decisiones por problema. La dificultad de uno a tres estima la complejidad según la longitud y el carácter forzado de la primera jugada. No representa Elo.

Los filtros combinan la fase y evaluación con propiedades comprobables de las variantes. Se inspeccionan jaques, capturas, doble ataque, clavada al rey, enfilada, descubierto, sobrecarga de un defensor y rupturas de peones. Un desvío del repertorio necesita al menos dos partidas distintas con la misma decisión equivocada y evidencia del motor. Son detectores conservadores. No pretenden encontrar cada combinación ni atribuir intención al rival.

## Historial y privacidad

El primer fallo queda registrado en la tarjeta de la posición de origen. Resolver el mismo problema tras fallar completa el intento sin volver a dar XP. Un repaso manual de la solución en la misma sesión no vuelve a calificar la tarjeta. La colección, partidas y resultados usan el almacenamiento habitual del perfil sin crear enlaces públicos. Una recarga conserva las calificaciones y los problemas guardados. Las variantes hipotéticas en curso se descartan.

`test/personal-tactics.test.ts` comprueba alternativas, rechazo de líneas dañadas y clasificación geométrica. `e2e/personal-tactics.spec.ts` analiza con Stockfish local una partida sintética en un navegador táctil de 390 píxeles. Verifica el primer fallo, la respuesta automática, el mate, la navegación a la fuente y la colección tras recargar.
