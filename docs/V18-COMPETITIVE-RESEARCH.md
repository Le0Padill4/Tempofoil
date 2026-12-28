# Qué conviene enseñar antes de pedir una jugada

Revisión del 28 de diciembre de 2026. Probamos páginas públicas con Playwright a 390 × 844 píxeles CSS en un navegador de escritorio. Usamos perfiles desechables, sin registrar cuentas, conectar partidas de terceros ni entrar en cursos de pago. Las observaciones describen lo alcanzado en esa sesión. Las decisiones de producto son hipótesis para comprobar en Tempofoil. Este estudio no mide mejoras de Elo.

## Chess.com en móvil

El acceso directo a [problemas](https://www.chess.com/puzzles) devolvió HTTP 403. Las siguientes conclusiones se basan en las cuatro guías oficiales. No se probó la aplicación nativa.

| Fuente | Comportamiento documentado | Criterio para Tempofoil |
| --- | --- | --- |
| [Revisión móvil](https://support.chess.com/en/articles/10328363-how-do-i-use-game-review-on-the-app) | Tras la partida hay un resumen, una gráfica y una valoración breve. El jugador puede explorar la consecuencia, consultar la mejor jugada o reintentar con una pista. El comentario puede ocupar espacio de otros controles. | A 390 px, mantener tablero, una idea del entrenador y las dos acciones principales visibles. Reservar las variantes extensas para una ampliación. |
| [Revisión en la web](https://support.chess.com/en/articles/8584089-how-does-game-review-work) | Se puede recorrer la partida o saltar a jugadas clave, ver su clasificación y evaluar una alternativa. | Al cambiar de jugada, sincronizar posición, comentario, valoración y turno. Al volver de la variante, recuperar la jugada real. |
| [Lecciones](https://support.chess.com/en/articles/8609703-how-do-lessons-work-on-chess-com) | La ruta orienta al alumno y la biblioteca permite elegir cursos. La lección combina contenido y práctica. | Mostrar un objetivo y una demostración antes de pedir recuerdo. Permitir elegir un tema desde Aprender. |
| [Problemas](https://support.chess.com/en/articles/8608686-how-do-puzzles-work-on-chess-com) | Distingue progreso, puntuación y uso de ayuda. Ofrece problemas diarios y competencia. | Conservar el primer intento. Una respuesta tras la solución debe figurar como asistida. Ofrecer otra posición del mismo concepto para comprobar su aplicación. |

## Otras plataformas

| Producto | Evidencia y alcance | Decisión de diseño |
| --- | --- | --- |
| [Chessreps, Italiana](https://www.chessreps.com/es/opening/the-italian-game-oy2wyx0) | Al seleccionar Fundamentos apareció la explicación de e4. Pedir pista cambió el control a resolver. Resolver pasó a la decisión del caballo. | Dar ayudas graduales. Al saltar, guardar el punto que requiere repaso aunque avance la lección. |
| [Listudy, Caro-Kann con negras](https://listudy.org/es/studies/4l04wl-caro-kann-black) | La primera posición ya incluía e4. La pantalla mostraba la respuesta c6 y accesos al motor y al análisis. Probamos la pista. | Automatizar al rival. En demostración se permite enseñar el destino. En práctica independiente la flecha solo aparece al pedirla. |
| [Chessbook](https://chessbook.com/) | En el tutorial elegimos 1200. Se ofrecieron e4, d4, Cf3 y c4 con una razón por jugada y otra vía para elegir libremente. Se podía omitir el nivel. La página pública describe priorizar respuestas faltantes por frecuencia. | En la edición de repertorio dar contexto sobre cada alternativa. Ordenar huecos por partidas observadas y mostrar el denominador. |
| [ChessTempo](https://chesstempo.com/opening-training/) | El navegador recibió 403. El sitio oficial documenta repaso espaciado y la detección del punto de desviación. | Abrir la primera decisión no preparada y permitir añadir una respuesta al repertorio. Distinguir desviarse de perder ventaja. |
| [Lichess](https://lichess.org/practice) | El navegador recibió 403. El catálogo público consultado por web agrupa posiciones por temas, con finales de peones y de torres separados. | Dar objetivos concretos por familia y requisitos de entrada. Verificar la solución desde la posición inicial de cada ejercicio. |
| [Chessable](https://www.chessable.com/) | Vimos el catálogo, registro y acceso, y la explicación pública de aprendizaje y revisión. No probamos el planificador privado. | Diferenciar estudiar, recordar de forma independiente y retener. Programar el repaso por decisión y bando. |
| [Chessly](https://chessly.com/) | En la portada vimos el acceso al catálogo de aperturas y habilidades y una presentación de los ejercicios. | Combinar itinerario guiado y práctica por tema. Permitir retomar una sesión desde Hoy. |
| [Aimchess](https://aimchess.com/try) | Al iniciar la prueba apareció Chess.com como proveedor y el botón de informe quedó inactivo sin usuario. La [descripción pública](https://aimchess.com/) explica propuestas semanales y ejercicios a partir de errores. No se envió un usuario. | Mostrar primero la oportunidad concreta, el tamaño de la muestra y un ejercicio. Ofrecer práctica básica si faltan partidas. |
| [Duolingo](https://www.duolingo.com/start) | Observamos el acceso de usuario existente, una bienvenida con progreso y el anuncio de cuatro preguntas. La [ruta](https://blog.duolingo.com/new-duolingo-home-screen-design/) y el [repaso](https://blog.duolingo.com/spaced-repetition-for-learning/) combinan material nuevo y conocido. | Preguntar solo lo necesario para la siguiente actividad. Retomar la selección incompleta antes de asignar una lección. |

## Decisiones que deben comprobarse en cada entrega

- **1.4**. Al volver al día siguiente, una sola acción debe recuperar la posición, las ayudas y el reloj. Antes de jugar hay que entender para qué sirve el movimiento. Una sesión con cero aciertos independientes identifica qué reforzar. La animación acompaña la pieza y permite reducir el movimiento.
- **1.5**. Una respuesta del entrenador debe enlazar la partida y posición que la sustentan. El informe semanal distingue reiteración exacta de un hábito temático y avisa cuando falta evidencia.
- **1.6**. Conservar órdenes distintos que alcanzan una posición equivalente. Permitir practicar la respuesta rival más habitual o explorar otra sin alterar la partida guardada.
- **1.7**. En cada tema, después del ejemplo guiado pedir una decisión a ciegas y volver a comprobar el mismo concepto con otra posición. Medir cuántos aciertos se mantienen sin ayuda.
- **1.8**. Las [misiones entre amigos](https://blog.duolingo.com/friends-quests/) y [clasificaciones semanales](https://blog.duolingo.com/duolingo-leagues-leaderboards/) se estudiaron mediante documentación. Proponer retos voluntarios, con consentimiento y periodo visible. Verificar permisos y resultados en el servidor. La actividad privada y el entrenamiento individual deben seguir disponibles sin competir.

Los registros locales de navegación están en `output/v18/research`. Los enlaces permiten revisar cada fuente. Las referencias de producto justifican las preguntas de diseño, no certifican las implementaciones. Los textos, gráficos, ejercicios y criterios de puntuación deben ser propios.
