# Tempofoil · Entrega local de la academia personal

La aplicación está preparada para estudiar, importar partidas terminadas y practicar los errores sin cuenta, suscripción, publicidad o inferencia de IA remota. La rama local es `feature/personal-academy`. La compilación con servidor es `tempofoil-beebd7ec457b03` y la compilación estática para el dispositivo es `tempofoil-461e726ae90a0a`. La base de código que produjo esas compilaciones corresponde a `de99442`. Los commits siguientes añaden pruebas y documentación.

[Ver las pantallas](personal/VISUAL.md) · [Buscar una variante en el informe](personal/coverage.html) · [Consultar las filas en JSON](personal/coverage.json) · [Leer las pruebas de ajedrez](PERSONAL-AUDIT.md) · [Consultar el control por fase](PERSONAL-STATUS.md)

## Prueba en esta Mac

1. Entra en [Hoy](http://127.0.0.1:5511/#home) o abre la Italiana con [blancas](http://127.0.0.1:5511/#study/f21db3f039822f3d/w) o [negras](http://127.0.0.1:5511/#study/f21db3f039822f3d/b). El puerto 5511 usa un perfil de navegador propio y una base local separada. Se conservó la instalación anterior.
2. Juega en **Aprender** o pulsa **Mostrar**. En [la posición de 4.c3](http://127.0.0.1:5511/#study/f21db3f039822f3d/w/at-6) se explica cómo preparar d4 y recapturar ganando un tiempo sobre el alfil. Abre **Estrategia y cálculo** o **Comparar candidatas**. Cada jugada distingue catálogo, muestra y continuación de estudio.
3. En **Practicar**, reproduce la línea desde el comienzo. Si después de 1.e4 e5 2.Cf3 Cc6 eliges 3.Ab5, la app reconoce la Española y permite reintentar sin mostrar la respuesta italiana. Puedes pedir la idea, la pieza, el origen y por último la solución. Girar el tablero conserva el bando. Al cambiar de color se recupera la posición guardada de ese bando.
4. Compara la primera diferencia en **Variantes**, prueba **Respuestas aleatorias** cuando la familia tenga alternativas del rival y entra en **Medio juego**. La memoria exige la ruta elegida. En la aplicación de ideas se admiten las jugadas verificadas dentro de 22 centipeones de la primera opción de la búsqueda. Los mates se tratan aparte. Si se ensaya una respuesta equivalente, la aplicación avisa antes de retomar la referencia.
5. Abre [Mis partidas](http://127.0.0.1:5511/#games). Pega un PGN, importa un archivo o introduce un nombre público de Chess.com o Lichess. Selecciona la partida, revisa el primer error y usa **Reintentar** antes de consultar el motor. En **¿Por qué?** y **Comparar variantes** puedes identificar la respuesta rival que importa y recorrer la mejora. **Profundizar** vuelve a analizar la posición. Guarda la decisión para repasarla.
6. [Progreso](http://127.0.0.1:5511/#progress) separa intentos independientes, ayuda, repaso y transferencia a partidas posteriores. [Academia](http://127.0.0.1:5511/#academy) conecta los ejercicios con el repertorio y los errores reales cuando existe evidencia. Los planes de Hoy admiten 5, 10, 15 y 30 minutos.

## Qué se conservó y qué cambió

Se verificó el punto de partida 1.8.0-rc.1, commit `88a0cb2fc5be50e6d3123d1ba67e989894bf9a3b`. Ya existían el tablero, cursos breves, biblioteca, repertorios, estudios, importación, revisión, Stockfish, repetición espaciada y PWA. No apareció una entrega del motor educativo de Soaks o Claude entre las ramas y solicitudes consultadas. Se implementó en esta rama respetando los contratos compatibles. La otra copia de trabajo quedó intacta.

Se conservaron React, TypeScript, chess.js, Stockfish Lite, FSRS, IndexedDB y el servidor opcional con SQLite. La navegación principal ahora se concentra en Hoy, Aperturas, Mis partidas y Progreso. Los módulos sociales y de publicación quedan aislados para pruebas de compatibilidad. No se borraron las tablas históricas. Las simulaciones se abren desde posiciones de estudio. Las funciones educativas son gratuitas.

- El [motor de explicaciones](UNDERSTANDING.md) compara el tablero anterior y el posterior. Comprueba ataques, defensas, capturas legales, material, estructura, desarrollo y seguridad del rey. Usa contexto de la apertura y líneas verificadas. Separa hechos de hipótesis estratégicas y ofrece resumen, estrategia, cálculo y recordatorio en español e inglés. La profundidad del texto varía con el nivel.
- El dominio conserva las reglas y el razonamiento. Los módulos de aplicación construyen los ejercicios y recuperan el progreso. Los adaptadores gestionan índices, paquetes, trabajadores, importación y persistencia. La interfaz comparte la posición con evaluación, notación y tablero. La práctica oculta las pistas que revelarían la respuesta.
- La [revisión](PERSONAL-REVIEW.md) compara la jugada real y las alternativas desde el mismo punto. Conserva el PGN y separa teoría, calidad y ramas hipotéticas. La consulta de productos y documentación pública motivó el reintento previo a la solución, el control de profundidad y la separación entre vista principal y detalles. El acceso directo a Chessable fue limitado. Se consultó documentación pública sin sesiones de pago.
- El [informe de patrones](PERSONAL-PATTERNS.md) separa posiciones repetidas de motivos compartidos. Muestra denominadores, ritmo, fase y presión de tiempo solo con lecturas compatibles. Una derrota o un reloj bajo por sí solos no explican la causa de un error. El repaso prioriza carencias reales. Al ampliar respuestas válidas conserva la programación anterior. Una sustitución incompatible pide confirmación.
- Se añadieron diez materias con 30 actividades de fundamentos, táctica, finales, juego posicional, peones, sacrificios, cálculo, visualización, defensa y medio juego. Tienen ejemplos, demostración, uso independiente y aplicación. Se conservan también las lecciones anteriores.

## Cobertura y procedencia

Se usaron las cinco tablas Lichess de la revisión fijada `48a8c0e733facfdc9a3723fe882e51ec28014074`. El [inventario previo](personal/inventory.json) y el [resumen calculado](personal/summary.json) mantienen separados los órdenes que llegan a la misma posición. Todas las cifras siguientes excluyen tres ejemplos propios de Zaragoza, salvo cuando se indica expresamente.

| Medida | Resultado comprobado |
|---|---:|
| Familias literales, nombres distintos y códigos ECO | 149 / 3.177 / 500 |
| Secuencias de origen preservadas y reproducidas | 3.865 de 3.865 |
| Medias jugadas originales y añadidas | 37.700 + 126.293 |
| Medias jugadas con explicación en cada idioma | 163.993 |
| Apariciones con aporte editorial / generadas por reglas | 15.015 / 148.978 |
| Posiciones previas distintas explicadas y verificadas | 96.720 |
| Posiciones distintas con ejemplos incluidos | 96.808 |
| Líneas principales distintas que alcanzan 20 jugadas completas | 155 de 155 |
| Otras variantes que alcanzan 15 jugadas completas | 3.708 de 3.710 |
| Líneas de al menos 25 jugadas completas | 908 |
| Alternativas contrastadas, contando apariciones | 333.652 |
| Decisiones practicables con blancas y negras | 82.020 + 82.022 = 164.042 |
| Rutas con corrección / pasos históricos excluidos de práctica | 263 / 19 |
| Explicaciones ausentes, ramas incompletas sin desenlace y fallos de validación | 0 / 0 / 0 |

Una media jugada corresponde al turno de un solo bando. Las 149 etiquetas se agrupan en **147 cursos para cada color**. Las etiquetas de Londres comparten itinerario. La tabla oficial aporta 147 líneas principales de blancas y 146 de negras, con coincidencias entre colores. Para el curso restante de negras se usa el ejemplo de Zaragoza `tf-zaragoza-0001`. Las 155 principales oficiales llegan al menos a la jugada 25. Una posición puede aparecer en más de un curso. El total de práctica cuenta una decisión por paso de la ruta corregida, sin multiplicar por idioma, modo o repeticiones. Las tres secuencias locales aportan otras 130 decisiones.

Se preservaron tres mates anteriores al objetivo, sin alargarlos artificialmente. En el mate del loco y el mate de los guardiamarinas la demostración termina a las 4 y 19 medias jugadas. El gambito Young acaba a las 37. Al volver al punto crítico, las rutas de práctica tienen respectivamente 40, 50 y 50 medias jugadas. Todas las demás secuencias llegan al menos a 40 medias jugadas.

Las [fuentes y licencias](PERSONAL-SOURCES.md) identifican el catálogo CC0, la muestra de 7.480 partidas de titulados de Lichess Broadcasts con atribución CC BY-SA y 16.162 partidas prácticas de 1.100 a 1.299 Lichess bajo CC0. En 1.591 finales de catálogo se encontró una continuación de titulados y en 1.201 una práctica. Hubo 1.753 finales sin respuesta observada en ninguna muestra. Una referencia compartida en las primeras jugadas no acredita una partida magistral de toda la variante. Se conservaron estas carencias.

La preparación reproduce el historial legal, consulta el árbol y las transposiciones, cruza las observaciones humanas y evalúa candidatas de Stockfish. Se favorecen continuaciones documentadas entre opciones cercanas. De los pasos añadidos, 4.740 se atribuyen al grafo, 4.197 a titulados, 689 a la muestra práctica, 7 a selección didáctica explícita y 116.660 a cálculo del motor. Las continuaciones educativas no amplían la teoría oficial.

## Qué está verificado

- **Instalación y seguridad.** Node 24.14.0, instalación limpia con el archivo de dependencias fijadas, formato, lint, tipos, compilación y comprobación de recursos, licencias, hashes y dependencias. La compilación de producción coincidió archivo por archivo con la de una copia local limpia. La auditoría de npm no detectó vulnerabilidades en esa ejecución.
- **491 pruebas** en 95 archivos con la consulta pública voluntaria habilitada. **148 pruebas de navegador** en la compilación final, 142 personales y 6 de compatibilidad en una compilación aislada. La prueba de actualización desde la base instalada mantuvo partidas, análisis, experiencia, marcadores, repertorio y una lección en curso. La compilación exclusiva del dispositivo se abrió sin solicitar servicios de cuenta.
- **Catálogo completo.** Se repitió la validación desde una copia limpia. La [auditoría independiente](personal/audit.json) también contrastó 526.507 candidatas, incluidas correcciones y repeticiones, con los registros de generación. Se recorrieron 100 variantes poco comunes, 20 por tomo, además de las pruebas de la Italiana, la Española, las ramas solicitadas de la Siciliana y la Caro-Kann y las partidas sintéticas. La [descripción de los casos](PERSONAL-AUDIT.md) incluye problemas encontrados y corregidos en Falkbeer y el Dragón hiperacelerado.
- **Análisis.** Stockfish Lite 19.0.2 en un trabajador local. En una partida sintética, tras 4.Dd1 identificó la omisión de 4.Dxf7# y la protección del alfil de c4. El ensayo de esa decisión alcanzó profundidad 22. Las pruebas incluyen el reinicio en la posición correcta, duplicados, conservación del original y navegación. Se probaron lotes sintéticos de hasta 500 partidas para rendimiento.
- **Datos públicos reales.** La comprobación de importación recuperó 100 partidas terminadas únicas y reproducibles de Chess.com en 1.969 ms y 100 de Lichess en 4.792 ms. El primer proveedor omitió 13 registros no seleccionados. Se verificó la importación y reproducción. El análisis profundo de cada jugada de esas 200 partidas no formó parte de esa medición. No se usó la cuenta privada de Leonardo.
- **Interfaz.** [Comparación visual](personal/VISUAL.md) en Chromium y WebKit. Se recorrieron 33 pantallas de aprendizaje y 1.116 estados de la matriz visual y de accesibilidad sin incidencias detectadas. Hubo pruebas táctiles, de arrastre, de teclado, promoción, giro, pausa, reanudación y recarga. Se probaron ambos temas y los seis formatos solicitados. Son navegadores emulados en macOS. No hubo prueba física de iPhone.
- **Rendimiento y red.** A 390 × 844, las medianas de la primera lección fueron 331 ms en Chromium y 339 ms en WebKit. La reapertura en la misma página tardó 11 y 17 ms. El primer fotograma tras el toque tardó 15,5 y 14 ms. Seis de seis sesiones continuaron con el servidor detenido. Ambos navegadores descargaron y comprobaron los 162 paquetes y abrieron lecciones de ambos colores sin red. [Método, almacenamiento, aciertos y memoria](PERSONAL-PERFORMANCE.md).

## Alcance del análisis

Las búsquedas de preparación tienen profundidad acotada, habitualmente 8 en las continuaciones y 9 en decisiones de origen. Hay comprobaciones adicionales de profundidad 12 a 16 en riesgos, correcciones y casos concretos. Stockfish puede cambiar de opinión al profundizar. Las lecciones distinguen la búsqueda restringida y la comparación cuando discrepan. En partidas, la pasada de lote parte de profundidad 6. Los análisis rápido, estándar y profundo tienen como objetivos 12, 14 y 18, con búsquedas críticas hasta 22 si alcanza el tiempo. Se registra lo efectivamente completado. El clasificador y la precisión son propios de Tempofoil.

Se validaron las reglas y los textos por fila. Las comprobaciones automáticas y las revisiones por muestra no garantizan la estrategia óptima ni sustituyen la revisión humana de las 163.993 explicaciones. Los conceptos tácticos y posicionales dependen de la evidencia disponible en cada posición. Una muestra humana local no representa todos los Elo. Las importaciones externas dependen de disponibilidad, límites del proveedor y datos que este exponga. El nombre público no autentica al titular. No se configuraron credenciales OAuth privadas.

## Cómo iniciar, actualizar y reproducir

Desde la raíz de la copia local de esta rama, con Node 24.14.0 y npm, ejecuta lo siguiente. Si las dependencias y la compilación de entrega siguen presentes basta la última línea. El servidor de entrega ya escucha en 127.0.0.1, puerto 5511. Se detiene con Ctrl+C en la terminal que lo inició.

```sh
git branch --show-current
npm ci
npm run build
PORT=5511 DATA_DIR="$PWD/data/personal" npm start
```

Para actualizar, exporta el perfil desde Ajustes, respalda la base SQLite con el servidor detenido si usas cuentas locales, conserva el mismo origen y directorio de datos y recompila la revisión elegida con los comandos anteriores. En la PWA usa **Ajustes → Actualizar a la última versión**. En [Aperturas → Sin conexión](http://127.0.0.1:5511/#packages) elige un filtro o la colección entera y pulsa **Descargar y verificar**. La primera descarga de los 162 paquetes ocupa 27,64 MB. El inicio de la aplicación ocupa 5,58 MB y Stockfish añade 1,87 MB. Comprueba también la disponibilidad del motor en Ajustes. Los datos del usuario ocupan espacio adicional. El navegador decide las cuotas y puede desalojar recursos. Al reintentar se conservan los paquetes válidos.

Para comprobar la copia entregada se pueden ejecutar las siguientes órdenes. Las fuentes ya están preparadas. La verificación normal no necesita obtener los archivos masivos.

```sh
npx playwright install chromium webkit
npm run check
npm run catalog:check
npm run coach:check
npm run study:check
node scripts/independent-catalog.mjs
node scripts/verify-lesson-sample.mjs
npm run verify:v1
node scripts/verify-dossiers.mjs --check
npm run qa
node scripts/verify-offline-curriculum.mjs
npm run study:performance
node scripts/learning-visual.mjs dist v14
node scripts/v14-visual.mjs
npm audit --audit-level=high
```

Para incluir una actualización real desde la versión previa, indica la ubicación de su compilación en `PWA_PREVIOUS_DIST` al ejecutar las pruebas de navegador. Para las comprobaciones públicas opcionales con conexión se usaron `PUBLIC_SMOKE=1 npx vitest run test/providers-live.test.ts` y `PUBLIC_SMOKE=1 node scripts/verify-public18.mjs`.

Para regenerar todas las rutas tras un cambio deliberado de datos, sigue primero [el procedimiento de actualización del catálogo](eco.md) y [las instrucciones de las muestras](PERSONAL-SOURCES.md). La generación es costosa y corresponde al equipo de desarrollo. Se puede reanudar con la misma orden y las mismas fuentes.

```sh
node scripts/human-sample.mjs --verify
SF_WORKERS=6 npm run study:generate
npm run study:check
node scripts/personal-audit.mjs --logs --engine
npm run build
```

El avance se guarda en `output/personal/generation.json`. Las rutas por identificador y los registros de búsqueda quedan en ese directorio. Se verifican versión de motor, fuentes y código antes de reutilizar el trabajo. El [manifiesto distribuido](../src/infrastructure/study-manifest.json) enlaza cada identificador con su paquete y su SHA-256. El control con `--logs` necesita los registros de generación locales. No se deben mezclar paquetes y manifiestos de distintas ediciones.

La variante estática se construye por separado. El comando siguiente sustituye la carpeta de salida de esa copia, por lo que se ejecutó en una copia limpia independiente. La salida ya verificada de esta entrega se conserva en `output/personal/device-only`.

```sh
VITE_DEVICE_DEMO=1 VITE_DIRECT_IMPORT=0 npm run build
node scripts/verify-device18.mjs "$PWD/dist"
```

La entrega es local. No se publicó en GitHub, no se modificó la rama de producción y no se desplegó en Vercel. Un iPhone no puede usar la dirección 127.0.0.1 de esta Mac. La instalación pública anterior se mantiene en su versión publicada.
