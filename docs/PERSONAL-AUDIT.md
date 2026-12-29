# Revisión independiente de los cursos y sus ejercicios

## Repetir las comprobaciones

Con Node 24 o posterior y las dependencias instaladas, ejecutar desde la raíz del proyecto.

```sh
node scripts/personal-audit.mjs --engine > personal-audit.json
```

La salida estándar es un informe JSON. La salida de errores de la terminal indica el avance por paquetes. Un fallo de integridad, una declaración refutada o un ejercicio incorrecto terminan con código distinto de cero. La opción `--engine` añade búsquedas independientes con el Stockfish instalado. La opción `--logs` requiere los registros de generación locales y compara las cifras, jugadas y continuaciones de las candidatas con sus búsquedas UCI y las observaciones humanas originales. Para comprobar una copia publicada sin estos ficheros privados de trabajo se puede omitir `--logs`.

El auditor no importa el índice de aperturas ni las funciones de generación, clasificación, explicación y validación del currículo. Carga los cinco TSV fijados localmente. Reconstruye con chess.js las secuencias, las claves por posición, las jugadas UCI y los identificadores. La normalización incluye turno, enroques y captura al paso legal. Contrasta las transposiciones y las relaciones por prefijo, la revisión, la huella del WASM y el contenido y tamaño de cada paquete. Comprueba directamente el generador de preguntas que utiliza la aplicación. Evalúa el contrato de cada ejercicio, sin simular cientos de miles de interacciones táctiles.

## Pruebas de ajedrez

- **A. Italiana.** La referencia corta conserva las once medias jugadas hasta 6.cxd4. Se exige la continuación exacta 6...Bb4+ 7.Bd2 Bxd2+ 8.Nbxd2 d5. La comprobación examina la preparación de d4 con c3, el ataque al alfil en c5, la diagonal del jaque, el bloqueo y la posibilidad de un peón aislado en d4. Para 7.Nc3 se comprueba en el tablero que tras 7...Nxe4 el caballo de c3 no puede recapturar porque descubriría al rey de e1.
- **B. Española.** Se distingue la variante legítima 3.Bb5 de la referencia italiana, cotejando la posición y el comentario específico. Esta prueba de datos se complementa con las pruebas de navegador para el recuerdo a ciegas.
- **C. Siciliana.** Hay comprobaciones individuales para Najdorf, Dragón, Dragón acelerado, Clásica, Scheveningen, Sveshnikov, Alapin, Smith-Morra, Smith-Morra aceptado y Cerrada. Se usa la variante Sveshnikov de Lasker-Pelikan, sin confundirla con Anti-Sveshnikov. El auditor exige llegar a la jugada 25 en estos casos o probar la terminación reglamentaria.
- **D. Caro-Kann.** Los casos específicos cubren el avance, el cambio, la clásica con 3.Nd2, el ataque Panov con 4.c4 y la variante Maróczy con 3.f3. El resto de la familia pasa por la misma reproducción exhaustiva. En C y D se controlan el cambio desde la teoría hasta la práctica y los conceptos disponibles para cada color. El conteo de conceptos no mide por sí solo la utilidad de un plan.
- **E. Partidas personales.** [Pruebas del motor y del tablero](PERSONAL-REVIEW.md).
- **F. Variantes poco frecuentes.** Se excluyen referencias principales, ejemplos locales, las familias utilizadas en A–D y las líneas con descendientes exactos. La última jugada de la línea debe tener como máximo dos observaciones en la muestra humana disponible. Es un criterio local de baja presencia, no una frecuencia mundial. Se ordena cada tomo ECO por el SHA-256 de la semilla fija y el identificador y se toman las primeras 20 filas de cada tomo. La lista completa se puede consultar en el campo `sample` del informe JSON.
- **G. Base completa.** Se reproducen ambas ramas cuando hay una corrección. Una advertencia histórica anterior a la corrección no es una pregunta de memoria. Se exigen posición anterior, jugada previa, una solución legal y preguntas para ambos bandos. El recuento comprobado descuenta esas demostraciones y no multiplica la cantidad de decisiones por el número de modalidades.

## Alcance de la comprobación

Cada paso debe tener concepto, destino resaltado, resumen, estrategia, cálculo y recordatorio en dos idiomas. Se buscan textos vacíos, marcadores de plantilla y traducciones idénticas. Para las frases que hacen afirmaciones comprobables se contrasta directamente con el tablero una selección de ataques, coberturas, líneas abiertas, enroques, respuestas únicas y continuaciones. Se buscan mates en una en cada raíz y se reproducen las ramas candidatas. Un mate a más jugadas o una compensación estratégica pueden requerir análisis adicional. Una cifra extrema sin deterioro en la jugada actual se registra como observación, pues una posición ya puede estar perdida.

La primera calibración detectó un falso rescate en el contragambito Falkbeer. Desde la misma posición tras 6...Qxd5, la comprobación a profundidad 16 prefirió 7.Nd2 (+9 centipeones) a 7.Nc3 (−165) tras 7...Bb4. La primera versión también llevaba a dos variantes del Dragón hiperacelerado hacia la misma secuencia de mate. Estos casos motivaron la comprobación independiente de avisos y rescates, la búsqueda reforzada en posiciones críticas y la revisión de los finales generados.

