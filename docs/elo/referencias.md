# Qué mide el Elo estimado de una partida

**¿Qué rating tenían los jugadores que tomaron decisiones parecidas a las tuyas en este ritmo?** Esa es la pregunta que responde Tempofoil. La cifra usa la escala de Lichess, incluso al analizar un PGN de Chess.com. Tu rating de cuenta permanece intacto.

## Por qué la precisión no basta

[Chess.com explica que Game Rating](https://support.chess.com/en/articles/10773754-how-is-game-rating-calculated-in-game-review) compara la calidad de tus jugadas con lo esperable a tu nivel. Advierte de la variación entre partidas y de las dificultades con rivales muy dispares. Su guía no publica la ecuación completa. [CAPS2](https://support.chess.com/en/articles/8708970-how-is-accuracy-in-analysis-determined) mide cuánto se acercan las jugadas a las recomendaciones del motor. Dos partidas con idéntica precisión pueden exigir decisiones muy distintas.

[Regan y Haworth](https://cse.buffalo.edu/~regan/papers/pdf/ReHa11c) estudiaron la fuerza de juego a partir de las decisiones y las alternativas evaluadas por un motor. [Omori y Tadepalli](https://arxiv.org/abs/2409.11506) observaron que el tiempo restante ayudaba a predecir el rating, especialmente en ritmos rápidos. Tempofoil distingue [ritmos según el tiempo inicial y el incremento](https://lichess.org/faq#time-controls). Probamos por separado las jugadas solas y las jugadas con tiempos. El reloj entra en la estimación únicamente cuando sus lecturas son coherentes y hay evidencia de que mejora ese ritmo.

## Comparación con tu propio nivel

Una partida de Chess.com y otra de Lichess se pueden analizar con el mismo motor. Convertir el resultado a puntos de una cuenta de Chess.com requeriría una calibración independiente en esa población. Aplicar una cantidad fija para pasar de una escala a otra puede hacerte creer que mejoraste o empeoraste solo por cambiar de servidor.

Por eso, para saber si hoy tomaste mejores decisiones que de costumbre, compara la estimación con **tu media en las partidas anteriores**. Tempofoil usa únicamente partidas comparables del mismo jugador y la misma plataforma. El indicador de rendimiento personal también contrasta cuánto perdiste en posiciones parecidas por fase y dificultad. La [metodología de rendimiento](../review/performance.md) explica cómo selecciona esas posiciones.

## Cómo se contrasta la estimación

1. La [base abierta de Lichess](https://database.lichess.org/) ofrece partidas bajo licencia CC0. Sus etiquetas de Elo contienen valoraciones Glicko-2. Las [poblaciones y escalas de los servidores](https://lichess.org/page/rating-systems) difieren, por lo que una diferencia de puntos entre plataformas no mide tu progreso.
2. Tempofoil aplica la [transformación de centipeones a Win%](https://lichess.org/page/accuracy) antes y después de mover, desde el punto de vista de quien juega. El [modelo propio](../../src/domain/rating-quality.ts) considera la frecuencia y magnitud de las pérdidas, su momento y las respuestas a jaques. Exige diez decisiones útiles y excluye las forzadas. Desconoce el resultado y los ratings de ambos jugadores al estimar.
3. El [protocolo de validación](../../scripts/game-rating/fit.mjs) separa ajuste, calibración, selección del modelo, réplica y prueba final. Los cinco grupos usan jugadores distintos y las tres últimas fases usan bloques separados de un mes posterior. Compara el error absoluto con el de asignar a todos la mediana del ritmo. Los rangos describen los percentiles 10 y 90 del grupo de referencia.

El error mide la distancia al rating registrado en Lichess. Una sola partida no revela con certeza la fuerza habitual. Las estimaciones tienden hacia la media y pueden sobrevalorar a principiantes o infravalorar a expertos. La selección de partidas con análisis público y las diferencias entre ese análisis y el Stockfish local también limitan la comparación.
