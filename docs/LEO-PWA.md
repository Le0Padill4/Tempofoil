# PWA, recuperación y consumo de recursos

En iPhone, abrir en Safari un origen HTTPS autorizado, pulsar Compartir y elegir Agregar a inicio. Abrir el icono con red. En Android, usar Instalar desde el menú de Chrome. El almacenamiento pertenece al origen y al contexto de navegación. Antes de pasar de un navegador a otro, exportar una copia desde Ajustes.

En **Ajustes → Instalar y practicar sin conexión**, comprobar por separado el catálogo y Stockfish. El motor es opcional. Las lecciones no requieren descargarlo. Una instalación interrumpida conserva la versión en uso. Si faltan archivos del catálogo, volver a conectarse y pulsar **Restaurar lecciones sin conexión**. Se solicitan solo los archivos ausentes y el documento de control. El instalador comprueba la versión del documento y solicita verificación de integridad para los demás recursos. Si el sitio ya publica otra versión, ir a **Ajustes → Actualizar a la última versión**. Esperar a que termine el guardado. Si se queda sin espacio, exportar el perfil antes de liberar espacio y reintentar. Reparar recursos no recupera un perfil eliminado por el navegador.

## Ejecución

Un trabajador ejecuta Stockfish fuera de la interfaz. Todas las instancias de la pestaña comparten una cola por búsqueda. Con hasta cuatro procesadores lógicos, hasta 4 GiB declarados, ahorro de datos o sin dato de procesador se autoriza una búsqueda simultánea. En el resto se permiten dos. Una partida en lote libera turno entre posiciones. Cancelar antes de adquirir turno evita iniciar el trabajador. El límite se aplica al cálculo y no al número de trabajadores inactivos o pestañas. La clave de caché incluye versión, posición e historia reversible, profundidad, cantidad de variantes, tiempo y restricción de jugada. El lote existente se suspende al ocultar la pestaña.

## Evidencia intermedia

Compilación local aislada de `d816828` con la reparación y la cola, versión `tempofoil-be35823cf2574f`, 192 recursos. Datos sintéticos. El instalador y las cachés son reales.

- 14 pruebas de motor aprobadas, incluidas cinco de concurrencia con señales de dispositivo y trabajadores controlados. Las pruebas de cálculo usan el WASM real.
- 7 recorridos de Chromium aprobados, entre ellos descarga incompleta, reintento, restauración sin perder el perfil y arranque sin red con Stockfish. Al repetir la migración con una compilación real 1.3 pasaron la conservación del perfil poblado y la escritura posterior sin conexión. Se corrigió una carrera del guion de actualización esperando a que se montara la notación antes de abrirla.
- En Chromium, WebKit y Firefox pasaron la eliminación controlada de tres archivos locales, el giro de pantalla, la desconexión, la reconexión, la reparación y el arranque sin red a 390 × 844 y 844 × 390.
- Laboratorio en localhost con trabajador de servicio desactivado para medir la navegación fría. A 390 y 1440 px, LCP de 388 y 396 ms en Chromium, 434 y 412 ms en WebKit y 474 y 423 ms en Firefox. CLS de Chromium de 0,00031 y 0,00009. Eventos máximos observados de 24 a 32 ms. No se midió INP de campo, teclado físico o virtual de iOS, consumo de batería en hardware ni instalación nativa.

Registros locales en `output/leo/pwa/`. Repetición tras compilar:

```sh
npx vitest run test/engine.test.ts test/engine-limit.test.ts
npx playwright test e2e/pwa-update.spec.ts e2e/v08-offline.spec.ts e2e/pwa-repair.spec.ts
npx playwright test e2e/pwa-repair.spec.ts --browser=all
node scripts/v13-lab.mjs
```

## Verificación de 1.8

El documento y el trabajador de servicio de la compilación local comparten el identificador `tempofoil-1b23bc3b135e9b` y 224 recursos de la aplicación. El modo de demostración estática, compilado por separado con `VITE_DEVICE_DEMO=1 VITE_DIRECT_IMPORT=0`, obtuvo `tempofoil-c9d4d65985a339` y 223 recursos. En Chromium y WebKit del segundo modo se verificaron acceso de invitado, ajustes sin credenciales, aviso de servicio social no disponible y vuelta a un tablero de 64 casillas sin red. Ninguna de esas acciones llamó a la API. La actualización desde 1.3 y 1.4 se comprobó con datos en el mismo origen en Chromium. Ver [migración y retorno](V18-MIGRATION.md).
