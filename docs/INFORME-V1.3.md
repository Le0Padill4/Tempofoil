# Tempofoil 1.3.0 · Informe de entrega

## 1. Resumen

Tempofoil permite aprender una apertura, recordarla frente a respuestas cambiantes, revisar una partida terminada y medir si la decisión reapareció después. Se conserva el progreso local y se puede entrenar sin cuenta. El recorrido de ejemplo usa ocho partidas sintéticas y un historial ficticio separado de los datos del jugador.

## 2. Versión

La versión del paquete es 1.3.0. Se entrega como candidata para revisión de desarrollo. Hitos anteriores de esta rama en 51b8abe (RC2), b5b3b9a (base estable), 795c246 (1.1), 2cf34f2 (1.2) y 0a3ebf9 (integración de 1.3).

## 3. Rama y revisión

Rama dev/tempofoil-v1. La versión de partida fue 1f8d551985879954fdf9a52f12ef98ef70e0b408. El SHA completo de la entrega se consigna en la descripción del PR y en los trabajos de verificación. Para comprobar el código descargado usa `git rev-parse HEAD` y compáralo con `git ls-remote origin refs/heads/dev/tempofoil-v1`.

## 4. GitHub

Se continuó el [PR 1](https://github.com/Le0Padill4/Tempofoil/pull/1) sobre [main](https://github.com/Le0Padill4/Tempofoil/tree/main). La copia antigua de trabajo con cambios locales no se utilizó para publicar.

## 5. Siete defectos reproducidos y corregidos

| Caso | Resultado verificado |
|---|---|
| Memoria de líneas | 1.e4 y 1.d4 mantienen tarjetas distintas. Una táctica equivalente por transposición no duplica el aprendizaje. |
| Registro e hipótesis | Si la partida termina en 4.Dd1, el acta termina ahí. Dxf7# se muestra como alternativa. |
| Reintento sincronizado | Se conserva una resolución, una tarjeta y sus puntos. Los conflictos de edición reales siguen visibles. |
| Posición enlazada | 3.Ac4 abre la posición correspondiente y permite regresar al informe. |
| Temporizador | Pausa, tiempo, ayuda y posición sobreviven a la recarga. Un cierre abrupto puede perder los últimos segundos no guardados. |
| Perspectiva | Un registro admite ambos jugadores, con su color, rival y resultado. |
| Aplicación posterior | Partidas solapadas, sin inicio fiable o con inicio igual a la práctica no acreditan transferencia. |

[Reproducción independiente e invariantes](QA-RC2-INDEPENDENT.md).

## 6. Funciones y criterios

| Hito | Verificación local | Límite |
|---|---|---|
| RC2 | Siete regresiones | Historial anterior sin marcas fiables |
| Base 1.0 | Recuperación, PWA, copias y motor local | Se necesita descargar los recursos para usarlos sin red |
| 1.1 | Guías bilingües, entrenador y 15 modos de taller | El modo de errores propios necesita partidas analizadas |
| 1.2 | Ruta, examen, objetivos, logros, rival y táctica | El dominio depende de decisiones observadas |
| 1.3 | Perfiles, tendencias, preparación, sincronización, enlaces y demo | Servicios externos y equipo físico pendientes |

La [matriz detallada](IMPLEMENTATION-STATUS-V1.3.md) vincula las funciones con archivos, pruebas y dependencias.

## 7. Arquitectura

Se mantuvo la aplicación de React, TypeScript y Vite. El dominio conserva las posiciones legales y la identidad de decisiones. La capa de aplicación prepara recomendaciones, sesiones, sincronización y métricas. Los adaptadores aíslan trabajadores, almacenamiento, motor y proveedores. Se cargan las vistas y el contenido al necesitarlos. [Decisiones y límites](ARCHITECTURE-DECISIONS.md).

## 8. Habilidades instaladas

Se usaron Playwright para recorridos, regresiones y capturas, frontend-design para jerarquía de pantalla, web-design-guidelines para controles y legibilidad, vercel:react-best-practices para carga y actualización de vistas y animation-performance para movimientos, cancelación y movimiento reducido.

## 9. Trabajo paralelo y revisión

- games13 trabajó en perspectivas, transferencia, entrenador, problemas, preparación y explorador. Verificó datos de RC1 y dos perfiles.
- identity13 trabajó en memoria, contenido, dominio y sincronización. Detectó problemas en la recuperación temporal y en la revocación durante la autorización.
- research13 estudió los productos, el taller, las interacciones y el intercambio. Recorrió los ocho perfiles de uso y comprobó la actualización de PWA.
- La coordinación integró los cambios, verificó las correcciones de forma cruzada, implementó el recorrido sintético, los informes y las fronteras de proveedor y revisó la rama publicada. Los informes separan las comprobaciones cruzadas del trabajo revisado por su propio autor.

## 10. Investigación

En [15 productos](PRODUCT-RESEARCH.md) se intentaron 17 rutas. Diez permitieron acceso HTTP. Las rutas restringidas, incluidas las de Chess.com y Lichess, se complementaron con documentación. Las decisiones más útiles fueron separar partida y cálculo, repetir desde el instante previo al error, variar la respuesta del rival, mostrar la muestra de cada recomendación y distinguir ayuda de recuerdo autónomo.

## 11. Comparación visual

La [galería local](v13/index.html) contiene 36 capturas reales de 390 y 1440 px. Permite comparar seis pantallas de RC1 y 1.3 y consultar seis vistas nuevas. En GitHub se pueden abrir directamente estos ejemplos.

| Antes | Después |
|---|---|
|![Hoy en RC1](v13/img/before13-390-today.png)|![Hoy en 1.3](v13/img/final1-390-today.png)|
|![Lección en RC1](v13/img/before13-1440-guided.png)|![Lección en 1.3](v13/img/final1-1440-guided.png)|

## 12. Catálogo

Se verificaron las cinco tablas de [Lichess en la revisión fijada](https://github.com/lichess-org/chess-openings/tree/48a8c0e733facfdc9a3723fe882e51ec28014074). Hay 149 familias, 3.177 nombres distintos, 3.865 secuencias, 500 códigos ECO, 37.700 medias jugadas, 8.801 prefijos, 7.983 posiciones y 8.192 aristas. Se conservan 7.710 combinaciones de línea y color. Las 90.426 instancias incluyen 37.700 guiadas, 37.700 de recuerdo y 15.026 de problemas. A Elo 1200 hay 6.834 preguntas distintas. Se conservan 16 comparaciones estratégicas bilingües. Los totales coinciden con los de RC1.

## 13. Contenido educativo

Se verificaron 7.730 vistas de secuencia e idioma. Las 121 notas nuevas cubren 133 prefijos. Otros 32 usan notas previas, 82 priorizan advertencias del motor, 5.306 explican cambios concretos de la posición y 3.248 usan reglas posicionales. Hay 19 planes de transición prioritarios. El [taller](WORKSHOP.md) incluye 43 casos bilingües en 14 modos y un modo de errores personales. La [validación por lotes](DOSSIERS.md) comprueba cobertura y movimientos. La revisión por maestros humanos sigue pendiente.

## 14. Aprendizaje personal

El entrenador pondera muestra, color, frecuencia, decisiones, pérdidas y práctica. Con evidencia suficiente ofrece tres prioridades y enlaza el ejercicio. El nivel adapta profundidad, opciones y ayuda. La [ruta](LEARNING-PATH.md) combina instrucción, recuerdo, aplicación, continuación y examen. El dominio exige éxitos autónomos en días distintos, intervalo FSRS y evidencia de examen o uso posterior. Una pista o un fallo cambia el repaso. La puntuación de práctica se mantiene separada del Elo.

## 15. Motor

Stockfish 19 Lite se ejecutó en un trabajador local. Se comprobaron 2.g4 antes de Dh4#, la omisión de Dxf7#, ramas legales, alternativas, puntuación por color, cancelación, caché y posiciones terminales. Las once clasificaciones usan la [metodología propia](engine.md), con evaluación a igual profundidad y exigencias adicionales para distinciones especiales. La incertidumbre limita la generación de problemas. No se atribuyen puntuaciones de Chess.com ni calibración humana al rival.

## 16. Pruebas

El punto de partida pasó 272 pruebas estándar y 73 escenarios Chromium. La integración pasó 341 pruebas estándar, con una comprobación externa optativa omitida. Los [25 recorridos](QA-REPORT-V1.3.md) identifican conjuntos que se solapan. El resultado final del clon y los trabajos remotos se registra por separado en el PR.

## 17. Navegadores y accesibilidad

En el barrido de 832 estados de Chromium y WebKit se corrigieron cuatro obstrucciones en apaisado. La repetición no detectó incidencias. Se añadieron 27 vistas educativas y 18 de diseño. Los guiones incorporan axe, teclado, tacto, rotación y movimiento reducido. Se probaron además siete escenarios en Firefox. Ver [ocho perspectivas](QA-V13-REVIEW.md). No se certifica WCAG ni una prueba en iPhone físico.

## 18. Rendimiento

En la [muestra local](QA-REPORT-V1.3.md) el LCP de Chromium a 390 px se mantuvo en 396 ms y a 1440 pasó de 376 a 384 ms. CLS inferior a 0,001. El recorrido cargó aproximadamente 35 kB adicionales de JavaScript. El evento más largo observado fue de 24 ms en Chromium. Faltan INP de campo y mediciones de batería.

## 19. Migración y sincronización

Se pasó de una compilación real de RC1 con perfil sintético a la integración 1.3 desde el control de actualización. Tras recargar sin red persistieron Elo, posición, XP, tarjeta, nota y línea. Dos contextos locales y SQLite probaron reconexión, cambios independientes, respuesta perdida y conflictos. La [cola](AUTOMATIC-SYNC.md) necesita la aplicación visible para reintentar. Exportar antes de una migración y respaldar el almacenamiento del servidor.

## 20. Privacidad

Un invitado conserva su estudio en IndexedDB. Los perfiles de prueba son sintéticos. La recuperación temporal no puede sobrescribir una cuenta. Los enlaces de lectura son explícitos, revocables y versionados. Una copia descargada previamente queda en manos del receptor. Se verificaron los avisos de dependencias, el código fuente de Stockfish y las huellas de los recursos. Gitleaks revisó la instantánea y los commits salientes.

## 21. Verificación remota

El [PR](https://github.com/Le0Padill4/Tempofoil/pull/1) consigna los enlaces de push y pull_request y el SHA al que corresponden. Una ejecución local satisfactoria no acredita esos dos trabajos.

## 22. Preparación para entrega

Se comprobaron los formatos Node y de dispositivo. La rama dev/tempofoil-v1 no despliega en Vercel. No se publicó una versión oficial. Antes de habilitar servicios persistentes se necesita infraestructura con HTTPS, almacenamiento, respaldos y procedimientos de recuperación.

## 23. Dependencias externas

El nombre público y el PGN permiten usar las importaciones sin autenticar identidad. Chess.com necesita aprobación y parámetros de cliente. Lichess necesita origen HTTPS e identificador configurados. El explorador público requiere autorización compatible. Los adaptadores de pruebas no acreditan OAuth real. La [revocación](ARCHITECTURE-DECISIONS.md) pendiente no sobrevive al fin del proceso. Quedan por evaluar lectores de pantalla, dispositivo físico y eficacia pedagógica longitudinal.

## 24. Arranque y verificación

Con Node 24.14.0 y npm, desde un directorio nuevo, ejecuta lo siguiente.

```sh
git clone --branch dev/tempofoil-v1 https://github.com/Le0Padill4/Tempofoil.git
cd Tempofoil
npm ci
npm run build
PORT=5130 npm start
```

Abre [la demo](http://127.0.0.1:5130/?tour=1#rating) en el mismo equipo. Elige 1200 y rápidas, espera 8/8 y revisa 4.Dd1. Prueba Dxf7#, compara la otra partida de mate y vuelve a las tareas personales. El ejemplo se reinicia al recargar. Para ejecutar las pruebas en otra terminal desde el repositorio usa estos comandos.

```sh
npx playwright install chromium webkit firefox
npm run check
npm run catalog:check
npm run coach:check
node scripts/independent-catalog.mjs
npm run verify:v1
node scripts/verify-dossiers.mjs --check
npm run qa
node scripts/learning-visual.mjs dist v13
node scripts/verify-design.mjs
node scripts/v13-lab.mjs dist
npm audit --audit-level=high
```

## 25. Próximas comprobaciones

Primero probar en un iPhone físico la transición entre versiones, el teclado, la orientación y el modo sin red con un respaldo. Después verificar revocación y recuperación con proveedores autorizados. Revisar con un entrenador las variantes más usadas y los 82 prefijos con advertencia. Medir con usuarios si recuerdan decisiones sin ayuda y si las aplican en partidas posteriores.
