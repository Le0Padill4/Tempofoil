# Actualizar sin perder el progreso

## iPhone

Abre el icono de Tempofoil que ya utilizas y conéctate a internet. Termina de guardar la actividad actual. En **Ajustes** pulsa **Actualizar a la última versión** y espera a que se recargue. Comprueba que aparece **Tempofoil 2.1.0**. También puedes [abrir los ajustes del sitio](https://tempofoil.vercel.app/#settings) si usas la aplicación en Safari.

Si se interrumpe la descarga, abre de nuevo el mismo icono con conexión y vuelve a intentarlo. Conserva la instalación y los datos de navegación. La aplicación web instalada, una pestaña privada y un enlace de vista previa pueden usar almacenes separados. Exporta tu perfil desde Ajustes antes de cambiar de dispositivo o borrar el almacenamiento.

## Compatibilidad

Se mantiene la base IndexedDB `tempofoil` v1 y el formato de perfil v2. La versión del producto es independiente de ambos números. El lector sigue admitiendo perfiles v1. Los campos adicionales son opcionales. No hay una tarea de conversión destructiva ni cambios en el esquema del servidor opcional.

- Los identificadores históricos de partidas y tarjetas permanecen estables. Si dos PGN traen enlaces públicos diferentes que chocan con una misma clave heredada, se conserva la clave existente y se diferencia la segunda con su identificador canónico.
- Se conserva la elección de bando, el PGN anotado y las perspectivas de cada fuente. La actualización de un archivo público no sustituye las notas personales.
- Se aceptan informes del clasificador anterior. La mejora de una posición se guarda con su evidencia compatible. [Recuperación de análisis](analysis-engine.md).
- Las nuevas marcas de ayuda y de posición de revisión se añaden cuando se usan. Los intentos anteriores conservan su fecha y sus puntos. Los paquetes de aperturas se identifican igual que antes.

## Ensayo de actualización

La prueba [pwa-update](../../e2e/pwa-update.spec.ts) admite dos compilaciones en el mismo origen temporal. La compilación de partida se obtuvo con el código de `4592f1a`. Se usó un perfil sintético con partida finalizada, análisis, marcador, repertorio, Elo, puntos y una lección de Londres pausada en el segundo paso con pista. Se pulsó el botón de actualización, se modificó el Elo sin red y se verificó el perfil completo tras recargar, incluida la pista. El ensayo de [publicación tardía](../../e2e/provider-lifecycle.spec.ts) comprueba las notas y la identidad de la partida.

```sh
PWA_PREVIOUS_DIST=/ruta/a/la/compilacion/anterior npx playwright test e2e/pwa-update.spec.ts
```

Sin esa variable, el servidor de pruebas reproduce dos versiones de la caché a partir de una misma compilación. Esta prueba de transferencia se complementa con la comprobación del dominio publicado. No se abre el perfil personal del propietario.

## Recuperación

La compatibilidad verificada va de la edición anterior a la nueva. Un cliente 1.8 puede rechazar un informe del clasificador de quinta versión o una cola ampliada. Para recuperar una instalación, conserva la copia anterior a la actualización y la exportación más reciente por separado. Corrige primero el cliente y valida la lectura en un perfil aislado. Volver a publicar un binario antiguo no convierte las escrituras de la versión nueva.