## Comprobaciones de posición en la muestra F

Además del barrido automático, se contrastaron cinco ejemplos de la muestra con el tablero al final de la continuación, uno por tomo.

| Tomo e identificador | Comprobación |
| --- | --- |
| A · `986e6a1334cdef42` | En la defensa India checa, ...g6 aparta el peón de g7 del escudo inmediato del rey negro en g8. |
| B · `a45967c53d673da2` | En el gambito Westermann, ...Nc6 ataca al caballo de d4 y las blancas no cubren d4. |
| C · `e8f8b3e769badf97` | En la variante Fraser del gambito de rey, ...Bf6 ataca al caballo de g5. Desde d2 hay una defensa blanca. |
| D · `b39abf458cd53a0d` | En el ataque Torre, el alfil de d6 apunta a a3. El peón blanco está defendido desde b3 y b2. |
| E · `4b5868c94ac9a3a8` | En la defensa ucraniana de la India de rey, ...e4 despeja la diagonal de g7 hacia b2. |

## Resultado de la ejecución verificada

`node scripts/personal-audit.mjs --logs --engine` terminó con código 0 en 106 segundos locales. Se usaron el catálogo `48a8c0e733facfdc9a3723fe882e51ec28014074`, Stockfish Lite 19.0.2 y los paquetes con huella de generación `a4ad659399afe0528969b4af4caad3b9f75107bc32ee31a69a2ef35ea2200b70`. El informe JSON se generó en `output/personal/review/audit-final.json`. La cobertura individual está en [coverage.json](personal/coverage.json).

| Verificación | Resultado |
| --- | ---: |
| Paquetes leídos íntegros | 162 |
| Secuencias oficiales comprobadas | 3.865 |
| Familias, nombres y ECO distintos | 149 / 3.177 / 500 |
| Medias jugadas de origen preservadas | 37.700 |
| Relaciones de transposición dirigidas | 833 |
| Líneas principales oficiales con al menos 40 medias jugadas | 155 de 155 |
| Variantes oficiales restantes con al menos 30 | 3.708 de 3.710 |
| Secuencias oficiales con al menos 50 | 908 |
| Medias jugadas oficiales con explicación en ambos idiomas | 163.993 |
| Decisiones oficiales practicables con blancas y negras | 82.020 + 82.022 = 164.042 |
| Ejemplos locales adicionales, fuera de los totales oficiales | 3, con 130 medias jugadas |
| Alertas históricas y ramas de corrección | 288 y 263 |
| Demostraciones de riesgo excluidas al contar las preguntas | 19 |
| Candidatas contrastadas con la búsqueda UCI, incluidas repeticiones y correcciones | 526.507 |
| Comprobaciones específicas de frases y líneas impresas | 265.733 |
| Incumplimientos de las comprobaciones programadas | 0 |

La muestra F contiene 100 líneas de las 1.511 elegibles, con 4.098 medias jugadas en conjunto. Cada una alcanza entre 40 y 56 medias jugadas y tiene al menos 37 resúmenes distintos en español. Once incluyen una rama de corrección. Esto acredita la variedad en la muestra según ese criterio y deja pendiente la valoración humana exhaustiva del contenido.

Los tres finales anteriores al objetivo corresponden a mates demostrados. El mate del loco acaba en la cuarta media jugada, el mate de los guardiamarinas en la 19 y el gambito Young en la 37. Las ramas de corrección duran 40, 50 y 50 medias jugadas respectivamente. En el gambito Young la demostración preserva 10...fxe3 y la práctica cambia a 10...Ne7. Todas las ramas identificadas de los grupos C y D llegan a 50 medias jugadas.

### Contraste de búsquedas

- Tras el jaque de la Italiana, la búsqueda independiente D16 dio +3 centipeones para 7.Bd2 y −43 para 7.Nc3 con búsqueda restringida. Tras 7.Nc3, 7...Nxe4 fue la primera opción, +46 para negras. La continuación incluye 8.O-O Bxc3. En la posición de B, 3.Bb5 fue la primera opción a D16, +36 para blancas.
- En el Dragón hiperacelerado, la segunda versión incluye 10...Qf5 en los tres trayectos afectados, contrastada a D15. En el contragambito Falkbeer se conserva 7.Nd2. La corrección anterior a 7.Nc3 se descartó.
- En cuatro apariciones de dos posiciones, una búsqueda restringida a D9 superó en más de 50 centipeones la primera línea MultiPV. Una comprobación adicional a D16 de 4...Qg5 y 7.Bc4+ dio pérdidas de 37 y 58 centipeones al comparar la primera opción con la jugada restringida, ambas debajo del umbral de aviso de 100. Un análisis de mayor profundidad puede cambiar el orden.
- En 163 pasos posteriores al catálogo la valoración absoluta de la posición superó o igualó cinco peones. Esto incluye cinco posiciones en la secuencia final de mate del gambito Young. La cifra describe el desequilibrio acumulado. No se encontró ninguna elección automática con una pérdida de 100 centipeones o más en los datos de su propia raíz. La profundidad más común de las continuaciones automáticas fue D8. Las verificaciones no prueban optimalidad ajedrecística absoluta.
