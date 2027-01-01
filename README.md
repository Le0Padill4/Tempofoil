# Tempofoil · Academia personal de ajedrez

[Abrir Tempofoil](https://tempofoil.vercel.app/) · [Mis partidas](https://tempofoil.vercel.app/#games) · [Actualizar la app instalada](https://tempofoil.vercel.app/#settings)

[Elo y análisis de jugadas en Tempofoil 2.3.0](docs/elo/README.md) · [Validación de la estimación](docs/elo/validacion-v2.md)

[Edición 2.1.0](docs/v2/README.md) · [Pruebas](docs/v2/validation.md) · [Cómo actualizar](docs/v2/migration.md) · [Antes y después](docs/v2/visual.md)

Aprende una apertura desde la primera jugada, practica contra distintas respuestas y revisa tus partidas terminadas. Puedes hacerlo como invitado en español e inglés. El análisis y las explicaciones se ejecutan en el dispositivo sin servicios de IA de pago.

[Revisión de partidas y sincronización](docs/review/README.md) · [Cómo interpretar el rendimiento](docs/review/performance.md) · [Pruebas anteriores](docs/review/verification.md)

[Academia interactiva · resultados y capturas](docs/interactive/README.md) · [Entrega anterior](docs/PERSONAL-DELIVERY.md) · [Cobertura consultable](docs/personal/coverage.html) · [Datos por secuencia](docs/personal/coverage.json) · [Antes y después](docs/personal/VISUAL.md) · [Verificación](docs/PERSONAL-STATUS.md)

![Lección de la Italiana](docs/interactive/images/escritorio.png)

- **Hoy** abre la última partida disponible y propone un plan de 5, 10, 15 o 30 minutos. Puedes recuperar una lección pausada.
- **Aperturas** abre el curso completo para el color elegido. En **Aprender**, lee la explicación de cada bando y pulsa **Siguiente** a tu ritmo. **Ver el plan** anima la continuación y **Practicar aquí** te pregunta por la posición actual. En **Practicar** la respuesta rival es automática. Puedes comparar variantes, afrontar retos, resolver táctica, estudiar un ejemplo o pasar al medio juego. La lección breve sigue en la ficha.
- **Mis partidas** importa un PGN o las partidas públicas terminadas de Chess.com y Lichess. Reintenta el error desde la posición anterior y compara tu jugada con la del motor. Puedes guardar la posición para el repaso. Al vincular el usuario público puedes activar **Actualizar mis partidas automáticamente al volver**. Si acabas de terminar, pulsa **Acabo de jugar**. Mientras esperas, puedes pegar o abrir un PGN. La app reconoce tu color si coincide tu nombre vinculado. Si la partida es ambigua, elige tu lado antes de importarla.
- En una partida apta sin analizar, elige **Analizar y estimar Elo** para usar el modo estándar. Puedes pausar y reanudar el cálculo en este dispositivo.
- En **Resumen**, consulta el Elo estimado de cada bando en la escala de Lichess y tu media reciente a ese ritmo. El punto es la estimación y la franja abarca al 80 % central del grupo de referencia. Abre **Cómo se estima el Elo** para ver qué decisiones se descartaron y el error observado.
- En **Revisión**, primero intenta encontrar la jugada. Elige **Tu jugada** para ver la respuesta rival y **Ver mejor jugada** para comparar los puntos esperados desde la perspectiva de quien movió. Abre **Preguntar al entrenador** para ver relaciones en el tablero o probar otra respuesta. Una jugada de mate válida también cuenta si faltaba entre las primeras alternativas del motor.
- **Progreso** recoge la actividad, las decisiones recordadas y la aplicación en partidas posteriores cuando hay datos. La Academia complementa el repertorio y los errores con diez materias.

La versión 2.3 recalibra el Elo por partida y muestra cómo cambia la puntuación esperada al comparar dos jugadas. La edición personal integra su propio motor educativo. El contenido social queda fuera de la compilación normal. El servidor Node permite copias y sincronización privada opcionales. La variante estática conserva los datos en el dispositivo.

## Ejecutar desde el código fuente

Instala Node.js 24 con npm y Git. El entorno de referencia usa Node 24.14.0.

```sh
# Desde la raíz del repositorio en la rama main
git branch --show-current
npm ci
npm run demo:v1
npm run build
PORT=5511 DATA_DIR="$PWD/data/personal" npm start
```

Abre [Tempofoil en tu navegador](http://127.0.0.1:5511/). Usa Ctrl+C para cerrar el servidor. El primer arranque crea la base SQLite en `data/personal/`. Node puede mostrar un aviso sobre el módulo experimental SQLite. El enlace local funciona en el equipo que ejecuta el servidor. Los comandos anteriores solo levantan el servidor local.

### Demostración interactiva

Abre [el recorrido con ocho partidas sintéticas](http://127.0.0.1:5511/?tour=1#rating). Elige el Elo y pulsa Continuar. El recorrido vive en memoria y se reinicia al recargar. Espera a que Stockfish analice los ejemplos, revisa el mate omitido, prueba una variante y abre los indicadores de 7, 30 y 90 días. En el encabezado puedes regresar al índice de ejercicios. El perfil habitual queda separado.

[Compara las pantallas de 1.3 y 1.4](docs/v14/README.md). Abre [la galería anterior](docs/v13/index.html) desde tu copia local para comparar seis pantallas de RC1 y 1.3 en móvil y escritorio y explorar las vistas nuevas. En GitHub puedes consultar [las imágenes](docs/v13/img).

Consulta [las guías](docs/DOSSIERS.md), [el taller](docs/WORKSHOP.md), [la ruta](docs/LEARNING-PATH.md), [el entrenador](docs/PERSONAL-COACH.md), [la preparación](docs/PREPARATION-EXPLORER.md), [el currículo profundo](docs/UNDERSTANDING.md) y [la sincronización opcional](docs/AUTOMATIC-SYNC.md). Las cuentas requieren Node y almacenamiento persistente. Antes de actualizar exporta el perfil y respalda el volumen. La entrada pública no autentica al titular. Para probar OAuth de Lichess hace falta [configurar el servidor HTTPS](docs/ARCHITECTURE-DECISIONS.md).

### Demostración con un archivo PGN

Usa un perfil de navegador nuevo para mantener separados los datos de prueba. El comando `npm run demo:v1` genera y valida cuatro partidas sintéticas en `output/demo-v1/partidas.pgn`.

1. Elige 1200 y rápidas. En **Partidas → Pegar PGN → Archivo PGN** abre el archivo generado, elige blancas y pulsa **Importar PGN**. El jugador de prueba es Nube.
2. Una vez terminado el análisis, abre la partida contra Sol. En **Revisión**, toca 4.Qd1, compara **Antes** y **Tu jugada**, luego elige **Ver mejor jugada**. Vuelve a la partida y toca **Reintentar** para mover la dama de h5 a f7.
3. Busca el mate contra Luna. Compara los dos órdenes que llevan a la Caro-Kann del avance contra Jade y Cobre. Explora **Aperturas → Mi repertorio → Huecos** y guarda una respuesta.
4. Para ver la transferencia de una lección a una partida posterior, ejecuta `npx playwright test e2e/v06.spec.ts --headed` tras instalar Chromium. El reloj de esa prueba está controlado. Los PGN fijos de la demo no demuestran aprendizaje posterior.

### Primer recorrido

1. Indica tu ritmo y Elo o elige **No sé mi Elo**. Puedes cambiar el idioma en esta pantalla.
2. Introduce un usuario público de Chess.com, carga un PGN de partidas terminadas o entra como invitado. Para explorar datos de ejemplo entra en **Partidas → Cargar demo**.
3. Si importas partidas, deja la pestaña abierta para ver el avance del análisis local. Puedes pausar, reanudar o abrir una partida. Espera a que termine el guardado antes de cerrar la pestaña.
4. En **Partidas → Ver mi informe**, compara lo que juegas con lo que te juegan. Elige color, variantes y tiempo de práctica. En **Aperturas** busca `B12` o `1.e4 c6 2.d4 d5 3.e5` y prueba una lección, memoria o una decisión sobre el tablero.
5. Abre una partida analizada. Selecciona una categoría en **Resumen** o toca un punto del gráfico. En **Revisión** intenta corregir el error y guárdalo. Usa **Análisis** para comparar alternativas sin alterar la partida.
6. Vuelve a **Hoy** para el repaso espaciado. Los aciertos sin ayuda en ejercicios nuevos o vencidos suman XP. Puedes repetir tantas veces como quieras.

Desde **Hoy**, inicia la sesión y elige **Aprender esta apertura** para iniciar una lección sobre la posición diaria. También puedes ir a **Aperturas**, elegir variante y color, y pulsar **Lección guiada**. Comprueba la idea en el tablero, repite sin pistas y usa **Aplicar lo aprendido** para afrontar una respuesta distinta del rival cuando haya una disponible. La barra sitúa la ventaja junto al color que la tiene. El signo positivo favorece a las blancas.

### Estudio completo y curso breve

Cada secuencia tiene una lección completa para ambos bandos. Las 3.865 secuencias oficiales se conservan en su orden exacto. Se añaden tres ejemplos didácticos separados. Las cifras del curso breve que aparecen abajo corresponden solo al tramo de catálogo. Para llegar al medio juego, abre [la Italiana con blancas](http://127.0.0.1:5511/#study/f21db3f039822f3d/w) o [con negras](http://127.0.0.1:5511/#study/f21db3f039822f3d/b). Para trabajar sin red, abre [Descargas](http://127.0.0.1:5511/#packages), filtra o elige todos los paquetes y pulsa **Descargar y verificar**.

### Aprende con blancas

Abre **Aperturas → Aprende con blancas** (`#openings/white`). Busca por apertura, variante, ECO o jugadas. También puedes filtrar por el primer movimiento de la línea principal. La versión actual reúne las 149 familias del catálogo en 147 cursos. Las tres etiquetas del Sistema Londres y sus distintos órdenes de jugadas comparten un itinerario.

1. **Entiende el plan.** Cada curso tiene una secuencia de referencia elegida por su valor didáctico. Empieza desde la posición inicial. Juega las blancas o pulsa **Mostrar**. La explicación se apoya en las casillas y las relaciones entre las piezas. **Continuar** muestra una respuesta de las negras. Recorre la notación para volver a ver un paso. La demostración no concede XP.
2. **Practica la línea.** Al final, **Practicar la línea** vuelve a la posición inicial sin pistas. **Lección guiada** proporciona ayuda si la necesitas. Si el motor señaló un error histórico de blancas, estudia el peligro en la demostración y juega la corrección en la práctica. Las decisiones posteriores se presentan desde sus posiciones originales.
3. **Compara variantes.** Responde la pregunta sobre el plan y elige otra línea. La introducción señala la primera diferencia con la principal. **Ver las demás líneas** permite buscar en el resto de las secuencias de la familia. Los cursos de una sola línea pueden sugerir otros cursos con el mismo inicio. Solo se cuentan como recordadas las decisiones acertadas sin ayuda.

En el Londres (`#openings/london`) el alfil sale antes de jugar e3. En la Italiana se prepara d4 con c3 para poder recuperar en d4 atacando al alfil de c5. Estas referencias son elecciones pedagógicas. Para estudiar un orden concreto, abre su ficha en la biblioteca y elige **Entender la línea desde la primera jugada**.

Los módulos `whitePlansA/B` y `whiteChecksA/B` vinculan los planes y preguntas en español e inglés con identificadores estables del catálogo. Las explicaciones de jugadas combinan notas específicas y reglas de posición en `whiteReason`. Al actualizar los datos, comprueba los identificadores, las ramas destacadas y la legalidad con `npm run coach:check`. El paso `node scripts/verify-white.mjs` genera el informe por secuencia en `output/white-coverage.json`.

### Aprende con negras

En **Aperturas → Aprende con negras** (`#openings/black`), elige una defensa o filtra por la primera jugada de las blancas. Los 147 cursos tienen planes y preguntas propios en ambos idiomas. Desde la ficha de una línea, elige **Negras** para entrar por la principal o ver esa variante concreta desde el inicio. El tablero y la barra de evaluación se orientan hacia tu lado.

1. **Lee la posición.** Las blancas empiezan solas. La lección te explica qué persiguen y qué consigue tu respuesta. Puedes jugarla o tocar **Mostrar**. Toca una jugada de la lista para detenerte allí. **Continuar** adelanta la respuesta. El interruptor de respuesta automática permite avanzar a tu ritmo.
2. **Practica la línea.** Juega de memoria desde la primera decisión negra. Solo se califican tus respuestas. La jugada final del rival, si existe, se muestra sin añadir un turno. Las correcciones de errores históricos se practican desde la posición anterior al error.
3. **Compara las variantes.** Comprueba el plan, elige otra línea y observa en qué cambia la partida. Por ejemplo, después de la Caro-Kann clásica puedes probar el avance, el cambio y el ataque Panov. El progreso de negras se calcula por línea y posición, separado del de blancas.

En esta revisión del catálogo hay 3.845 secuencias con respuesta negra y 17.901 decisiones negras. Las 20 entradas que acaban en la primera jugada blanca remiten al curso correspondiente. Solo la apertura Zaragoza (`1.c3`) carece de cualquier continuación en las tablas. Sus tres ejemplos propios están identificados como material de Tempofoil. Sus nueve decisiones se revisaron con Stockfish 19 Lite a profundidad 14 y se cuentan por separado. La identificación de aperturas y las cifras de Lichess conservan exclusivamente las secuencias oficiales.

Los planes y las preguntas están en `blackPlansA/B`, `blackChecksA/B` y los módulos del curso de Zaragoza. Las explicaciones por jugada combinan notas para negras con relaciones geométricas del tablero. Ejecuta `node scripts/verify-black.mjs` para comprobar descubrimiento, turnos, correcciones y contenido bilingüe. El informe `output/black-coverage.json` distingue las líneas oficiales de los ejemplos propios. Esta validación automatizada no constituye una revisión humana individual de cada explicación.

Toca origen y destino o arrastra la pieza. Con teclado, usa las flechas para elegir casilla y Entrar o Espacio para confirmar. El panel de análisis admite flechas, giro y reproducción. En Ajustes puedes elegir tema, paleta de tablero, contraste y sonido.

### Variantes al azar

En **Práctica → Variantes al azar** (`#openings/shuffle`), elige blancas o negras y busca una apertura. También puedes empezar desde un curso, el explorador o el final de una práctica de memoria. El ejercicio cubre la apertura completa, incluso si entras desde una variante concreta.

Juega desde la posición inicial. El rival responde solo. Cada vez que regresas al mismo orden de jugadas, el rival elige al azar entre las opciones que aún no has visto en ese punto. Al agotarlas vuelve a mezclarlas, sin repetir inmediatamente la última. El sorteo se conserva por curso y color en la pestaña. Se aceptan las continuaciones del árbol que mantienen la apertura o la posición corregida. Una jugada legal fuera del ejercicio permite reintentar sin mover las piezas. **Pista** indica la pieza y **Ver jugada** añade la flecha y una explicación. Solo se registra el primer intento para el repaso espaciado. Al terminar puedes revisar cada jugada, ver otras respuestas y pulsar **Otra ronda**.

Si tu respuesta sale de la variante, la corrección compara los dos tableros, explica la jugada esperada y señala consecuencias concretas, como un mate inmediato o una captura sin recaptura. Una alternativa legal puede ser igual de buena. Cuando el motor está disponible se comparan ambas jugadas en la misma posición a igual profundidad y se muestra una continuación posible.

Al pulsar **Otra ronda** puede aparecer una posición fallada de la misma apertura y color. Se conserva el orden de las jugadas. Resuélvela sin ayuda o pulsa **Más tarde**. Si vuelves a fallar, se intercala otra ronda. En **Práctica → Repasar errores de apertura** se reúnen también los errores de las lecciones. Los intentos de la demostración se guardan sin calificación. El error sale de la lista cuando aciertas al primer intento sin ayuda en una práctica posterior. El calendario de FSRS sigue funcionando por separado.

El árbol parte de los órdenes exactos del curso y sus prolongaciones en el catálogo. Se excluyen los errores históricos verificados del jugador y se ofrece su corrección. Si todas las respuestas del rival terminan sin una decisión posterior, se usa la continuación analizada del catálogo cuando existe. Para los recorridos en los que el rival aún no tuvo elección, `node scripts/practice-replies.mjs` genera ejercicios adicionales en `catalog/practice-replies.json` con Stockfish 19 Lite, MultiPV 3 a profundidad 13. Ante cada respuesta del rival se admiten las candidatas analizadas a menos de 36 centipeones de la primera, con los mates valorados aparte. Estos ejercicios se indican en pantalla, funcionan sin conexión y se mantienen fuera del catálogo oficial. Al actualizar los datos, regenera el archivo y ejecuta `npm test -- test/variation-practice.test.ts` para verificar la legalidad de todas las rutas.

Para comprobar las cinco tablas con un segundo motor de reglas, instala `chess==1.11.2` en un entorno virtual de Python 3 y ejecuta `python scripts/audit-openings.py` desde la raíz del repositorio con Node 24 disponible. Puedes pasar una carpeta con copias independientes de `a.tsv` a `e.tsv` y, como segundo argumento, una ruta CSV nueva para guardar el resultado por línea. El informe JSON contrasta los archivos, el orden, la notación, las posiciones y las jugadas del catálogo, junto con las correcciones y continuaciones guardadas. La comprobación de legalidad no certifica que todas las jugadas históricas sean óptimas. Para ensayar un desvío legal por cada decisión que lo permita en ambos idiomas, ejecuta `node scripts/verify-opening-feedback.mjs`.

## PWA en iPhone

Para instalarla, abre un origen HTTPS autorizado en Safari, toca Compartir y selecciona Añadir a pantalla de inicio. Abre el icono con red, consulta los recursos en Ajustes y comprueba su disponibilidad antes de desconectarte. Para actualizar conserva el mismo icono y origen y elige **Ajustes → Actualizar a la última versión**. La copia de seguridad JSON es recomendable antes de cambiar de dispositivo.

La dirección 127.0.0.1 del ejemplo sirve en el equipo que ejecuta Node. Para usar tu perfil de producción, abre el icono que ya instalaste desde [tempofoil.vercel.app](https://tempofoil.vercel.app/). Los perfiles de una vista previa, del servidor local y de producción quedan separados por origen.

## Datos, motor y límites

- El [índice de Lichess](docs/eco.md) conserva las cinco tablas oficiales, las secuencias exactas y el grafo de transposiciones. El [informe por fila](docs/catalog-coverage.json) y la [auditoría independiente](docs/platform/independent-catalog.md) permiten verificar la cobertura.
- Las explicaciones bilingües se construyen con reglas de posición, jugadas legales y evidencia del motor. Los nombres históricos no garantizan que una jugada sea buena. Los ejercicios con errores comprobados enseñan una corrección.
- Se importa el historial público con la [API publicada de Chess.com](https://www.chess.com/news/view/published-data-api). También se admite Lichess. El nombre público no autentica la identidad. No se piden contraseñas de esos servicios. No hay credenciales OAuth preconfiguradas.
- Stockfish 19 Lite analiza ambos colores de hasta 100 partidas recientes por lote. Se puede volver a analizar con mayor profundidad. El informe pasa de preliminar a estándar y profundiza en los momentos críticos. Consulta la profundidad conseguida y la confianza de la muestra. La precisión de Tempofoil y sus clasificaciones son propias. La precisión de Chess.com se muestra por separado cuando viene en el archivo. El rendimiento se compara con tu historial del mismo ritmo cuando hay evidencia suficiente. Usa la aplicación únicamente para estudio y partidas terminadas.
- El perfil se guarda en IndexedDB. La cuenta local opcional de Tempofoil permite transferir una copia explícita al servidor. [Copias, conflictos y borrado](docs/backend.md). Antes de cambiar de navegador o borrar datos, exporta tu perfil desde Ajustes. Los perfiles y las partidas personales quedan fuera del repositorio.
- En el iPhone abre **Ajustes → Actualizar a la última versión**. Tempofoil comprueba la versión publicada, descarga los recursos y recarga la ventana en cuanto la actualización está lista. El título de Ajustes indica la versión de la aplicación y los primeros caracteres del identificador de compilación. Si ya estás al día, la ventana permanece abierta. Si la descarga falla, puedes reintentarla con internet. Las versiones anteriores a este botón requieren abrir la app con internet, cerrarla por completo y volverla a abrir tras la primera publicación.
- Para entrenar sin conexión, abre la compilación una vez con red y deja que se instale la caché. Haz un análisis para guardar el motor. La disponibilidad de instalación como PWA y la retención de datos dependen del navegador.

## Desarrollo y pruebas

`npm ci` instala también las dependencias de desarrollo. El paso `postinstall` prepara Stockfish y sus avisos. Mantén el servidor de `npm start` en marcha y ejecuta `npm run dev` en otra terminal para usar Vite con recarga. Para la PWA usa la compilación de producción.

No hacen falta variables de entorno. [La plantilla](.env.example) documenta las opciones. Por ejemplo, `PORT=4180 DATA_DIR=./output/profile npm start` permite una prueba aislada en un sistema POSIX. `npm run migrate` crea o verifica el [esquema](server/schema.sql). `npm run seed` genera una copia de demostración en `output/`. No se sobreescribe el perfil del navegador.

```sh
npx playwright install chromium webkit
npm run check
npm run catalog:check
npm run study:check
npm run study:interactive
node scripts/coach-spoilers.mjs
node scripts/interactive-visual.mjs
npm run study:performance
npm run coach:check
node scripts/independent-catalog.mjs
npm run verify:v1
node scripts/verify-dossiers.mjs --check
npm run qa
node scripts/learning-visual.mjs dist v14
node scripts/v14-visual.mjs
npm audit --audit-level=high
```

En Linux, Playwright puede necesitar `npx playwright install --with-deps chromium webkit`. La [integración continua](.github/workflows/verify.yml) ejecuta el subconjunto definido en ese archivo en ramas y solicitudes de cambio. Las pruebas de servicios externos son voluntarias. La [guía de verificación](docs/platform/README.md) detalla las ejecuciones reales y las simuladas.

## Documentación y atribución

- [Procedencia y licencias de las partidas](docs/PERSONAL-SOURCES.md), [método de análisis](docs/PERSONAL-REVIEW.md), [patrones personales](docs/PERSONAL-PATTERNS.md) y [auditoría de ajedrez](docs/PERSONAL-AUDIT.md).
- [Capas y persistencia](docs/architecture.md), [repertorios](docs/repertoire.md), [operación local](docs/operations.md) y [actualización o reversión del catálogo](docs/eco.md).
- [Investigación comparativa](docs/platform/research.md) y [registro de implementación](docs/platform/checklist.md). Los documentos de diseño inicial y aceptación anterior se conservan como antecedentes.
- [Licencias y atribuciones](docs/licenses.md), [avisos de dependencias](docs/notices/dependencies.txt), [GPLv3 del motor](docs/notices/Stockfish-GPL-3.0.txt) y [fuentes correspondientes con red NNUE](scripts/engine-source.tar.gz). El repositorio público no concede por sí mismo una licencia adicional sobre el código original.
