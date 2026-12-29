# Cómo enseña Tempofoil

## Explicación de una jugada

`src/domain/understanding` funciona en el dispositivo. `explainMove` recibe la posición **antes** de decidir en FEN, la jugada en SAN canónica y, si existen, el historial anterior, la continuación posterior, la apertura y el Elo. El historial no sustituye a la posición. La interfaz conserva la SAN inglesa en los datos y aplica `formatLesson` al mostrar textos con la notación elegida.

1. `facts.ts` aplica la jugada con chess.js y obtiene dos tableros. Conserva el bando que mueve, las casillas cubiertas y abandonadas, el material, las piezas atacadas, los defensores, el refugio del rey, las estructuras de ambos bandos, los jaques y las jugadas legales. Una captura al paso registra la casilla del peón retirado. La movilidad legal de cada posición corresponde al jugador que tiene el turno en ella.
2. `tactics.ts` y `strategy.ts` convierten los cambios en ideas ordenadas. Una línea geométrica puede señalar una clavada o un ataque doble. Las recapturas y los mates en una se comprueban con movimientos legales, incluso cuando la pieza que apunta a una casilla está clavada. Los planes estratégicos, las piezas potencialmente restringidas y la compensación por material son interpretaciones para investigar. La presencia de un motivo por sí sola no acredita una ganancia forzada.
3. `editorial.ts` añade notas originales emparejadas por posición y jugada, más las notas ya presentes en la aplicación. Sus ejemplos se reproducen antes de usarlos. `plans.ts` distingue los planes de ramas como Najdorf, Dragón, Dragón acelerado, Sveshnikov, Alapin y las variantes de la Caro-Kann. Una transposición puede compartir explicación conservando el orden de la partida.
4. `index.ts` ofrece cuatro lecturas en español e inglés. `brief` presenta la idea inmediata, `strategy` amplía el motivo, `deep` estudia la continuación y `remember` propone qué revisar al repetir la posición. El resultado también lleva evidencia, origen, versión, conceptos y hasta tres casillas destacadas.
5. `validateExplanation` reproduce una posición nueva y comprueba, entre otros datos, la jugada, el balance de material, las capturas, las relaciones geométricas, el turno, los mates, el ahogado y el tramo de la continuación que se utilizó. Comprueba además la presencia y diferenciación de los textos de ambos idiomas. Devuelve códigos de error, o una lista vacía si supera estos controles.

Por debajo de 1000 Elo el ejemplo calcula hasta dos medias jugadas posteriores, desde 1000 o con nivel desconocido hasta cuatro y desde 1600 hasta seis. A partir de 1400 puede incluir otra observación táctica o estratégica. Si falta una variante del motor o editorial, se presenta una respuesta **legal** del tablero. Solo se indica que es única cuando se ha comprobado. El módulo no llama a un servicio de IA ni calcula una puntuación de Stockfish. Quien lo invoca aporta la variante verificada cuando dispone de ella.

El informe [de cobertura](personal/coverage.json) separa apariciones con notas editoriales y con explicación generada. Los recuentos incluyen posiciones repetidas en varias ramas. Superar la verificación automática no demuestra que cada interpretación estratégica sea óptima ni equivale a una revisión humana de todos los textos. Una FEN aislada tampoco permite reconstruir una triple repetición.

## Academia personal

Los diez cursos de `src/domain/subjects/catalog.ts` abarcan fundamentos, táctica, finales, juego posicional, peones, sacrificios, cálculo, visualización, defensa y medio juego. Cada curso presenta un objetivo, nivel, requisitos previos orientativos, errores frecuentes y tres actividades. En total son 30 actividades. Algunas comparten un tablero para plantear tareas distintas, como reproducir un mate con las piezas o calcular la línea completa sin moverlas.

- **Ejemplo guiado.** La demostración avanza jugada a jugada y explica los cambios. Se puede volver al ejercicio y jugar directamente. Para principiantes se añade el objetivo general al enunciado. En nivel avanzado la corrección explica otro aspecto de la posición.
- **Práctica independiente.** El jugador mueve o escribe la respuesta y el sistema reproduce al rival cuando corresponde. En cálculo se valida toda la secuencia. En visualización se oculta el tablero antes de escribir.
- **Aplicación.** Se ensaya la idea en otro ejemplo. Al terminar se puede volver a las tarjetas vencidas, a una decisión de una partida analizada o al mismo tablero del repertorio, cuando existen.

`personal-academy.ts` sirve las lecciones mediante el contrato local. Comprueba versión, tablero inicial, turno, historial y FEN actual. El sufijo del ejercicio identifica su etapa y se conserva al cambiar de idioma. Las tres primeras pistas ofrecen el objetivo, la pieza y su origen. La cuarta petición muestra explícitamente la solución. Las jugadas legales fuera de la línea se tratan como alternativas salvo que se compruebe una consecuencia como permitir mate en una o ahogar al rey. Se aceptan mates inmediatos equivalentes en ejercicios de remate y las tres casillas clave del ejemplo de rey y peón.

`subject-review.ts` registra la primera respuesta de cada decisión en el planificador FSRS de la aplicación. Un intento fallido se conserva aunque se corrija enseguida. Los pasos guiados y las pistas cuentan como práctica con ayuda. Repetir una respuesta correcta antes de su vencimiento no da puntos adicionales. En cálculo se evalúa la secuencia como una unidad y se programa la primera decisión para repaso en tablero. La versión de curso, los pasos ya evaluados y los intentos se guardan con la sesión.

Las conexiones con partidas usan decisiones del propio bando que cumplen el umbral de evidencia del análisis. Se buscan coincidencias de posición, tema medido o fase en el caso de finales y medio juego. Se excluyen las demostraciones. El apartado **Lecciones vinculadas a tu juego** permite iniciar el tema o volver a la decisión original sin mostrar la respuesta. Los errores del informe de partidas y el editor de variantes guardadas ofrecen el recorrido inverso. La práctica del repertorio abre la jugada guardada por el usuario, sin atribuirle una valoración automática. La búsqueda da prioridad a posiciones idénticas, incluidas transposiciones, y también admite coincidencias de motivo o fase. Se interrumpe al dejar la vista.

## Comprobación local

Desde la raíz, con las dependencias instaladas, se pueden repetir las pruebas de dominio y de navegador.

```sh
npx --no-install vitest run test/understanding*.test.ts test/academy-storage.test.ts test/player17.test.ts
npm run build
npx --no-install playwright test e2e/academy.spec.ts e2e/academy-cards.spec.ts
```

Las pruebas verifican ejemplos de la Italiana y la Española, planes distintos de la Siciliana y la Caro-Kann, el mate omitido en f7, captura al paso, promoción, ahogado y la validación de afirmaciones incorrectas. Recorren ambos idiomas y todos los ejercicios nuevos. El navegador ensaya la ida y vuelta entre temas, errores y repertorio, gestos táctiles a 390 × 844, una respuesta alternativa, el cambio de color, los pasos automáticos y la reanudación sin conexión. La emulación de navegador no certifica el comportamiento de un iPhone físico.
