# Tempofoil 1.4 · Control de ejecución

Base local y remota 9a37af0 en dev/tempofoil-v1. Cambio en dev/tempofoil-v1.4, sin publicación, despliegue ni fusión.

- [x] Auditar el producto, los PR y las pruebas de 1.3. Los dos trabajos del PR 1 estaban aprobados. Se conserva la copia independiente tempofoil con sus cambios.
- [x] Reproducir las deficiencias móviles y la agrupación errónea en Tendencias. [Mediciones](V14-PRODUCT-AUDIT.md).
- [x] Corregir la clave compartida de recurrencia y verificarla con 27 pruebas dirigidas. La prueba fallaba al mezclar Dd1 y De2. El parche mencionado no estaba en el proyecto ni en Descargas.
- [x] Simplificar navegación, inicio, importación y progresión. Los archivos mensuales desordenados perdían dos de las 64 decisiones de peón de rey. Prueba roja y verde con 102 originales y los 100 PGN esperados.
- [x] Verificar pistas, pedagogía, temas recurrentes y revisión. 31 series editoriales. Se validaron los 8.801 prefijos en ES y EN. Dos partidas distintas con Dd1 dan una repetición sin añadir jugadas del motor a la línea real.
- [x] Comprobar importación pública desde el navegador con 3 partidas por proveedor y un lote real de 100 de Chess.com con recarga. Se analizaron sus 6.726 medias jugadas en una sesión aislada, con 6.709 clasificaciones. Sin incluir los historiales en el repositorio.
- [x] Contrastar las dos compilaciones, PWA, idiomas y el catálogo completo.
- [x] Revisar capturas y cerrar pruebas independientes y documentación.

## Matriz de funciones

| Área | Implementación y prueba | Límite |
| --- | --- | --- |
| Inicio, navegación y accesibilidad | Hoy, Aprender, Partidas y Progreso. El invitado juega tras elegir el nivel. Comprobados 10 tamaños, dos temas y dos idiomas en [la matriz visual](V14-VISUAL.md). | El zoom y el área disponible se midieron en navegador. Falta uso en dispositivo físico con VoiceOver. |
| Biblioteca y repertorio | Recorrido por ambos bandos, respuestas del rival, alternativas, pistas y recuerdo. Se mantienen los enlaces profundos y los intercambios de repertorio. [Cobertura](V14-LEARNING-SYSTEM.md). | Las entradas que terminan en la primera jugada blanca carecen de una réplica oficial en esa línea. |
| Datos e importación | Invitado, PGN, Chess.com y Lichess públicos. Se probaron perfiles distintos, respaldos y recuperación, así como conflictos de sincronización en el servidor local. [Acceso a proveedores](providers.md). | La compilación de dispositivo no sincroniza mediante SQLite. OAuth y los servicios de producción necesitan configuración externa. |
| Informe y entrenamiento | Diferencia ambos bandos, repetición exacta y tema, revisa oportunidades perdidas y programa el repaso. [Reglas](ANALYTICS-1.4.md). | Con pocos datos se comunica el tamaño de la muestra. La transferencia exige una fecha inicial verificable. |
| Análisis | Stockfish 19 Lite local, gráfica, reintento sin pistas, jugada recomendada y comparación de candidatas. [Método](V14-GAME-ANALYSIS.md). | No hay etiqueta para movimientos sin evidencia suficiente. La precisión depende de la búsqueda. |
| PWA | Se probó la transición de 1.3 a 1.4 conservando el avance. Se comprobó la recuperación de descargas fallidas y el motor descargado sin red. | La instalación desde Safari y las restricciones de memoria reales de iOS requieren un iPhone. |

## Resumen para revisión del cambio

**Título sugerido** · Tempofoil 1.4 — sesiones guiadas, corrección de errores recurrentes e informe móvil.

La rama parte de `9a37af0f05f57049b6aaa08c1aae405c401669cb` en `dev/tempofoil-v1`. La base conserva el historial del [PR 1](https://github.com/Le0Padill4/Tempofoil/pull/1). Para revisar únicamente 1.4, usa `git diff dev/tempofoil-v1...dev/tempofoil-v1.4`. El PR remoto y main se mantuvieron intactos. Las comprobaciones de GitHub del PR corresponden a su revisión previa. La ejecución de 1.4 es local.

La corrección evita mezclar movimientos diferentes en una posición común y tomar las partidas equivocadas al truncar archivos. La nueva ruta propone una tarea, conserva la sesión y permite contrastar el intento con una recomendación sin modificar el PGN. Los puntos de mayor riesgo son el cambio de perspectiva al cambiar de perfil, la reanudación sin red y la separación entre partida y análisis. Se mantuvieron los contratos de datos actuales y se añadieron comprobaciones para los tres. [Informe de pruebas](V14-QA-REPORT.md) · [Capturas](v14/README.md) · [Decisiones de arquitectura](ARCHITECTURE-DECISIONS.md).

## Antes de una publicación

- [x] Comprobar la compilación con Node 24, los recursos para dispositivo y el inventario del motor.
- [x] Ejecutar las pruebas de regresión, las importaciones públicas y los controles de catálogo, accesibilidad y presentación.
- [x] Excluir de los cambios el historial importado, las bases locales, los perfiles y las trazas privadas.
- [ ] Verificar la instalación y actualización en iPhone físico, la entrada de texto con el teclado de iOS, VoiceOver, el retorno tras suspensión y la recuperación en modo avión.
- [ ] En el destino elegido, comprobar HTTPS, almacenamiento, límites públicos y copias de seguridad. Confirmar OAuth solo para los proveedores habilitados.
- [ ] Tras la autorización de publicación, ejecutar CI en el commit remoto y validar el entorno resultante. La revisión local no publica una nueva versión.
