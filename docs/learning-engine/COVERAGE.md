# Cobertura, pruebas y limitaciones

Las cifras de contenido salen de `coverage.json`, que genera `node scripts/pedagogy/coverage.mjs --write` al recorrer el catálogo completo.

## Aperturas

| Medida | Cantidad |
| --- | --- |
| Líneas del catálogo, todas conservadas | 3.865 |
| Secuencias distintas explicadas | 8.801 |
| Posiciones distintas | 7.983 |
| Familias con perfil | 149 de 149 |
| Perfiles | 155 (33 principales y 122 breves) |

| Origen de la explicación de cada secuencia | Cantidad |
| --- | --- |
| Revisada por una persona | **0** |
| Con nota escrita por un agente para esa familia | 1.120 |
| Solo por reglas sobre el tablero | 7.681 |
| Sin explicación | 0 |

Aparte, 8.719 secuencias tienen el respaldo del análisis guardado del catálogo. Las otras 82 llevan un aviso porque el análisis encuentra una jugada claramente mejor: figuran como inciertas.

La mayoría de las explicaciones de apertura son por reglas. Dicen qué cambia en el tablero, no la historia ni la teoría de la variante.

## Academia

| Módulo | Lecciones | Ejercicios |
| --- | --- | --- |
| Fundamentos | 13 | 86 |
| Táctica | 16 | 100 |
| Finales | 15 | 90 |
| Juego posicional | 14 | 70 |
| Estructuras | 12 | 61 |
| Sacrificios | 7 | 42 |
| Cálculo | 9 | 57 |
| Visualización | 8 | 50 |
| **Total** | **94** | **556** |

Hay 80 conceptos, 250 ejemplos resueltos y 545 posiciones distintas en los ejercicios.

| Cómo se comprobó la respuesta | Ejercicios |
| --- | --- |
| Stockfish 19, profundidad 16 | 292 |
| Tabla de finales | 120 |
| Mate comprobado en el tablero | 20 |
| Regla comprobada en el tablero | 28 |
| Solo criterio editorial y revisión de otro agente | 96 |

## Revisión

Los textos los escribieron agentes de IA y los leyeron otros agentes independientes. Se corrigieron los errores que encontraron. **Ningún entrenador ni hablante nativo los ha revisado.** Las pruebas automáticas demuestran que las jugadas son legales y que las soluciones se sostienen. No demuestran que una lección enseñe bien.

## Pruebas

| Prueba | Resultado |
| --- | --- |
| Tests del motor de aprendizaje (7 archivos) | 120 pasan |
| Tests que ya existían | 340 pasan, 1 omitido, 1 falla |
| Pruebas de navegador, en Microsoft Edge | 102 pasan |
| Formato, lint, tipos, compilación y `verify-release` | Correctos |

El test que falla es `account.test.mjs`. Necesita crear un enlace simbólico, y la cuenta de Windows usada no tiene ese permiso. Fallaba igual antes de este trabajo. No se modificó ningún test existente.

Con el equipo muy cargado, un test de `variation-practice` y cuatro de navegador superaron su límite de tiempo. Repetidos a solas, pasaron.

## Limitaciones

- **Nivel:** en una muestra de 82 jugadas, las explicaciones para 1600 y 2100 fueron iguales en 81, y las de 1200 y 1600 en 47. La adaptación se nota sobre todo entre principiantes y nivel medio.
- **Preguntas de dos opciones:** 20 ejercicios solo tienen dos. Se pueden acertar por azar, y sus pistas de nivel 2 y 3 son consejos de método.
- **Retos con clasificación:** las soluciones de la academia viajan con la app. Para competir en serio hacen falta posiciones reservadas en el servidor.
- **Tutor:** entiende 11 tipos de pregunta. Con otras ofrece temas para elegir.
- **Detectores de errores:** sin análisis guardado solo funcionan los tácticos. Con menos de tres partidas el resultado es una pista, no un hábito.
- **Interfaz:** ninguna pantalla usa todavía el motor. No se ha probado con alumnos ni en un teléfono.
- **Reto semanal por familia:** necesita diez posiciones distintas. De las 134 familias con menos de 60 líneas, 49 llegan a ese número con la semilla probada. Las demás devuelven `no-evidence`.
- **Velocidad:** medida en un PC, no en un teléfono. Explicar una jugada tarda unos 15 ms. Tardan más: analizar 20 partidas por primera vez (2 s; después se reutiliza), el reto de repertorio con 40 líneas (3 s), el reto semanal (1 s) y revisar un repertorio de 40 líneas (0,7 s). Conviene ejecutarlas en un worker.
