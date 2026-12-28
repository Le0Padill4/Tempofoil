# Cómo se aprende en Tempofoil

## Una sesión a partir de la evidencia

Al entrar en Hoy se consulta la última sesión diaria o lección incompleta. Si hay dos en curso se usa la que se practicó o pausó más recientemente. El perfil conserva posición, orientación, intento, pistas, tiempo activo y pausa. Si el usuario vincula otra identidad que jugó la misma partida, se indica quién tenía el turno en la sesión anterior. Los ejercicios de un perfil ajeno quedan fuera de las recomendaciones automáticas.

Cuando toca preparar una nueva sesión, [la selección diaria](../src/application/daily-guide.ts) considera el informe personal reciente, los repasos vencidos, el plan elegido, los errores sustentados y una mezcla de práctica. Descarta duplicados y prioriza las preguntas nuevas o vencidas. Sin partidas empieza con el alfil de la Italiana. La opción Cambiar entrenamiento permite elegir 5, 10 o 15 minutos y conserva el presupuesto. La duración prevista usa la mediana del tiempo activo reciente. Sin datos de tiempo se muestra una estimación por decisión.

El alumno ve el propósito de la jugada antes de mover. En una demostración se presenta la línea. En recuerdo se espera un intento independiente. En la Italiana, tras 1.e4 e5 2.Cf3 Cc6, Ab5 inicia la Española y presiona c6. Para el objetivo de presionar f7 se invita a buscar una diagonal diferente. Tras Ac4 se destacan c4, d5, e6 y f7. La complejidad puede adaptarse al Elo, al historial de esa decisión y al ajuste del usuario. [Pistas y adaptación](TEACHING-1.4.md).

## Cobertura regenerada con los datos fijados

Revisión de [Lichess](https://github.com/lichess-org/chess-openings/tree/48a8c0e733facfdc9a3723fe882e51ec28014074). La importación mantiene el historial exacto y un índice de posiciones legales para las transposiciones.

| Unidad comprobada | Total |
| --- | ---: |
| Familias literales / cursos agrupados por bando | 149 / 147 |
| Nombres completos distintos / secuencias distintas | 3.177 / 3.865 |
| Códigos ECO / medias jugadas de origen | 500 / 37.700 |
| Prefijos / posiciones normalizadas / transiciones | 8.801 / 7.983 / 8.192 |
| Líneas entrenables con blancas / con negras | 3.865 / 3.845 |
| Pares de línea y color utilizables | 7.710 |
| Instancias de guía / de memoria / de aplicación | 37.700 / 37.700 / 15.026 |
| Instancias sumadas en los tres modos | 90.426 |

Las 20 líneas que terminan en la primera jugada blanca carecen de turno de negras en esa secuencia. Una instancia representa una pregunta dentro de una línea, color y modo. Varias instancias pueden compartir posición y contenido. El verificador de aplicación a 1200 registró 4.648 posiciones distintas. Un movimiento histórico identificado como error serio se explica y se practica su corrección.

### Origen de la explicación principal

El verificador de fichas ejecuta las 3.865 secuencias en ambos idiomas, valida el SAN y clasifica una sola vez cada prefijo. La prioridad de las fuentes resuelve las coincidencias.

| Fuente principal | Prefijos |
| --- | ---: |
| Regla causal apoyada en la posición | 7.740 |
| Regla geométrica de respaldo | 750 |
| Texto editorial previo | 165 |
| Nuevas explicaciones editoriales | 64 |
| Advertencia verificada con el motor | 82 |
| Sin fuente | 0 |

Hay 31 series prioritarias, 12 de ellas nuevas. Las 62 notas nuevas corresponden a 64 prefijos por transposición. La medición previa de reglas causales era de 5.306. La cobertura bilingüe de las fichas es estructural. La calidad pedagógica de cada texto y la evaluación objetiva de cada movimiento no han recibido certificación humana. Las 750 reglas geométricas son el siguiente grupo para revisión editorial. El verificador de preguntas básicas y el de fichas avanzadas usan unidades diferentes. Sus recuentos editoriales no se suman.

## Progreso y transferencia

FSRS programa decisiones. Una posición común puede ser la misma pregunta táctica, pero 1.e4 y 1.d4 como objetivos de dos líneas conservan calendarios distintos. El resumen de sesión enlaza el índice de la pregunta con la marca temporal del primer intento. Una pista, una omisión o un acierto tras reintento son distinguibles del recuerdo independiente. Las recargas y los reintentos no conceden XP adicional.

Los errores exactos usan posición normalizada y jugada efectivamente realizada en dos o más partidas. Las tendencias por tema se presentan por separado. Para atribuir una mejora a sesiones anteriores se exige constancia del inicio posterior de la partida. La hora de finalización por sí sola no lo demuestra. [Criterios del informe](ANALYTICS-1.4.md).

En variantes al azar, el modelo local combina el árbol, respuestas observadas, líneas guardadas, fallos anteriores y la modalidad seleccionada. La práctica libre desde una posición usa tres niveles de Stockfish. El nivel es orientativo y carece de equivalencia acreditada con el Elo de un humano.

## Reproducibilidad

```sh
npm run catalog:check
node scripts/independent-catalog.mjs
npm run coach:check
npm run verify:v1
node scripts/verify-dossiers.mjs --check
```

El último comando escribe el desglose en `output/v13/dossier-coverage.json`, ruta histórica que identifica la revisión efectiva dentro del archivo. Usa `--resume` para continuar lotes ya verificados si las entradas no cambiaron. [Cobertura por fila](catalog-coverage.json).
