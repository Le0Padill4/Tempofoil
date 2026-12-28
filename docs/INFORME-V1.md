# Tempofoil 1.0.0-rc.1 · Informe de entrega

## Qué puede probar el jugador

Tras importar partidas terminadas, abre **Tendencias**. Elige una recomendación de tu color, mira qué respuesta te faltó y practícala. Si completas una apertura puedes continuar contra el motor. Al importar nuevas partidas, comprueba si volviste a encontrar esa posición y qué jugaste. No hace falta una cuenta para realizar el recorrido.

La auditoría anterior usó `0975094b4faab6de9c482fdb26e52698f5cfce99`. El desarrollo partió de [a8edf86778b73fa4f996e2333a25a073488322ff](https://github.com/Le0Padill4/Tempofoil/commit/a8edf86778b73fa4f996e2333a25a073488322ff), que ya incluía la construcción móvil desde Git. La primera compilación del candidato se preparó en `7377d8bd9b75e56bf94de4d776b20afa4cc4e3aa`. La corrección del inventario sin red y sus verificaciones quedan identificadas en la [rama de revisión](https://github.com/Le0Padill4/Tempofoil/commits/dev/tempofoil-v1/), la [solicitud de cambios #1](https://github.com/Le0Padill4/Tempofoil/pull/1) y [GitHub Actions](https://github.com/Le0Padill4/Tempofoil/actions/workflows/verify.yml?query=branch%3Adev%2Ftempofoil-v1).

El trabajo se hizo sobre una copia limpia del [repositorio público](https://github.com/Le0Padill4/Tempofoil) y se mantuvo aparte el árbol de trabajo original. Se preservan la práctica por color, el repertorio, las claves de memoria FSRS, las partidas guardadas, el estilo clásico, el modo invitado, la actualización de la PWA y la importación de PGN. El candidato no requiere suscripciones ni servicios de IA.

## Cambios por versión

| Fase | Resultado que se puede comprobar |
|---|---|
|[0.2](V02-EVIDENCE.md)|Las cinco propuestas repetidas del caso Grob quedan en dos decisiones únicas. Dos partidas con blancas y una con negras en la Caro-Kann conservan sus colores. Una derrota sin análisis deja de generar dos ejercicios de supuesta debilidad. El reloj cuenta tiempo activo y la cantidad de ejercicios se elige aparte.|
|[0.3](V03.md)|Océano, Clásico y modo claro, personalización del tablero, menor movimiento, controles táctiles, comparación de variantes, orden e historial de filtros.|
|[0.4](V04-REVIEW.md)|Antes, jugada y solución comparten posición de partida. El gráfico, la notación, la explicación y el reintento siguen la selección. Hay historial por secuencia y por transposición.|
|[0.5](V05.md)|Árbol por color y huecos observados. En el caso de prueba tras 1.e4 c6 se guarda 2.d4, se cubren dos de tres decisiones, se recupera la rama al recargar y el siguiente hueco aparece tras 2…d5. Guardarla de nuevo no crea otra copia.|
|[0.6](V06.md)|Se cotejan decisiones aprendidas con partidas terminadas más tarde. Se muestran dos tableros y un informe semanal. En la prueba con Ac4 solo cuenta el encuentro posterior, incluso después de reimportar. Se excluyen fechas ambiguas. Una coincidencia no demuestra una mejora de Elo.|
|[0.7](V07-OPPONENT.md)|Rival basado en respuestas observadas, errores o huecos, semilla de reproducción y transición a Stockfish. Aprende, Recuerda, Aplica y Continúa llevan al medio juego. Hay [16 ejercicios comparativos](V07-EDUCATION.md) en ocho pares de estructuras.|
|[0.8](V08.md)|Inventario local, comprobación del motor, recuperación tras interrupciones, combinación de dos dispositivos y revocación de sesiones en el servidor opcional. La importación pública funciona. El acceso OAuth de Chess.com sigue pendiente.|
|1.0|Demo sin cuenta, controles de publicación, matriz de pantallas y pruebas de recuperación. El candidato está destinado a revisión privada de su funcionamiento. No hay promoción a producción.|

### Criterios técnicos y de enseñanza

Se conservan React, TypeScript, Vite, chess.js, IndexedDB y SQLite. Las [decisiones de arquitectura](ARCHITECTURE-DECISIONS.md) separan las reglas de los componentes y de los adaptadores. La identidad de una pregunta usa posición legal y soluciones. La tarjeta histórica conserva su propia identidad. Así se eliminan repeticiones accidentales dentro de una sesión sin borrar el historial. Los cálculos intensivos de motor, importación y combinación se ejecutan en trabajadores.

La [investigación de doce productos](V1-RESEARCH.md) mostró la utilidad de explicar el primer desvío, distinguir una alternativa legal de un fallo de memoria y volver a calcular antes de enseñar la respuesta. Se probaron recorridos públicos de Chessbook, Chessreps y Listudy, entre otros. Las rutas restringidas de Chess.com y Lichess se estudiaron mediante documentación. No se accedió a cursos privados.

| Medida | Resultado |
|---|---|
|[Lichess](eco.md) · revisión `48a8c0e733facfdc9a3723fe882e51ec28014074`|149 etiquetas familiares, 3.177 nombres completos, 3.865 secuencias y 500 códigos ECO|
|Estructura|37.700 medias jugadas, 8.801 prefijos, 7.983 posiciones normalizadas y 8.192 aristas|
|Aprendizaje|147 cursos por color. 3.865 líneas para blancas y 3.845 para negras. Veinte líneas acaban con el primer movimiento blanco|
|[Cobertura del catálogo](catalog-coverage.json)|37.700 pasos guiados, 37.700 de memoria y 15.026 instancias de decisión. Total de 90.426 instancias. Se corrigen 82 prefijos en 99 líneas|
|[Decisiones a Elo 1200](decision-counts.json)|4.648 posiciones y 6.834 combinaciones distintas de posición y soluciones. Se cuentan 106 instancias de corrección|
|Etapa Aplica|7.723 tarjetas en 1.903 posiciones para 7.710 pares de secuencia y color. Es otra vista del currículo y se cuenta por separado|
|Contenido en español e inglés|65 decisiones distintas de redacción específica frente a 56. De 8.801 prefijos, 67 tienen nota específica y 8.734 usan hechos geométricos. Las 16 comparaciones recorren 173 medias jugadas legales. No hay certificación humana de las explicaciones|

### Evidencia y límites

- Stockfish 19 local analizó por ambos colores 100 partidas públicas elegibles, con 6.726 medias jugadas y 6.709 clasificaciones. En 17 faltó evidencia concluyente. La importación no otorgó XP. El análisis y la reapertura se verificaron en una sesión efímera. No se incluyen sus partidas. El método propio [tempofoil-wdl/3](V04-REVIEW.md) compara alternativas desde la misma raíz y admite once distinciones. Las búsquedas breves pueden pasar por alto recursos.
- El PGN sintético reproduce el mate tras g4 y la oportunidad perdida con Qd1. El reintento vuelve a h5 antes de jugar Qxf7#. La suite separa los resultados reales de las clasificaciones de prueba.
- Con 500 partidas sintéticas, el parseo bajó de 1.008 a 60 ms y la reapertura de 965 a 46 ms. La búsqueda inicial pasó de 123 a 168 ms. Había diez recorridos repetidos, favorables a la caché. En el ensayo adicional de 500 trayectorias distintas el parseo pasó de 1.197 a 1.167 ms. Consulta el [protocolo y los resultados](QA-REPORT.md) para interpretar las cifras.
- La comprobación local con la prueba pública opcional pasó 273 pruebas. Los recorridos incluyen recuperación de escritura, borrado de cuenta, partidas parciales y un archivo simulado de 101 partidas con pausa y reanudación de las 100 más recientes. La matriz visual cubrió 640 estados y 32 análisis automáticos de accesibilidad. Tras corregir etiquetas se repitieron los 128 estados horizontales. Se verificaron teclado, foco, interacción táctil y movimiento reducido. Falta comprobar VoiceOver y dispositivos físicos.
- Las [cuentas opcionales](V08-SYNC.md) necesitan el servidor Node con SQLite persistente. La combinación es explícita y conserva los conflictos para resolverlos. No hay recuperación por correo ni cifrado de extremo a extremo. La versión estática de Vercel usa el modo dispositivo. La instalación sin red requiere una primera carga y preparar el motor. El sistema puede liberar almacenamiento.

## Vistas verificadas

Capturas reales con datos sintéticos. WebKit a 390 × 844 y Chromium a 1440 × 900.

| Hoy antes | Hoy en el candidato |
|---|---|
|![Hoy en el tema anterior](v1/before-webkit-390-today.png)|![Hoy con reloj y controles](v1/webkit-390-today.png)|

| Revisión anterior | Revisión en el candidato |
|---|---|
|![Antes de los cambios](v1/before-chromium-1440-review.png)|![Revisión del candidato](v1/chromium-1440-review.png)|

| Lección | Rival | Medio juego |
|---|---|---|
|![Guía](v1/guided.png)|![Respuestas del rival](v1/opponent.png)|![Continuar jugando](v1/middlegame.png)|

| Comparación | Mate omitido | Transferencia |
|---|---|---|
|![Planes](v1/comparison.png)|![Mate en f7](v1/mate.png)|![Partida posterior](v1/transfer.png)|

## Instalación y publicación

Con Node 24.14.0, npm y Git, ejecuta los pasos de [instalación y demostración](../README.md#ejecutar-desde-el-código-fuente). La comprobación del candidato requiere el SHA publicado, instalación limpia, controles locales y los dos eventos de Actions. El informe de entrega de la solicitud registra los resultados externos.

Antes de autorizar producción, revisar el [contrato de operación](operations.md), respaldos y restauración, HTTPS, límites de registro, almacenamiento, permisos de los [proveedores](providers.md) y pruebas en dispositivos reales. La aprobación, el cliente registrado y la configuración de Chess.com siguen siendo externos. No se enviaron solicitudes a proveedores. El acceso con nombre público no verifica la titularidad.
