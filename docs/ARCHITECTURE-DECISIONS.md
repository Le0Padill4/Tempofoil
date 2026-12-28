# Decisiones de ingeniería

## 1.4 · Sesión, evidencia y presentación

- La portada deriva una propuesta con `application/daily-guide.ts`. El usuario la fija al empezar. La sesión pendiente prevalece aunque se complete otro análisis. El reloj y el intento actualizan el origen de la última práctica.
- La migración conserva la versión del perfil y añade campos opcionales. `lastWorkout` decide qué práctica continuar. `evidence` vincula cada índice con el primer registro del historial. Si no se puede hacer ese enlace de forma fiable se omite la mejora. Las preferencias de aspecto y vibración se guardan junto a las existentes.
- `domain/evidence.ts` identifica posición y SAN para contar el error exacto. `domain/error-patterns.ts` usa reglas separadas para familias de errores. La selección de muestras usa el final documentado y conserva las fechas necesarias para comprobar transferencia.
- `domain/review-facts.ts` y `application/game-review.ts` separan la partida registrada, las posiciones hipotéticas y la selección en pantalla. Los gráficos, la barra y la notación se derivan de la misma posición. La cola de motor se detiene con la página oculta y retoma el primer juego sin informe. Se conservan los resultados terminados y la versión del motor.
- Tanto las pruebas de interfaz como la importación delegan el análisis real a trabajadores. La compilación estática conserva el perfil en el dispositivo. El servidor Node mantiene el almacenamiento SQLite y las integraciones opcionales. La ruta de actualización de la PWA se comprueba por inventario de archivos y versión.

## Decisiones previas

- Conservar React, TypeScript, Vite, chess.js, FSRS, IndexedDB, SQLite y el motor local. La URL de producción sigue en main. La rama de desarrollo nace del árbol público para excluir la historia local privada.
- Las vistas consumen reglas puras. Cargar por ruta las funciones intensivas, mantener cálculos derivados fuera de los efectos y leer el tiempo con referencias. Decisiones basadas en las guías de React y diseño accesible.
- El catálogo conserva su revisión, secuencias, derechos de enroque y captura al paso legal. Las claves de memoria existentes no se migran a claves de sesión. Los campos nuevos son opcionales para leer perfiles anteriores. Probar con copias y conservar el respaldo original para poder retroceder.
- Playwright verifica estados visibles y táctiles. Las pruebas sintéticas y la emulación no acreditan el funcionamiento en hardware real.

## Separación de responsabilidades

- El dominio calcula identidades, hechos del tablero, transferencia, árbol de preparación, clasificación y conceptos de medio juego a partir de datos de entrada. Las recomendaciones separan frecuencias de observaciones y pesos de exploración.
- La aplicación arma sesiones y conserva la fecha de las decisiones. La importación usa fechas de fin explícitas. Ni la hora del navegador al importar ni el resultado de la partida se toman como prueba de progreso.
- El motor ejecuta búsquedas abortables en un trabajador. Las vistas de revisión cambian una posición visible derivada de la misma decisión. La presentación de la notación no cambia el almacenamiento SAN.
- El perfil sigue usando el esquema 2 con campos opcionales. La migración se valida en memoria antes de guardar. La versión anterior y la actual pueden abrir un respaldo previo. Para volver atrás, exportar primero, usar el commit anterior con su lockfile y restaurar una copia anterior, ya que aquella versión desconoce los campos nuevos. SQLite mantiene su versión 1.
- Los navegadores guardan IndexedDB con revisión y el servidor SQLite hace comparación de revisión. Las diferencias de cuenta se combinan en un trabajador. Las cronologías divergentes se bloquean en vez de recalcular FSRS sin evidencia.

## RC2 · La posición y la decisión son entidades distintas

La clave posicional normalizada mantiene el grafo y sus transposiciones. La memoria añade objetivo, ejercicio, soluciones y contexto de línea. Las tarjetas anteriores se migran al leer y se conservan los eventos. Un acierto posterior completa el mismo intento. La sincronización acepta el cambio monotónico sin duplicar XP. La partida y sus variantes de motor tienen historiales distintos. La perspectiva del alumno cambia sin copiar el PGN. La transferencia exige inicio posterior demostrable. Ver [memoria](RC2-MEMORY.md) y [partidas](RC2-GAMES.md).

