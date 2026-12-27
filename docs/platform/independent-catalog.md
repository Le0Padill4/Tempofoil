# Revisión independiente de aperturas y ejercicios

La [prueba reproducible](../../scripts/independent-catalog.mjs) parte de los cinco TSV de [Lichess, revisión 48a8c0e](../../catalog/48a8c0e733facfdc9a3723fe882e51ec28014074). Reconstruye las partidas y el grafo sin consultar el informe de cobertura ni ejecutar el importador. Usa la misma biblioteca de reglas que la aplicación, chess.js. No recalcula las evaluaciones con otro motor.

Desde la raíz del proyecto, con las dependencias instaladas, ejecuta `node scripts/independent-catalog.mjs`. La prueba compara el resultado con [la muestra guardada](sample.json). Tras una actualización intencional, ejecuta `node scripts/independent-catalog.mjs --write`, revisa los cambios del JSON y repite la prueba sin argumentos.

## Catálogo completo

- Coincidieron las 3.865 filas, sus referencias de origen, los nombres oficiales, el ECO, el PGN y las 37.700 medias jugadas reproducidas en SAN estricto con su equivalente UCI y posición.
- Se reconstruyeron 8.801 prefijos no vacíos y 7.983 posiciones incluida la inicial. En las 5.579 posiciones con continuación se compararon los conjuntos de jugadas, con 8.192 aristas. La clave conserva turno, enroques y captura al paso legal.
- Las 19.325 consultas devolvieron la fila esperada al buscar por nombre inglés, nombre español, ECO, secuencia SAN o secuencia UCI. Una comprobación de vocabulario detecta términos ingleses comunes que podrían quedar en las traducciones.
- La revisión detectó títulos que revelaban `dxc4` o `Nge2`. Tras corregir el filtro, hubo cero coincidencias de la solución como palabra completa en los títulos de memoria y problemas para las 110 secuencias que mencionan una jugada propia en su nombre, en ambos idiomas a 1200 Elo.

## Muestra pedagógica

Se seleccionaron 25 líneas por volumen, con 82 códigos ECO y 52 familias. Se incluyeron familias pequeñas, líneas largas, 48 gambitos, ocho trampas y 73 líneas que pasan por al menos una posición alcanzable por otro orden del catálogo. Los grupos se solapan. La selección dirigida permite repetir casos difíciles y no estima una tasa de error estadística.

| Comprobación | Resultado |
| --- | --- |
| Explicaciones de jugadas a 1200 Elo | 1.180 medias jugadas en dos idiomas, 2.360 textos |
| Ataques comprobados sobre el tablero | 311 simples y 30 dobles |
| Estructura | 134 cadenas y 11 casos de peones doblados |
| Táctica | 192 opciones de jaque o captura y 68 recapturas reproducidas |
| Reglas | 35 enroques, 119 capturas, nueve jaques sin mate y dos mates |
| Formación | 246 pares de línea y color con decisiones |
| Tarjetas verificadas | 8.447 instancias al combinar modos, colores y niveles de 700, 1200 y 1850 Elo |

Las instancias incluyen repeticiones entre niveles. En la muestra se comprobó que las 16 jugadas con corrección conservan su lugar histórico y se excluyen de las respuestas aceptadas. En el JSON, `warnings` recoge el número de media jugada desde uno, la jugada histórica y la alternativa. `trial` indica la cantidad de tarjetas de guía, memoria y problema a 1200 Elo para blancas y luego para negras cuando corresponde.

## Ejemplos revisados

- **A00**. La Amar acaba en `1.Nh3` y solo propone una decisión blanca. En el mate del loco se conserva `2.g4 Qh4#`, se practica `2.e4` desde la posición anterior al error y el ejercicio negro termina en mate.
- **B12**. `e4 c6 d4 d5 e5` y `d4 d5 e4 c6 e5` llegan a la misma Caro-Kann del avance. El reconocimiento por posición ofrece `Bf5` en ambos casos y la coincidencia exacta distingue los historiales.
- **B90 a B98**. Cinco secuencias Najdorf de la muestra comparten nombre y mantienen identificadores distintos. En B90, el peón de a6 controla b5.
- **C44**. La secuencia escocesa conserva `8...Bxd1 9.Bxf7+ Ke7 10.Nd5#`. En el ejercicio negro, la alternativa registrada para la captura de dama es `8...Be6`.
- **D08**. Tras `5...dxe3` en la trampa Lasker son legales `Bxb4` y `fxe3`. Solo la segunda recaptura en la casilla e3.
- **E11 y E80**. En la trampa Monticelli, `10.Ng5` ataca e6 y f7. La ficha enumera `Qxg5`, `Bxg2` y `Nxe2` como capturas a calcular. En la Sämisch, `5.f3` apoya e4 y ocupa la casilla natural del caballo de g1.

Las pruebas semánticas contrastan datos concretos de los textos con el tablero y las soluciones. La valoración estratégica de cada frase y la calidad literaria de cada traducción quedan fuera de esta comprobación automática.
