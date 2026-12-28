# Cómo enseñar una apertura en Tempofoil

Investigación del 27 de diciembre de 2026. La prueba de diseño fue muy concreta. Si ayer resolví la Italiana con c3, ¿me doy cuenta de que hoy el rival atacó e4 con su caballo?

## Qué se probó

Se abrieron 16 rutas públicas en Chromium con una ventana táctil de 390 × 844. También se consultaron las páginas de ayuda y las fuentes públicas de cada producto. En las tres experiencias siguientes se jugaron posiciones sin iniciar sesión.

| Recorrido observado | Qué aporta al entrenamiento |
| --- | --- |
| En [Chessbook](https://chessbook.com/) se omitió la valoración, se eligió 1.e4 y, tras …e5, el tutorial comparó el desarrollo de los caballos. Las ideas y las frecuencias se podían leer por separado. | Al mover, la pregunta debe referirse a lo que cambia sobre el tablero. La [distinción entre olvidar el repertorio y jugar mal](https://wiki.chessbook.com/soft-fails) llevó a nombrar la variante alternativa. Una frecuencia por sí sola no prueba calidad. |
| En la [Italiana de Chessreps](https://www.chessreps.com/es/opening/the-italian-game-oy2wyx0) se jugó 1.e4 e5 2.Cc3, se recibió una corrección y se repitió con Cf3. La respuesta …Cc6 dio paso al desarrollo del alfil. | Mantener visible el último movimiento rival, restaurar la posición y permitir otro intento. Tras 2.Cc3, Tempofoil reconoce la Vienesa. Tras 3.Ac4, muestra cómo el alfil apunta a f7. |
| En la [Caro-Kann de Listudy](https://listudy.org/es/studies/4l04wl-caro-kann-black) se intentó …e5. El ejercicio devolvió la pieza. Con …c6 llegó d4 y una indicación de …d5. | Las flechas ayudan a conocer la línea. Cuando el objetivo es recordarla, la primera pista destaca solo la pieza de origen. El alumno controla cuándo revelar la jugada. |

## Cómo se contrastó con Chess.com

Las rutas de práctica, lecciones, análisis, aperturas y entrenador mostraron un control de acceso al navegador automatizado. Las siguientes observaciones proceden de documentación y ejemplos públicos. No se probaron las funciones que requieren una cuenta.

- Las [lecciones de la Caro-Kann](https://www.chess.com/lessons/learn-the-caro-kann-defense) conectan ideas estratégicas, decisiones de ambos colores y tácticas. La [guía de práctica](https://support.chess.com/en/articles/8724749-what-is-practice-on-chess-com) permite elegir bando para seguir jugando. El resumen de Tempofoil lleva a otra posición de la misma familia cuando es posible y permite jugar contra el motor conservando el color.
- Los [cursos](https://www.chess.com/news/view/announcing-courses), el [repaso por movimiento](https://support.chess.com/en/articles/10319322-how-does-the-spaced-repetition-scheduling-work) y las [líneas informativas](https://support.chess.com/en/articles/10319277-what-are-informational-lines) sugieren separar material de consulta y objetivos de recuerdo. La variante histórica sigue disponible en el explorador. Las jugadas ya marcadas como errores tienen una corrección para entrenar.
- El [puzle diario](https://support.chess.com/en/articles/8708990-how-does-the-daily-puzzle-work) y el [entrenador](https://support.chess.com/en/articles/10877257-how-do-i-play-against-the-coach) muestran ayudas durante la acción. La [explicación de las evaluaciones](https://support.chess.com/en/articles/8379354-computer-evaluation-numbers-on-chess-com-like-2-25) informa la lectura de signos. En Tempofoil el blanco se representa con el signo positivo. La barra gira con el tablero y conserva la perspectiva numérica. Su altura utiliza una escala propia y acotada. El valor mide ventaja estimada en unidades de peón, sin equivalencia porcentual de victoria.
- La [Italiana](https://www.chess.com/openings/Italian-Game) y la [Caro-Kann del avance](https://www.chess.com/openings/Caro-Kann-Defense-Advance-Variation) ofrecen dos buenos ejemplos de cómo una apertura se entiende por casillas. En Tempofoil, las preguntas y las explicaciones se escribieron para la posición real. El motor y las marcas proceden de cálculos propios.

## Otras referencias y límites

El [código de las lecciones de Lichess](https://github.com/lichess-org/lila/blob/master/ui/analyse/src/study/gamebook/gamebookPlayCtrl.ts) separa la pista, la solución y el reintento. [ChessTempo](https://chesstempo.com/blog/26/opening-trainer-updates) permite volver a una rama. Por eso, abrir una explicación ampliada en Tempofoil pausa la respuesta automática, y al cerrar una sesión se puede repetir solo lo fallado en ella. El navegador automatizado encontró restricciones en ambas webs.

[Chessable](https://www.chessable.com/es) mostró su introducción pública. [Listudy](https://listudy.org/en/blog/learning-chess-openings) y [Chessbook](https://wiki.chessbook.com/recommended-moves) aportaron criterios de repaso. El primer contacto guiado sigue sin sumar XP. Las preguntas aplicadas y el recuerdo de una secuencia exacta usan registros de memoria separados.

Se revisaron también los [recorridos anteriores de OpeningCraft y Duolingo](../design/competitive-ux.md) y el [análisis de Aimchess y DecodeChess](../platform/research.md). La nueva visita a DecodeChess devolvió un aviso de indisponibilidad. No se equipara la evidencia de una página pública con una prueba de usuario dentro de una cuenta.

## El criterio del entrenador

Un [estudio experimental con principiantes](https://doi.org/10.1016/j.cedpsych.2006.01.001) comparó la predicción y la explicación durante el estudio de un final de rey y torre. La combinación motivó pedir una decisión y luego comprobar su sentido. Ese trabajo estudió finales. Su utilidad para aprender aperturas sigue siendo una hipótesis que hay que evaluar con jugadores.

Los trabajos sobre [recuperación activa](https://pubmed.ncbi.nlm.nih.gov/16507066/), [práctica espaciada](https://pubmed.ncbi.nlm.nih.gov/21574747/) e [intercalado de categorías](https://pubmed.ncbi.nlm.nih.gov/23138567/) respaldan ensayar el recuerdo sin ayudas y comparar opciones parecidas. El indicador de éxito futuro sería acertar sin pista en otra fecha y ante otra respuesta del rival. La cobertura de software no mide una mejora de Elo.

## Cómo se aplicó el tuit de Nero

Se revisaron las siete referencias del [tuit](https://x.com/neropursue/status/2137154031881466361). La implementación usa componentes y SVG originales de Tempofoil.

| Referencia | Decisión |
| --- | --- |
| [Arc UI](https://uiarc.dev/) y [Bencho](https://bencho.dev/) | El indicador de tres fases combina icono, texto, color y subrayado. El interruptor de respuesta automática cambia al instante. Los botones principales dan respuesta al pulsar. |
| [Transitions.dev](https://transitions.dev/) y [Affect UI](https://www.affectui.com/) | El texto pasa de consigna a pista y explicación en el mismo sitio. Una entrada de 170 ms acompaña el cambio. El movimiento reducido mantiene el cambio de estado sin animarlo. |
| [BoardUI](https://www.boardui.com/) | El progreso por decisión y la fase del curso tienen niveles visuales distintos. La primera pantalla prioriza el tablero y una sola acción de ayuda. |
| [HorizonX](https://horizonx.so/) y [Grainient](https://grainient.supply/) | Al estudiar fondos y texturas se descartaron los efectos animados junto a las piezas. El contraste se concentra en la silueta, el último movimiento, la casilla objetivo y la barra. |

Se conservaron las preferencias de tablero guardadas y se añadió un tablero clásico verde y crema para perfiles sin elección previa. No se incorporaron paquetes, gráficos ni código de las bibliotecas del tuit.

