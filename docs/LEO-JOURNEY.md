# Recorridos móviles · comprobación independiente de 1.4

Prueba local de la compilación intermedia `d4046ad9fe786e`, antes de integrar el motor educativo de Soaks. Se usaron perfiles limpios, español de Ecuador, 390 × 844 píxeles CSS, Chromium 161.0.8219.4 y WebKit 27.2 en escritorio. Se simularon toques, clics y teclado. Las partidas externas son sintéticas y el análisis usa Stockfish local. Cerrar y reabrir significa crear otra pestaña en la raíz del mismo perfil. No se probó un teléfono físico.

La [línea base](V18-USER-JOURNEY-AUDIT.md) y el informe actual usan la misma secuencia. Las carpetas locales `output/v18/journey` y `output/leo/journey` contienen las galerías `index.html`. Los registros actuales incluyen 170 capturas del rediseño y seis de instalaciones anteriores. Los toques incluyen enfocar el campo y omiten las teclas de escritura, Atrás y reabrir. La prueba B incluye un desvío de ida y vuelta a Elo.

| Perfil | Resultado en el recorrido revisado |
| --- | --- |
| A · Nuevo | 11 controles visibles en vez de 15. Elo y Continuar llevan a cuatro controles de personalización. Tras cerrar, reaparece la elección pendiente. Atrás devuelve 1200. |
| B · Elo 1200 | Dos decisiones, tres toques hasta la Italiana. El reloj sigue en cero durante la lectura. Bb5 se identifica como alternativa sin revelar Bc4. Después de Bc4, se explica la diagonal y aparece el objetivo de preparar d4. Atrás abre Hoy. |
| C · Sin Elo | Dos activaciones con Enter. Comienza en la posición inicial con un objetivo sobre el peón y la salida del alfil. Una pista con ratón, Atrás y retorno al inicio. |
| D · Lección pendiente | La Caro-Kann del avance reaparece en Hoy. Un toque a 522 px reanuda el paso 2 de 3, tras e4 c6, con idénticos ejercicios y estado. Atrás vuelve a Hoy. |
| E · 100 partidas | Cinco toques para importar. Dos archivos mensuales controlados, 102 partidas. Se comparó cada PGN guardado con la lista de las cien últimas en orden inverso. Se conservaron 64 e4 c5 y 36 d4 d5. Se analizaron 200 medias jugadas. El informe a un toque, Atrás al plan y reapertura con la Siciliana. |
| F · Sin juegos | Cinco toques hasta ver la explicación y entrada como invitado. Atrás y reapertura recuperan la elección de personalización. |
| G · Sin red | Pista y pausa tras entrar como invitado. Se cortó la red con el service worker activo, se cerró y se abrió la raíz. Continuar conserva pausa y tiempo, Reanudar conserva pista 1/4. La segunda reapertura también funciona. |
| H · Final | Cinco omisiones en ocho toques dejan cero XP y cero intentos, sin trofeo. Tras volver aparece Empezar, con reloj nuevo a cero. Cinco aciertos en 18 toques generan 50 XP. |
| I · Perfiles | Dos historiales distintos de Chess.com y Lichess. Cambiar a Alpha, reabrir y elegir Partidas deja visible a Aster. Volver a Beta recupera a Brisa. El selector está bajo Perfiles vinculados y requiere desplazamiento. |
| J · Actualización | En Chromium se probó el botón con dos versiones previas reales, 1.3 `c255a29eacfb9d` y 1.4 RC1 `2f151b68d2768b`. Tras actualizar se cambió el Elo sin conexión, se recargó y se compararon juegos, análisis, marcadores, historial, lección, repertorio, idioma y ajustes en IndexedDB. Se conservaron 10 XP, Qd1, Londres 2/6 y pista solicitada. |
| R · Revisión | Ocho toques desde la primera visita hasta la omisión. Tablero de 335 px, Qd1, explicación y dos acciones a 508 px. Se mostró Qxf7# y se volvió al turno de blancas sin Qxf7 ni Qd1 en el árbol accesible del reintento. |

El botón principal del plan aparece a 598 px durante el análisis y a 488 px al terminar. Las tres filas del informe comienzan a 151, 223 y 295 px. Su enlace de entrenamiento comienza a 484 px, sin desplazamiento. El informe en Chromium pasa de 2453 a 2433 px. Los valores históricos comunicados de 1897 y 4909 px no se reprodujeron con esta muestra.

Medianas de tres contextos nuevos por motor, en milisegundos desde la apertura de la pestaña hasta disponer del selector 1200 y hasta la primera tarea con el alfil seleccionable. Chromium registró 907 y 1482 ms, WebKit 1037 y 1215 ms. Antes se habían medido 896 y 1828 ms, 1006 y 1168 ms respectivamente. Son tiempos locales de automatización con carga variable. El tablero de 343 px se mantuvo a 132.61 y 131.80 px al cambiar la respuesta.

## Hallazgos para volver a comprobar

En esta compilación el nombre del contragambito Morris se abrevia en la cabecera, aunque figura completo al pie. El formulario de importación deja libre media fila. El enlace de entrenamiento del informe mide 21 px de alto. Al reabrir con análisis pausado se observó solo la navegación durante la carga del catálogo. Se comunicaron estos casos al responsable de integración.

## Repetición

Con la versión de producción local ya compilada, ejecutar en terminales separadas. JOURNEY_PREVIOUS designa una carpeta dist anterior y activa un servidor temporal independiente en el mismo origen durante el cambio de versión.

```sh
PORT=5480 DATA_DIR=:memory: npm start
node scripts/journey-leo.mjs
ENGINE=webkit node scripts/journey-leo.mjs
ONLY=J13 JOURNEY_TAG=13 JOURNEY_PREVIOUS="$(cat output/v14/base.path)/dist" node scripts/journey-leo.mjs
ONLY=J14 JOURNEY_TAG=14 JOURNEY_PREVIOUS="$(cat output/v18/base.path)/dist" node scripts/journey-leo.mjs
```

Las rutas de las instalaciones previas son locales. Si faltan, preparar compilaciones independientes desde 9a37af0 y 2b8525f. El guion espera a que termine la escritura antes de cerrar una pestaña durante la preparación. El ensayo original de migración para 1.4 no reconocía los menús de 1.3. El guion adapta esos dos controles a la interfaz instalada.

## Repetición de salida

Se repitieron los recorridos con la PWA `1b23bc3b135e9b` y los dos cambios de versión. En `output/leo/final` quedaron 176 capturas de navegador. En la pantalla de 390 × 844 el tablero inicial mantuvo 343,3 px y el de revisión 335 px. En tres arranques por navegador, las medianas de selector de Elo y primera tarea fueron 645 y 1.627 ms en Chromium, 655 y 841 ms en WebKit. Las medianas de referencia fueron 896 y 1.828 ms en Chromium, 1.006 y 1.168 ms en WebKit. Se midieron en la máquina de desarrollo bajo carga variable. Las diferencias no aíslan el efecto de cada cambio.

En Academia, el regreso al inicio prioriza el ejercicio de amenaza cuando fue la última actividad. El diagrama, la pista y la acción de continuar están visibles sin desplazarse. El flujo de tres cuentas y el cambio de usuario en varias pestañas se verifican aparte. [Comparación](v18/README.md).
