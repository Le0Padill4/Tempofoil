# Tempofoil 1.8 RC1 · Entrega local para Leonardo

[Aplicación local](http://127.0.0.1:5499/) · [Galería](v18/index.html) · [Matriz de los 16 escenarios](V18-STATUS.md) · [Resultados estructurados](v18/verification.json)

## 1. Resumen ejecutivo

La aplicación local permite empezar sin cuenta, recuperar el entrenamiento, entender decisiones de aperturas, revisar partidas, preparar líneas y practicar. La comunidad funciona con Node y SQLite. El motor educativo de Soaks sigue pendiente. Las funciones que requieren su evaluación se probaron con respuestas aisladas y no se presentan al usuario como disponibles.

## 2. Auditoría inicial

La base instalada era la candidata local 1.4 RC1 en `2b8525f`. La revisión remota de referencia seguía en `9a37af0`. Una compilación limpia de partida pasó 387 pruebas locales y 109 recorridos de Chromium. Al recorrerla realmente, varias transiciones seguían fallando. Se conservó el trabajo previo, se utilizó la copia `tempofoil-v1` y se dejó intacta la otra copia del proyecto.

Se contrastaron diez experiencias. La revisión móvil documentada de Chess.com motivó separar resumen, momentos clave y análisis. El tutorial de Chessbook mostró una decisión de apertura acompañada de un motivo. Chessreps y Listudy ayudaron a definir el paso de una explicación a una posición jugable. La app mantiene su identidad y sus piezas. El acceso interactivo a problemas de Chess.com devolvió 403. La [comparativa](V18-COMPETITIVE-RESEARCH.md) y las [fuentes](LEO-SOURCES.md) distinguen lo observado de lo documentado.

## 3. Problemas encontrados

Cerrar tras seleccionar nivel perdía el paso siguiente. Algunas sesiones interrumpidas se sustituían, se consumía tiempo de lectura y se podía presentar una sesión omitida como terminada. La cabecera estrecha desplazaba el tablero con texto al 200 %. Durante la implementación se detectaron además una reanudación secundaria de Academia, una salida de cuenta desde otra pestaña y la aceptación del pase de turno en el adaptador. Se corrigieron y se volvieron a probar. [Auditoría inicial](V18-USER-JOURNEY-AUDIT.md) · [Revisión independiente](LEO-INDEPENDENT.md).

## 4. V1.4 · Inicio, práctica y análisis

El nivel se conserva antes de elegir las partidas. Se puede entrar como invitado en tres toques con Elo 1200. El aprendizaje muestra el objetivo antes de la acción, conserva respuesta, pista, pausa y reloj, y diferencia una jugada legal fuera del plan de un error demostrado. Se comprobaron los siete casos RC2 y la identidad de recurrencias por posición, SAN y partida distinta.

El informe diferencia decisiones propias y del rival. En dos partidas sintéticas se mantuvo Dd1 como jugada registrada y se identificó Dxf7 mate. La repetición a ciegas vuelve al turno anterior. El análisis admite hasta tres candidatas legales, barra de evaluación, clasificación y ramificación sin sustituir el PGN. [Metodología de análisis](V14-GAME-ANALYSIS.md).

## 5. V1.5 · Entrenador y progreso

La consulta se vincula a la posición y admite probar alternativas. Stockfish trabaja en segundo plano y reutiliza evaluaciones compatibles. Los planes ofrecen 5, 10 y 15 minutos. Los informes comparan periodos consecutivos de 7, 30 y 90 días con los tamaños de muestra. Las explicaciones educativas adicionales y la prioridad de las recomendaciones se delegan al proveedor cuando existe.

## 6. V1.6 · Repertorios y práctica

El editor agrupa líneas por repertorio, marca favoritas y respuestas preferidas, conserva notas y soporta duplicación, fusión e intercambio PGN. El grafo reúne transposiciones sin descartar su orden. La preparación separa frecuencias, color, resultados y muestra. El simulador admite respuestas observadas, de catálogo o de Stockfish, con tiempo opcional. Permite revisar la sesión sin contaminar el historial personal.

## 7. V1.7 · Academia

El navegador admite ocho áreas, búsqueda, filtros, lecciones guardadas y progreso por versión. Se reutiliza el taller existente. Cuando se vuelve a Hoy, la última actividad tiene prioridad con su posición y sus pistas. Se verificaron catorce tipos de ejercicio con un proveedor sintético en Chromium y WebKit. Las ocho áreas del navegador no representan ocho cursos completos. Por ejemplo, el curso de sacrificios aún requiere contenido de Soaks.

## 8. V1.8 · Comunidad

El servicio ofrece perfil y avatar, descubrimiento voluntario, solicitudes y amistades, progreso opcional, bloqueo y reportes. El autor decide si publica una copia revisada. Puede retirarla sin alterar su repertorio privado. Hay biblioteca, búsqueda, enlaces, favoritos, copia privada y moderación local. Las copias descargadas sobreviven a la revocación. Se verificaron retos diarios, retos entre amigos, torneos y cinco tablas con cuentas y políticas de prueba. El servidor habitual mantiene inactivos los retos puntuados.

## 9. Diseño y experiencia

La navegación principal conserva Hoy, Aprender, Partidas y Progreso. Las opciones de perfil y configuración quedan aparte. Se validaron los dos idiomas y notaciones, los temas claro y oscuro, orientación, movimiento reducido, contraste, toque y teclado. En 390 × 844, el tablero inicial mide 343 px y el de revisión 335 px. La revisión permite acceder al motivo, reintentar y ver la mejor jugada sin bajar. Los controles secundarios pueden requerir desplazamiento. [Diseño](V18-DESIGN.md) · [Recorridos A–J](LEO-JOURNEY.md).

## 10. Capturas comparativas

La [galería HTML](v18/index.html) y su [versión en Markdown](v18/README.md) contienen diez comparaciones y trece vistas adicionales. Se comprobó la carga de las 33 imágenes en el navegador a 320, 390 y 1440 px. Los historiales representados son sintéticos. Los resultados competitivos de la galería proceden del servidor de pruebas.

## 11. Persistencia y servicio

La base de datos local del navegador conserva el estudio. La sincronización con SQLite es opcional. La [migración v2](V18-MIGRATION.md) agrega cuentas recuperables por código de un uso, relaciones, estudios y competiciones. Se probó la restauración en un directorio nuevo. Los permisos se comprueban en el servidor tras leer el cuerpo de la solicitud. El cambio de sesión actualiza las otras pestañas. Se separan la exportación restaurable del estudio y el archivo de datos de cuenta.

## 12. Integración con el Learning Engine

El puerto admite 16 operaciones del cliente, incluida la lista de lecciones, y tres operaciones educativas de servidor. Se validan versiones, jugadas legales, relación con la posición, referencias y respuestas obsoletas. Hay pruebas de ausencia, integración parcial, incompatibilidad y respuestas sintéticas. Funciona la experiencia local existente. No se localizó la rama ni el punto de integración público de Soaks. [Estado y mensaje listo para Soaks](LEONARDO-INTEGRATION-STATUS.md).

## 13. Dependencias concretas de Soaks

Faltan los módulos públicos revisados y el acuerdo de versiones, pistas sin solución, explicaciones, conceptos, patrones, dominio, fechas de repaso, ejercicios y currículo, prioridades de entrenamiento, cobertura de repertorio, preparación e interpretación semanal. Para los retos se requieren calendario, definición pública, validación, puntuación versionada, orden de la tabla y revisión posterior al cierre. [Contrato](LEARNING-ENGINE-CONSUMER-CONTRACT.md) · [Servidor de competiciones](LEO-CONTESTS.md).

## 14. Pruebas

- Instalación limpia desde un archivo Git de la revisión de código, Node 24.14.0. `npm ci` y `npm run check` completados. Formato, lint, tipos, 450 pruebas, compilación e integridad del motor aprobados. La prueba externa se omitió en el control ordinario y pasó por separado mediante `PUBLIC_SMOKE=1 npx vitest run test/providers-live.test.ts`.
- Para repetir la consulta de archivos públicos, ejecutar `PUBLIC_SMOKE=1 node scripts/verify-public18.mjs`. Para repetir la comprobación del modo de dispositivo, ejecutar `node scripts/verify-device18.mjs /ruta/al/dist` sobre una compilación separada con `VITE_DEVICE_DEMO=1` y `VITE_DIRECT_IMPORT=0`.
- `npm run qa` en la copia limpia con el directorio anterior de la 1.4. Pasaron los 130 casos de Chromium. WebKit verificó toque, teclado, recarga sin red, PGN, informes, motor y ajustes. Se comprobaron la integridad y los ensayos de rendimiento. Ningún fallo registrado en las veinte vistas de anchura del guion WebKit.
- La prueba de selección comparó exactamente los 100 registros más nuevos de 102 sintéticos, con 64 sicilianas y 36 respuestas a d4. El lote de 100 partidas cortas completó 200 medias jugadas analizadas. Una consulta independiente, solo de lectura y en memoria, recuperó 100 partidas públicas distintas de Chess.com y 100 de Lichess. Se reprodujeron las jugadas y se comprobó el color en ambas muestras. Esas 200 partidas públicas no recibieron una revisión completa de Stockfish.
- Lichess `48a8c0e733facfdc9a3723fe882e51ec28014074`. 149 etiquetas de familia, 3.177 nombres, 3.865 secuencias, 500 códigos ECO, 37.700 medias jugadas, 8.801 prefijos, 7.983 posiciones y 8.192 aristas. 90.426 fichas, repartidas en 37.700 guiadas, 37.700 de memoria y 15.026 aplicadas. Hay decisiones negras en 3.845 secuencias. Las otras 20 solo registran la primera jugada blanca. Validación automática completa más 125 líneas de muestra. El control automatizado de textos no acredita revisión pedagógica humana de todas las fichas.
- La matriz de Chromium y WebKit cubrió 1.116 estados en los diez tamaños solicitados. Se registraron 400 capturas y 67 barridos con axe sin hallazgos en sus ámbitos. Se añadieron 176 capturas del recorrido y de las actualizaciones. Las pruebas sociales incluyen tres identidades, un tercero sin autorización, duplicados, aislamiento y retirada. [Accesibilidad](LEO-VISUAL-AUDIT.md) · [Amistades](LEO-FRIENDS.md) · [Comunidad](LEO-COMMUNITY.md).
- `npm audit --audit-level=high` devolvió cero vulnerabilidades conocidas. Las tres alertas de Gitleaks en los 28 cambios hasta la revisión de código fueron cadenas de posición FEN en teaching.ts, comprobadas individualmente. Ninguna contenía credenciales.

## 15. Medidas de rendimiento

Carga local en frío, con el trabajador de servicio desactivado para la medición. LCP en milisegundos, referencia 1.4 → 1.8. Los valores son observaciones de laboratorio bajo carga variable.

| Navegador | 390 px | 1440 px | Mayor evento observado en 1.8 |
|---|---|---|---|
| Chromium | 396 → 476 | 388 → 404 | 24 ms |
| WebKit | 571 → 464 | 575 → 439 | 40 ms |
| Firefox | 510 → 601 | 501 → 515 | 33 ms |

El CLS de Chromium fue 0,00031 en móvil y 0,00009 en escritorio. No se obtuvo CLS en los otros dos motores ni INP de campo. El JS transferido en el recorrido de Chromium aumentó de 724.663 a 744.412 bytes. En la prueba de 100 partidas, el análisis rápido de una posición a profundidad 9 tardó 118 ms en frío y 7 ms con caché. Se recuperaron 100 de 100 y 500 de 500 partidas en las pruebas de persistencia.

## 16. Límites

La emulación móvil no certifica Safari instalado en un iPhone, Android físico, teclado virtual, batería o suspensión real prolongada. Se requiere un origen HTTPS autorizado para probar la PWA desde otro dispositivo. Chess.com funciona por nombre público y PGN. No se verificó acceso OAuth de Chess.com ni una sesión Lichess con credenciales privadas. La recuperación requiere guardar el código antes de perder el acceso. La moderación es manual. El nuevo motor educativo y las clasificaciones reales siguen pendientes.

## 17. Rama y revisiones

Rama local `feature/leonardo-app-v14-v18`. Base de la auditoría `2b8525f`. Coordinación y arranque `d164de0`. 1.4 y adaptador `18325cf`, `dc640d5`. Entrenador `8988431`. PWA `f0ff28f`. Repertorios y simulación `519fbfb`, `fdff34d`. Academia `8c5dd93`, `33260ec`. Servidor `ed18182`. La revisión de código probada fue `9cbf5dc5e985e31e0c45188f6518b0379096f080`. Las pruebas externas y de dispositivo se guardaron en `a6936b5`. La documentación y las capturas se registran aparte.

## 18. Preparación de la solicitud

[Propuesta de PR](V18-PR.md) para revisión sobre la rama de desarrollo, con migración y retorno. El borrador público histórico no contiene estos cambios. Los dos trabajos de Actions consultados corresponden a `9a37af0`. No hay ejecución remota atribuible a esta revisión local.

## 19. Acceso local

La aplicación quedó en [http://127.0.0.1:5499/](http://127.0.0.1:5499/), en el Mac que ejecuta Node. La versión instalada en el iPhone desde otro origen no cambia con esta entrega. Para iniciar de nuevo desde la raíz de `tempofoil-v1` con el servidor detenido, usar Node 24.14.0.

```sh
npm ci
npm run build
PORT=5499 DATA_DIR="$PWD/data/local18" npm start
```

## 20. Cómo probar la PWA

1. Abrir la raíz, elegir 1200 y Continuar → Empezar sin cuenta. Probar Ab5 en la Italiana y continuar con la línea objetivo.
2. En Aprender → Academia, buscar «Anticipar la amenaza», pedir una pista y salir. Reabrir la raíz para retomar el ejercicio. En Progreso → Comunidad se puede explorar la biblioteca de este servidor.
3. En Ajustes, verificar los recursos sin conexión. Tras guardar, pulsar Actualizar a la última versión. El botón consulta el mismo origen. Ver la [guía de instalación](LEO-PWA.md) y las [pruebas de actualización](V18-MIGRATION.md).

## 21. Preparación para producción

Candidata para revisión local. La compilación habitual y la instalación limpia produjeron `tempofoil-1b23bc3b135e9b` con 224 recursos. También se verificó la alternativa estática para dispositivos. Para publicar quedan la [lista operativa](RELEASE-CHECKLIST.md), la comprobación física, el acuerdo con los proveedores y la autorización del responsable. No se desplegó ni se modificó el repositorio remoto.
