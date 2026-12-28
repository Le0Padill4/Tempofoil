# Compartir repertorios · 1.3

## Uso

1. Guarda al menos una línea. En **Repertorio** abre **Compartir una copia**.
2. Elige las líneas. Ninguna se incluye de antemano. Escribe un título público. Para añadir anotaciones, elige una jugada y escribe un comentario o dibuja una flecha tocando dos casillas.
3. Abre **Vista previa**. Puedes recorrer el tablero, revisar el PGN completo y volver a editar. Los títulos privados, las notas guardadas y las flechas del repertorio original se excluyen. Cualquier texto que escribas en la copia será visible para quien tenga el enlace.
4. **Exportar PGN** descarga la selección incluso sin conexión. Para crear un enlace usa la cuenta de Tempofoil en el servidor Node y pulsa **Crear enlace no listado**. Copia la URL en ese momento.
5. El lector puede ver la posición, recorrer las variantes, descargar el PGN o importar una copia independiente. No necesita una cuenta. Importar de nuevo el mismo contenido conserva una sola copia. Si ya existía una línea con las mismas jugadas y anotaciones se conserva su nombre.
6. En **Mis enlaces**, **Actualizar contenido** permite sustituir la selección tras otra vista previa, conservando la URL. **Sustituir enlace** invalida la URL anterior y crea otra. **Revocar** corta los accesos posteriores. Las versiones ya vistas, copiadas o descargadas quedan en los dispositivos de los lectores.

Los enlaces son accesibles a cualquiera que conozca la URL. Se desaconseja incluir información personal en títulos o comentarios. La versión de solo dispositivo y las instalaciones sin servidor de cuentas ofrecen exportación local. Una URL de 127.0.0.1 solo funciona en el ordenador que ejecuta ese servidor.

## Datos y control de acceso

La aplicación envía únicamente el título público, la versión del formato, el color, las jugadas SAN y las anotaciones públicas por posición. El contrato estricto compartido por navegador y servidor está en `src/domain/share.ts`. Cada publicación acepta hasta 64 líneas, 160 medias jugadas por línea, 1.024 en total, ocho flechas por posición y un cuerpo JSON de hasta 96 KiB. Se comprueba la legalidad de cada secuencia desde la posición inicial, incluida la exclusión de movimientos nulos. Las anotaciones son texto plano.

El servidor Node de Tempofoil exige el origen de la aplicación y la cabecera de cliente. Las modificaciones exigen sesión válida, propietario y versión concordante. Dos escrituras simultáneas sobre la misma versión solo pueden producir una actualización. El lector no obtiene el identificador de la cuenta ni la clave interna del estudio.

| Método y ruta | Función |
| --- | --- |
| GET /api/shares | Metadatos de los enlaces propios, sin las claves de acceso. |
| POST /api/shares | Publica una selección nueva tras confirmación explícita en la interfaz. |
| POST /api/shares/read | Lectura mediante clave en el cuerpo. El navegador omite las cookies de cuenta. |
| PUT /api/shares | Sustituye los datos, conserva el enlace y aumenta la versión. |
| POST /api/shares/rotate | Invalida la clave antigua, crea otra e incrementa la versión. |
| DELETE /api/shares | Elimina la publicación de la versión seleccionada. |
| GET /api/account/revision | Para la sincronización, devuelve solo usuario y revisión de la cuenta autenticada. |

El enlace contiene una clave aleatoria de 32 bytes en el fragmento. La interfaz retira ese fragmento del historial de la pestaña al abrirlo. Las operaciones de lectura y rotación omiten la clave en rutas y parámetros de consulta. El servidor conserva el resumen SHA-256 y el contenido de la copia. La clave no se guarda en el perfil, la sincronización ni la caché de la PWA. Las respuestas de la API llevan `Cache-Control: no-store`. No registrar cuerpos de solicitud o de respuesta. Esto no ofrece cifrado de extremo a extremo.

## Migración y recuperación

Con Node 24, `npm run migrate` o el arranque aplican la extensión idempotente `server/share-schema.sql` sobre el esquema de cuentas v1. Se conservan los usuarios y las instantáneas. La clave foránea elimina las publicaciones al borrar la cuenta. Para volver a una versión anterior, detener el servidor, conservar una copia privada de SQLite y restaurar el código anterior. La tabla adicional puede permanecer, aunque la versión anterior no ofrece gestión ni lectura de esos enlaces. Si se reactiva la versión nueva, las publicaciones conservadas volverán a estar disponibles. Una restauración de una copia antigua puede recuperar publicaciones revocadas. Revisar y retirar las que corresponda antes de volver a dar acceso al servidor.

## Verificación

Ejecutar `npx vitest run test/shares.test.mjs test/account.test.mjs`, `npm run build` y `npx playwright test e2e/share.spec.ts`. Se emplean perfiles sintéticos, dos contextos de navegador y directorios temporales. Las pruebas incluyen dos actualizaciones concurrentes, acceso de un segundo propietario, lectura tras invalidación, reinicio del proceso, borrado de cuenta, anotaciones, movimiento nulo, PGN sin conexión e importación repetida a 390 px.