## 1.1 · Lecciones locales

La fuente ECO permanece inmutable. Las notas educativas se derivan al abrir una guía y se cargan en un módulo separado. El verificador procesa lotes con huella de entradas y emite cobertura por prefijo, posición, familia y fila. Las búsquedas de comparación se cancelan al cambiar de ejercicio. Las prioridades del entrenador no requieren un servicio de IA ni guardar comentarios personales en un servidor.

## 1.2 · Ruta y problemas

El dominio agrupa evidencias y la aplicación prepara las sesiones. El componente de ruta no calcula XP. Las pruebas usan el mismo mecanismo transaccional de sesión, memoria e historial que la práctica normal. Los problemas de partidas utilizan continuaciones legales de Stockfish y una posición previa oculta. Ver [problemas](PERSONAL-TACTICS.md). Se suspenden los análisis de lote al entrar al tablero táctico.

## 1.3 · Datos conectados y recuperación

El dominio separa la partida canónica de su perspectiva, y la posición de cada orden de jugadas. La capa de aplicación prepara los informes, los perfiles vinculados y las instantáneas. React carga las vistas a demanda. Un worker calcula las diferencias entre perfiles y el servidor valida versión, tamaño e identidad antes de escribir. Ver [sincronización automática](AUTOMATIC-SYNC.md), [preparación](PREPARATION-EXPLORER.md) y [copias compartidas](REPERTOIRE-SHARING.md).

Los informes de 7, 30 y 90 días separan las partidas de los intentos registrados. Los filtros de color, ritmo y familia afectan a las partidas. El dominio de las variantes es el actual. Se excluyen fechas desconocidas y se muestran tamaños de muestra. El recorrido de ejemplo y la recuperación temporal no reciben la capacidad de sincronizar, acceder a la cuenta, compartir o consultar el explorador externo. El recorrido funciona en memoria, analiza ocho partidas sintéticas y se descarta al salir.

### Servidor opcional y proveedores

- El nombre público y el PGN no acreditan identidad. La [PubAPI de Chess.com](https://support.chess.com/en/articles/9650547-what-is-the-pubapi-and-how-do-i-use-it) permite consultas públicas. Queda pendiente la aprobación del cliente OAuth, su configuración oficial y una prueba con consentimiento. No se piden contraseñas de ajedrez.
- Para habilitar la conexión de [Lichess](https://lichess.org/api), configurar en el servidor PUBLIC_ORIGIN con un origen HTTPS canónico y LICHESS_CLIENT_ID con el identificador de aplicación. El retorno está en /api/lichess/callback. Se usa [código con PKCE S256](https://raw.githubusercontent.com/lichess-org/api/master/doc/specs/tags/oauth/oauth.yaml), estado de un solo uso durante cinco minutos, una cookie HttpOnly Secure SameSite=Lax y permisos mínimos. Se valida /api/account. La aplicación usa el identificador para seleccionar el perfil público y permite consultar estadísticas agregadas únicamente bajo petición. El operador puede configurar LICHESS_EXPLORER_TOKEN para consultas agregadas. Mantener todos los valores fuera de Vite, PGN y registros.
- La sesión del proveedor es independiente de la cuenta de Tempofoil. Revocarla también desde Partidas en un dispositivo compartido. Las credenciales del proveedor permanecen en memoria un máximo de una hora para uso normal. La revocación local impide nuevas consultas de inmediato y cancela los intercambios en curso. Si la [revocación remota](https://raw.githubusercontent.com/lichess-org/api/master/doc/specs/tags/oauth/api-token.yaml) falla, se vuelve a intentar durante un máximo de una hora. El cierre del proceso o una caída prolongada del proveedor impiden garantizar la revocación externa. Verificarla en Lichess. Este diseño requiere un único proceso persistente o afinidad de sesión.
- Pruebas de autorización y del explorador con adaptadores HTTP controlados. No se utilizó una cuenta externa. En alojamiento estático se mantienen la práctica, la exportación y las copias locales. Para publicar cuentas o enlaces persistentes se requiere el servidor autorizado, protección TLS, almacenamiento duradero, copia y recuperación probadas.
