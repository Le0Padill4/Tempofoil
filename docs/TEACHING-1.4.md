# Enseñanza de aperturas en 1.4

El objetivo inicial de la Italiana es desarrollar el alfil para presionar f7. La pregunta se activa por posición normalizada y objetivo Bc4, incluso si cambió el orden de jugadas. El mismo tablero admite un nuevo intento. Bb5 recibe el nombre de la Española y explica la presión sobre el caballo de c6. La interfaz no lo califica de error grave. Se registra que el objetivo de la lección quedó pendiente en el primer intento. Una vez jugado Bc4 se resaltan c4, d5, e6 y f7. El rey es el único defensor del peón en esa posición.

## Secuencia de aprendizaje

1. La demostración permite observar el plan y reproducir la secuencia. En los ejemplos que solicitan imitación, la guía muestra la jugada de forma deliberada.
2. La práctica pide elegir una jugada sobre el tablero. La ayuda progresa desde una idea hasta la pieza de origen, luego el destino y finalmente la jugada con flecha y propósito. Las rondas de variantes, el taller de jugadas y las tácticas personales comparten esta progresión.
3. Si hay una desviación, la comparación completa de la línea y el cálculo opcional de Stockfish se muestran al solicitar la solución. Se puede reintentar desde la misma posición. En ejercicios con alternativas se aceptan las respuestas verificadas disponibles. Recordar una secuencia específica es un objetivo independiente.
4. El control de comprensión, el recuerdo sin ayuda y la aplicación a una réplica diferente usan las posiciones disponibles para esa variante. Las líneas breves no reciben jugadas inventadas para completar un cupo.
5. FSRS programa nuevos repasos. El primer intento registra ayuda y resultado. Los reintentos conservan el primer resultado. El resumen cruza índice, clave de decisión y momento del intento con el historial. Omite las posiciones saltadas y solo muestra mejora si existe una comparación válida. Las sesiones antiguas sin referencias conservan su progreso.

## Adaptación y evidencia

El nivel automático parte del Elo configurado. Dos dificultades o ayudas en las tres últimas oportunidades de la misma decisión reducen un tramo la complejidad. Tres aciertos independientes la elevan un tramo. Los ejemplos vistos con éxito y sin pedir pistas no cuentan como pruebas de memoria. En **Nivel de explicación** se puede cambiar el tramo para la sesión. Esto afecta el detalle del dossier, las marcas de apoyo y el comentario de la Italiana. No modifica el Elo ni el acceso a las variantes.

Las explicaciones causales consultan la posición, el mapa de ataques y las respuestas legales. Distinguen defensa del rey, jaque, jaque doble, mate, escudo de peones, presión doble, apoyos, cambios de control, capturas y recapturas. La geometría de un ataque no demuestra una ganancia forzada. Una advertencia histórica verificada prevalece sobre la explicación posicional. La verificación automática del catálogo comprueba idiomas, orden legal, referencias y procedencia. No equivale a una revisión humana de maestro.

## Reproducción local

Con las dependencias instaladas, ejecutar desde la raíz del proyecto.

```sh
npm test -- test/teaching14.test.ts test/training-checkpoint.test.ts test/lesson-path.test.ts
node scripts/verify-dossiers.mjs --check
npm run build
npm run e2e -- e2e/teaching14.spec.ts e2e/coach.spec.ts e2e/workshop.spec.ts e2e/shuffle.spec.ts e2e/branches.spec.ts e2e/v11-contrast.spec.ts e2e/daily-notation.spec.ts
```

La prueba móvil utiliza un navegador automatizado a 390 × 844. Comprueba la pregunta, el desvío a la Española, la ausencia de la respuesta en textos y etiquetas, la diagonal correcta y el acceso a Continuar. Otra prueba pausa el reloj, recarga sin red, recupera las pistas y completa la posición. El navegador emulado no acredita una prueba en un iPhone físico.
