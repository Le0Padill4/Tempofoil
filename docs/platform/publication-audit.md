# Revisión de la publicación del código

27 de diciembre de 2026 · Revisión independiente del árbol de trabajo durante la integración.

## Archivos y datos

Se examinó el inventario de `git ls-files -co --exclude-standard` y se separaron los archivos de aplicación, pruebas, catálogo y documentación. No se detectaron bases de datos, partidas privadas, credenciales de proveedores, copias de perfil, archivos de entorno locales ni enlaces simbólicos entre los archivos candidatos. La plantilla [.env.example](../../.env.example) contiene opciones locales. Las URL de descarga del archivo de bloqueo apuntan al registro público de npm y carecen de credenciales.

Gitleaks 8.30.1 examinó el texto de los candidatos y las fuentes del motor descomprimidas en memoria, con salida censurada. La única coincidencia inicial fue el identificador público de la revisión de Lichess en la lista de trabajo. Se inspeccionaron los metadatos de 67 PNG. Dos capturas WebKit tenían datos EXIF sin campos de ubicación ni cadenas personales. Se deben conservar únicamente capturas de perfiles ficticios. Las comprobaciones con proveedores públicos son opcionales y sus registros quedan fuera del repositorio.

Para publicar, exportar el commit revisado a un árbol limpio, auditar también su contenido y su historial de salida, y mantener separado el historial de trabajo. Ejecutar en el directorio preparado para publicación.

```sh
git ls-files
gitleaks dir --redact --max-archive-depth 2 .
gitleaks git --redact .
npm audit --audit-level=high
node scripts/verify-release.mjs
```

Ejecutar los dos primeros escaneos antes de instalar dependencias. El último comando requiere una compilación. La revisión independiente cubre una versión intermedia. La validación del commit publicado y de GitHub Actions se informa por separado.

## Componentes y compilación

- El [catálogo](../eco.md) conserva el texto CC0 de las cinco tablas de Lichess. La aplicación incluye dibujos SVG propios y fuentes locales. La compilación revisada incluyó literalmente los avisos de las nueve dependencias de ejecución y dos paquetes transitivos. Véase el [inventario](../licenses.md).
- La copia de Stockfish Lite 19.0.2 contiene la licencia GPLv3 y el [archivo de fuentes](../../scripts/engine-source.tar.gz) con créditos, instrucciones de compilación y la red NNUE cuyo SHA-256 empieza por `61e7af4bb97d`. El archivo de fuentes coincidió byte a byte por SHA-256 en origen, recursos estáticos y compilación. Pasaron las comprobaciones de integridad del motor, inventario de caché y separación de capas. Esta comprobación no reconstruye el binario.
- `npm audit` registró cero vulnerabilidades conocidas en esta revisión. El [flujo de CI](../../.github/workflows/verify.yml) usa permisos de lectura, no conserva credenciales y ejecuta instalación, controles estáticos, pruebas, validación del catálogo y compilación sin claves privadas.

## Límites de almacenamiento

El perfil local de IndexedDB se guarda completo con control de revisión. El coste de copiarlo crece con el historial. La copia opcional en SQLite admite hasta 8 MiB por solicitud de perfil. Para historiales mayores, conservar el original y verificar la exportación local antes de cambiar de dispositivo. La caché de la aplicación omite las rutas de API y conserva el motor después de descargarlo. Una actualización o la eliminación de datos del navegador puede exigir volver a conectarse.
