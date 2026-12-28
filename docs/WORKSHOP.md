# Taller de decisiones · 1.1

Desde Práctica, abrir **Taller de decisiones**. El selector cambia de objetivo y las flechas recorren ejemplos. Los 15 modos están disponibles sin cuenta. Hay 43 ejemplos bilingües en 14 modos y un modo personal cuya cantidad depende de los datos del usuario.

| Objetivo | Actividad |
| --- | --- |
| Anticipar la amenaza | Ejecutar la amenaza ignorada en f7 o en la diagonal de e1. |
| Jugar la apertura | Encontrar la jugada temática de la Italiana, la Siciliana o el Londres acelerado. |
| Explicar la jugada | Distinguir un ataque de una defensa y justificar la preparación central. |
| Comparar candidatas | Elegir en el tablero o pulsar una de dos jugadas legales y comparar su propósito. |
| Detectar el error | Identificar una jugada que permite mate y reproducir su castigo. El fallo no se entrena como respuesta correcta. |
| Encontrar la ruptura | Resolver 16 contactos entre peones a partir de las ocho comparaciones estratégicas. |
| Activar la pieza peor situada | Reconocer el alfil limitado por sus peones o el que impide enrocar y desarrollarlo. |
| Elegir un plan | Reorganizar el caballo de dama o presionar el centro francés. |
| Reconocer la apertura | Identificar la estructura y la variante en la posición. |
| Identificar una transposición | Alternar entre dos órdenes y comparar los derechos, el turno y las piezas. |
| Completar la combinación | Jugar dos decisiones separadas por una respuesta automática. |
| Responder a una sorpresa | Reaccionar a una salida temprana de dama o al cambio de orden en la Siciliana. |
| Comparar estructuras | Alternar posiciones con centros parecidos y distinguir vías de desarrollo y recapturas. |
| Repetir un error propio | Recuperar fallos de la memoria activa y ejercicios procedentes de partidas analizadas. Se excluyen las partidas de demostración. Si faltan errores se ofrecen práctica e importación. |
| Jugar fuera de la teoría | Continuar en dos posiciones del Londres donde acaba el catálogo local. Los ejemplos ilustran planes posibles. |

Los ejemplos se redactaron para el taller. Las rupturas usan las posiciones y explicaciones locales de `position-comparisons.ts`. Los ejemplos de continuación no se agregan al catálogo. La legalidad de las líneas se comprueba con chess.js. Esta revisión no acredita una evaluación de motor de cada plan ni revisión por un jugador titulado.

Los intentos exploratorios no generan XP. En los ejercicios de movimiento se puede pasar a **Practicar de memoria**, que usa las tarjetas y el historial normales. Las elecciones conceptuales no se convierten en tarjetas de jugadas. El reintento de un error propio conserva la posición y las soluciones de la tarjeta original.

Las pruebas `test/workshop.test.ts` y `e2e/workshop.spec.ts` cubren los 43 ejemplos, los mates, los finales de catálogo, la recuperación personal, el paso a memoria y el modo táctil español con réplica automática.
