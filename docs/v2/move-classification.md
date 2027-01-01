# Criterio local de clasificación

La versión `tempofoil-wdl/6` usa datos de [Stockfish](https://github.com/official-stockfish/Stockfish/blob/master/src/uci.cpp) y conserva la lectura de informes anteriores, incluida la versión 5. El motor devuelve puntuaciones desde el turno activo. El adaptador cambia el signo y permuta victorias y derrotas cuando juegan negras, para guardar todos los valores desde blancas. Al valorar la decisión se vuelve al punto de vista de la persona que movió.

Se calcula el resultado esperado como victorias más la mitad de tablas, dividido por el total de casos. El [modelo WDL de Stockfish](https://github.com/official-stockfish/WDL_model) describe resultados entre motores. Es una referencia posicional, sin calibración individual para un jugador de 1200. Cuando falta WDL en alguna rama no terminal se aplica a ambas la misma aproximación logística de centipeones con escala 210. Las tablas reglamentarias puntúan exactamente 50 sobre 100. Los mates se valoran por su signo y conservan la distancia. Cuando dos caminos fuerzan mate, la revisión puede señalar la diferencia de jugadas incluso si la pérdida de puntos es cero. Se ignoran puntuaciones UCI de cota y se compara la jugada real con la mejor desde la misma raíz y profundidad completada.

Se mantienen los intervalos inspirados en los [criterios públicos de Chess.com](https://support.chess.com/en/articles/8572705-how-are-moves-classified-what-is-a-blunder-or-brilliant-etc). Las condiciones especiales y la precisión son locales.

| Categoría ordinaria | Pérdida de puntos esperados sobre 100 |
| --- | --- |
| Mejor | Primera opción o equivalente verificada |
| Excelente | Menos de 2 |
| Buena | Desde 2 y menos de 5 |
| Imprecisión | Desde 5 y menos de 10 |
| Error | Desde 10 y menos de 20 |
| Error grave | Desde 20 |

En una posición no terminal, para considerar dos elecciones equivalentes se exige una diferencia de hasta 40 centipeones y una pérdida inferior a 2 puntos. Así se evita interpretar como equivalente una cesión material grande cuando ambas ramas están ganadas. El estado de libro y la calidad se calculan por separado. Una jugada forzada o incierta no aporta a la precisión.

- **Brillante** exige aceptación concreta del sacrificio, una línea coincidente de compensación, una alternativa medida y una diferencia real frente a ella. Si la continuación es material, se comprueba que la pérdida persista hasta el final de la variante legal disponible, con un máximo de 16 medias jugadas.
- **Gran jugada** exige una diferencia de al menos 15 puntos frente a la segunda candidata y un resultado significativo para quien mueve. La separación usa una escala común incluso si falta una distribución WDL. Si una opción antes igualada o distinta pasa a ser la única destacada, se pide confirmación antes de atribuirle esta categoría.
- **Astuta** requiere una doble amenaza y una comprobación independiente de la diferencia entre respuestas del oponente.
- **Omisión** requiere que se pierda una oportunidad concreta de mate o ventaja material ganadora. Una captura al final de la variante queda fuera de esta categoría si una recaptura legal inmediata elimina la ganancia material.

Las distinciones especiales requieren verificación y evidencia legal. La explicación de la categoría se consulta en **¿Por qué?**. Los valores de precisión del proveedor se conservan aparte. Ni las etiquetas ni las mediciones locales pretenden reproducir CAPS2 o el rating de partida de Chess.com.

## Qué cambia al profundizar

Se [comparan dos búsquedas](../../src/domain/review-search.ts) con distintas profundidades completadas. Una diferencia de 12 puntos de pérdida señala un cambio relevante. También se comprueba si se cruzó el umbral de 5, 10 o 20 puntos con una diferencia de al menos 3, 5 u 8 respectivamente. Los cambios de signo o la aparición o desaparición de un mate también se señalan.

Si hay un cambio relevante y una búsqueda arroja al menos 5 puntos de pérdida mientras la otra queda por debajo de 10, la decisión se marca como incierta. Dos búsquedas pueden coincidir en que existe un error claro y discrepar en su gravedad. En ese caso se muestra la valoración de la búsqueda más profunda, con un aviso sobre su variación.

## Del cálculo al tablero

[Revisión](../elo/README.md#seguir-una-decisión-en-el-tablero) usa los mismos resultados de la jugada y de la primera opción que la clasificación. Para explicar un mate inmediato o una pieza indefensa se reproducen ambas elecciones y se enumeran respuestas **legales**, incluidas las recapturas. Si el motor aporta una respuesta a la jugada, se respeta esa variante al señalar una captura. Si solo hay una jugada guardada, se puede demostrar una posibilidad concreta sin atribuírsela al motor. La partida registrada se diferencia de las variantes hipotéticas.
