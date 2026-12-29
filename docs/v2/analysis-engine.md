# Análisis local y recuperación

En la base `4592f1a`, la función `strongerReport` rechazaba un informe con profundidades [18, 18] si el anterior tenía [20, 14]. Se reprodujo en dos jugadas legales desde la posición inicial. La raíz de la segunda jugada mejoraba cuatro niveles, pero la primera bloqueaba el informe completo. Guardar una posición profunda actualizaba las medias y dejaba intacta la etapa de la cola. Las pausas se escribían en `sessionStorage`, que depende de la pestaña.

## Evidencia por posición

Cada decisión conserva juntos la posición con su turno, la jugada real, las candidatas, sus continuaciones, las evaluaciones comparadas a igual profundidad y la clasificación. El guardado comprueba el identificador de la partida activa, la posición inicial, toda la secuencia legal de SAN y UCI, la versión del motor y la concordancia del primer resultado con la gráfica. No se promedian resultados de búsquedas diferentes.

La profundidad alcanzada, la verificación, la estabilidad, el número de alternativas y la extensión de las líneas determinan qué pareja se conserva. Una búsqueda incierta no desplaza una evaluación comprobada. La última muestra de la gráfica es independiente, puede ser terminal y no cuenta como decisión. El caso anterior conserva [20, 18]. Las pruebas también cubren cambios de turno, versiones incompatibles, alteraciones de puntuación, distancia de mate y el tratamiento de una posición ya estudiada.

La revisión manual, la evaluación de una sola decisión y la cola automática usan la misma política de guardado. Se recalculan la precisión de ambos colores, las posiciones críticas y la etapa. Los niveles de confianza y los ejercicios se obtienen de las decisiones efectivamente guardadas. Al cambiar de clasificador, las comparaciones conservadas con evidencia suficiente se vuelven a clasificar. Se mantiene la política histórica de hasta cuatro informes anteriores sin anidarlos.

- La vista previa busca D6. El análisis estándar busca D14 con dos alternativas, salvo jugadas forzadas.
- Las posiciones críticas buscan D18 a D22 con hasta tres alternativas. Para verificar una posición crítica se requiere al menos D18, evidencia contrastada y una evaluación concluyente.
- Si se agota el tiempo, se muestra la profundidad real. **Reintentar solo posiciones pendientes** vuelve a calcular las decisiones que no alcanzaron el criterio. En esta búsqueda opcional aumenta el presupuesto a 7,5 segundos por consulta al motor. Una decisión puede necesitar varias consultas.
- Las búsquedas se hacen con Stockfish 19.0.2 Lite en un trabajador local. Las líneas sugeridas son hipótesis legales. La secuencia registrada se conserva aparte. Una línea hipotética termina al alcanzar mate o tablas.

## Pausa e interrupción

El almacenamiento duradero usa cuatro espacios auxiliares en el almacén `profiles` de IndexedDB, uno manual y tres automáticos. No se modifica el esquema de la base, el registro del perfil ni su revisión. El respaldo de perfil y la sincronización de cuenta excluyen estos datos auxiliares. Cada espacio guarda una partida, caduca para su reutilización tras 24 horas y admite hasta cuatro millones de caracteres JSON. Una partida nueva del mismo tipo puede sustituir la pausa anterior. Al terminar o cancelar se retira el registro correspondiente a esa partida.

Se conserva el identificador local, la posición inicial, las jugadas, la versión de motor y clasificador, las opciones y las decisiones terminadas. No se copian los nombres de los jugadores, encabezados, comentarios del PGN ni credenciales. Las demostraciones y simulaciones quedan fuera. La comprobación al recuperar reproduce el historial y valida las continuaciones. Una versión incompatible, una fila corrupta o un historial distinto descartan el punto temporal sin borrar la partida ni su informe.

La primera decisión se registra de inmediato. Las siguientes escrituras durante el cálculo se espacian aproximadamente un segundo en la cola y 1,2 segundos en manual. Se intenta guardar también al pausar, ocultar o abandonar la vista. Una copia de pestaña permite recuperar una escritura interrumpida. Si el navegador deniega el almacenamiento, se conserva lo posible en memoria. Un cierre abrupto puede obligar a repetir las últimas decisiones. Una PWA cerrada no sigue ejecutando Stockfish.

La cola protege los ejercicios cuyas soluciones dejarían de estar respaldadas. Si el usuario intenta sustituirlos manualmente, la aplicación pide confirmación antes de cambiar sus fechas de repaso. Una ampliación compatible preserva las tarjetas y las sesiones pausadas. Estos cambios no generan intentos ni puntos.

## Reproducción

```sh
npx vitest run test/analysis-v2.test.ts test/engine.test.ts test/classification.test.ts test/platform.test.ts test/learner.test.ts test/performance-estimate.test.ts
npx playwright test e2e/analysis-v2.spec.ts e2e/automatic-analysis.spec.ts e2e/personal-review.spec.ts
node scripts/v2-engine.mjs
```

La prueba de cierre usa una partida sintética de 35 jugadas completas. Interrumpe el pase estándar después de 35 medias jugadas como mínimo, cierra la pestaña y abre otra con almacenamiento de sesión vacío. Comprueba que se conserva el trabajo en IndexedDB, que la primera consulta UCI nueva no vuelve al tablero inicial y que se alcanza la verificación crítica. No simula pérdidas físicas de alimentación.

El programa de medición acepta como argumento opcional el directorio de la revisión anterior con sus dependencias instaladas. Reproduce cuatro historiales sintéticos de 7, 70, 140 y 200 medias jugadas con el mismo módulo WASM en un trabajador de Node. Cada historial arranca con un motor nuevo. La cifra de memoria residente corresponde al proceso completo de medición, incluido Vite. La concurrencia y la carga térmica afectan a los límites de tiempo. Una ejecución por caso no permite concluir mejoras de velocidad ni predecir tiempos en iPhone.

En equipos ocupados el segundo pase podría terminar a menor profundidad que el primero. Se ordenan las dos evaluaciones por su profundidad real antes de contrastarlas. Si ambas búsquedas acaban en la misma iteración, se contrasta un horizonte más corto ante una pérdida relevante. Para un mate inmediato detectado en un análisis de diez niveles o más, la verificación específica dispone de al menos tres segundos por búsqueda. Es un presupuesto máximo de cálculo, sin espera obligatoria para leer la explicación.

Una recarga inmediata puede interrumpir la eliminación de una pausa en IndexedDB. Al cancelar una revisión manual se invalida el cálculo de forma síncrona con una marca local de generación. Guarda un identificador opaco de partida y de generación y una hora, sin movimientos ni datos de los jugadores. La recuperación descarta una copia anterior a esa cancelación y permite una búsqueda posterior en la misma posición. Se guardan hasta 100 marcas, una por cada partida cancelada recientemente, con validez de 24 horas. Cancelar otra partida mantiene vigente la primera cancelación. Se intenta primero en el almacenamiento local y luego en el de la pestaña. Si ambos están bloqueados, se sigue solicitando la eliminación en IndexedDB.
