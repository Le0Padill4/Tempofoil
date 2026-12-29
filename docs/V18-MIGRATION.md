# Actualización, copias y recuperación

## Estudio en el dispositivo

1. En Ajustes → Datos locales, descarga la copia restaurable. Guárdala en privado. La exportación de cuenta sirve para consultar tus datos del servidor y tiene otra estructura.
2. Abre el mismo origen y el mismo perfil del navegador. Espera a que se guarde la actividad. Pulsa **Actualizar a la última versión**. Una versión en otro origen, incluido otro puerto de localhost, tiene almacenamiento independiente.
3. Abre Hoy y comprueba una actividad, una posición marcada, el repertorio y la configuración. En Ajustes revisa la disponibilidad del catálogo y de Stockfish. Prueba sin red después de completar la instalación.
4. Ante un problema de espacio conserva los datos originales y exporta los cambios en memoria antes de recargar. Un archivo de rescate sin comprimir que exceda el límite de restauración requiere recuperación manual. La guía de [operación](operations.md) detalla los límites.

La base IndexedDB mantiene `tempofoil/profiles`, versión 1 de la base y versión 2 del documento. Al leer un documento 1 se añaden los valores predeterminados compatibles. En documentos 2, el alta pendiente, los ejercicios aparcados, las colecciones y la Academia son opcionales. Las lecciones se diferencian por ID y versión. La unión conserva los IDs de ejercicios completados y los guardados. Ante dos estados de una misma lección prevalece el cursor más reciente. Los totales concurrentes se consolidan por máximo para no duplicar el progreso. Dos intentos independientes simultáneos podrían quedar infracontados. No se intenta volver a puntuar los registros.

## Servidor privado

El servidor guarda `tempofoil.sqlite` en DATA_DIR, fuera de dist y de Git. Node 24.14.0 es la versión verificada. Antes de intervenir, detén el proceso sobre esa carpeta y conserva la versión anterior de la aplicación. Ejemplo con rutas privadas elegidas por el operador.

```sh
export DATA_DIR="$HOME/.tempofoil/db"
export ARCHIVE="$HOME/.tempofoil/backups/pre-18-$(date +%Y%m%d%H%M%S).sqlite"
node scripts/database-copy.mjs backup "$ARCHIVE"
npm run migrate
```

Omite el paso de copia en una instalación que aún no tiene base de datos. El primer arranque también ejecuta la migración. Desde una base vacía se aplica [schema.sql](../server/schema.sql) y la extensión de [enlaces privados](../server/share-schema.sql). Desde v1 se conservan usuarios, revisiones, sesiones y estudios. Después se crean las tablas de recuperación, [amistades](../server/relations.sql), [comunidad](../server/community.sql) y [retos](../server/contests.sql) dentro de una transacción. La versión 2 se escribe al final. Las versiones desconocidas impiden iniciar el servicio.

Prueba la recuperación en un directorio nuevo. El comando rechaza un destino existente. Comprueba integridad, relaciones, identidad del titular y datos antes de adoptar esa copia.

```sh
export DATA_DIR="$HOME/.tempofoil/restored-$(date +%Y%m%d%H%M%S)"
node scripts/database-copy.mjs restore "$ARCHIVE"
npm run migrate
PORT=5498 npm start
```

La recuperación descarta sesiones y códigos antiguos. Exige volver a iniciar sesión y generar un código nuevo. Las copias pueden incluir estudios retirados después de la fecha del respaldo. Revisa revocaciones, bajas y moderación antes de permitir acceso. El respaldo contiene datos sensibles y no está cifrado por esta herramienta. Limita su acceso y duración. Para volver a la versión previa restaura su respaldo compatible en otro directorio y arranca el código de esa versión sin ejecutar la migración nueva. Conserva el directorio de origen.

## Verificación realizada

- `test/network18.test.mjs` parte de una base v1 poblada, migra, genera una copia, comprueba el rechazo de sobreescritura y verifica recuperación, nueva autenticación y perfil social. Comprueba también las dos solicitudes simultáneas de recuperación y los límites entre tres cuentas.
- `scripts/journey-leo.mjs` verificó perfiles de 1.3 y 1.4 RC1 tras instalar el nuevo trabajador de servicio y recargar sin red. Se conservaron partidas, notas del repertorio, posiciones marcadas, preferencias, progreso y XP. Las instrucciones de repetición están en [los recorridos](LEO-JOURNEY.md).
