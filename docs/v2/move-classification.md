# Criterio local de clasificación

La versión `tempofoil-wdl/5` usa datos de [Stockfish](https://github.com/official-stockfish/Stockfish/blob/master/src/uci.cpp) y conserva la lectura de informes anteriores. El motor devuelve puntuaciones desde el turno activo. El adaptador cambia el signo y permuta victorias y derrotas cuando juegan negras, para guardar todos los valores desde blancas. Al valorar la decisión se vuelve al punto de vista de la persona que movió.

Se calcula el resultado esperado como victorias más la mitad de tablas, dividido por el total de casos. El [modelo WDL de Stockfish](https://github.com/official-stockfish/WDL_model) describe resultados entre motores. Es una referencia posicional, sin calibración individual para un jugador de 1200. Cuando falta WDL en alguna rama no terminal se aplica a ambas la misma aproximación logística de centipeones con escala 210. Los mates se valoran por su signo y conservan la distancia. Se ignoran puntuaciones UCI de cota y se compara la jugada real con la mejor desde la misma raíz y profundidad completada.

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

- **Brillante** exige aceptación concreta del sacrificio, una línea coincidente de compensación, una alternativa medida y una diferencia real frente a ella. La mera pérdida temporal de una pieza no basta.
- **Gran jugada** exige una diferencia de al menos 15 puntos frente a la segunda candidata y un resultado significativo para quien mueve. La separación usa una escala común incluso si falta una distribución WDL.
- **Astuta** requiere una doble amenaza y una comprobación independiente de la diferencia entre respuestas del oponente.
- **Omisión** requiere que se pierda una oportunidad concreta de mate o ventaja material ganadora. Una diferencia de evaluación, por sí sola, no demuestra el motivo.

Las distinciones especiales requieren verificación y evidencia legal. La explicación de la categoría se consulta en **¿Por qué?**. Los valores de precisión del proveedor se conservan aparte. Ni las etiquetas ni las mediciones locales pretenden reproducir CAPS2 o el rating de partida de Chess.com.
