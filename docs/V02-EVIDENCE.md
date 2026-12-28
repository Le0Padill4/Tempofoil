# Cómo se calcula el plan personal

## Evidencia y límites

El plan agrupa la última posición reconocida de cada partida por variante y color propio. Un filtro de ambos colores conserva las dos recomendaciones por separado y suma los resultados desde el punto de vista del jugador. La lista «Lo que juegas» identifica quién introdujo cada nombre durante la partida. Una partida puede contribuir a varias etiquetas y se cuenta una vez por etiqueta. El identificador de la partida elimina reimportaciones.

En el estado previo, una sola derrota de blancas sin motor en la Caro-Kann del avance generaba dos ejercicios en «Variantes que me cuestan». La misma posición alcanzada con dos blancas y una negra quedaba atribuida a blancas las tres veces. Sin líneas propias aparecían 3 de 3 decisiones cubiertas por el curso inicial.

La política configurable de `src/domain/evidence.ts` considera un error si la jugada coincide con el registro del jugador, el motor aporta una alternativa, descarta la jugada real como equivalente, tiene al menos 6 niveles de profundidad y estima una pérdida de al menos 0,05 de puntuación esperada. Solo cuentan las evaluaciones con grado de imprecisión, error o error grave. En el plan de aperturas se excluyen el medio juego y el final. La confianza del motor es aproximada. Una revisión posterior puede cambiar el resultado.

Un solo error permite practicarlo. Para marcar una variante como difícil hacen falta errores iniciales en al menos dos partidas del mismo color o un fallo de práctica aún pendiente en esa línea y color. La recurrencia de un error concreto exige repetir posición y jugada en partidas distintas. El resultado final, una caída de bandera o desviarse de la teoría no aportan puntos de error.

## Prioridad de práctica

- Cada partida aporta 1 y hasta 0,5 más por actualidad mediante decaimiento exponencial de 90 días. Sin fecha solo se suma 1.
- Cada error de apertura aporta la pérdida en puntos sobre 100 dividida entre 10, con máximo de 3. Su peso aumenta linealmente con la profundidad hasta 12 y vale el 75 % si falta segunda comprobación. El total por partida se limita a 4.
- Se suma la mayor recurrencia confirmada y la proporción de partidas afectadas sobre el tamaño de muestra más dos.
- La fracción de tarjetas con intervalo de 14 días o más reduce el valor hasta un 40 %. Cada tarjeta vencida suma un punto hasta un máximo de tres. Estos intervalos son estimaciones del programador FSRS.
- Se divide el total entre 1 más 0,2 por cada nivel de dificultad por encima del nivel del jugador. Las franjas cambian en 1000 y 1650 Elo.

El orden es una heurística de práctica. Los tres primeros aparecen al abrir el plan. El usuario puede ver los demás, cambiar sus selecciones y elegir la duración por cantidad de decisiones. Los planes antiguos sin colores individuales siguen funcionando.

## Cobertura

En las primeras 20 medias jugadas se cuentan solo decisiones del jugador. La preparación propia y la del curso inicial miden posiciones con respuesta disponible, por separado. El seguimiento compara la jugada real con todas las respuestas propias para esa posición preparada. Se normalizan turno, enroques y captura al paso legal. Las lagunas miden las posiciones distintas observadas después de una respuesta rival sin preparación personal. Esta cifra no estima ramas que nunca aparecieron en las partidas. El reconocimiento usa partidas como denominador y la retención usa tarjetas de apertura.

## Reproducción

Ejecutar `npx vitest run test/plan-evidence.test.ts test/platform.test.ts test/personal-stats.test.ts test/learner.test.ts test/import-insights.test.ts`. Pasaron 24 pruebas locales. Las puntuaciones, fechas y fases de prueba son sintéticas para aislar la lógica del plan. Las secuencias se reproducen con chess.js y el catálogo incluido.
