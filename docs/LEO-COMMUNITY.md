# Biblioteca pública de repertorios

El editor guarda las líneas en el perfil privado. La ruta `#share` sigue creando enlaces no listados por separado. En `#social/community`, «Nuevo estudio» exige elegir líneas, escribir un título público, revisar la copia y confirmar que se publicarán el usuario de Tempofoil, el título y las jugadas. Se puede cancelar antes de publicar.

La copia es independiente. Las ediciones privadas y los enlaces no listados no la alteran. El autor se obtiene de la sesión, sin usar identificadores de Chess.com. El servidor admite solamente SAN legal, color y título, con 64 líneas como máximo, 160 medias jugadas por línea y 1.024 en total. Se rechazan notas, valores ocultos, partidas adjuntas, datos del perfil y metadatos adicionales. Las jugadas seleccionadas y el texto del título quedan a la vista de cualquiera. Conviene revisarlos antes de confirmar.

El enlace público `#social/community/<uuid>` muestra el estudio, su autor y el tablero sin pedir una cuenta. Los lectores pueden recorrer variantes, guardar copias privadas y exportar PGN atribuidos. El buscador reconoce títulos sin distinguir tildes, autor y secuencias SAN. Los favoritos y las denuncias requieren una sesión. El bloqueo excluye del listado y la lectura a las cuentas implicadas mientras están identificadas. Un estudio público también se puede consultar de forma anónima.

«Mis publicaciones» permite abrir y revocar cada estudio, incluso si lo ha ocultado un moderador. Se borran el contenido, índice de búsqueda, favoritos y denuncias del estudio. El identificador de la operación se conserva para impedir la republicación por un reintento atrasado y se elimina junto con la cuenta. La revocación impide lecturas futuras. No puede borrar lo ya descargado, exportado o abierto.

## Operación

La API usa `POST /api/social/community/<operación>`. Las operaciones son `list`, `read`, `publish`, `favorite`, `report` y `revoke`. El servidor valida y limita cada solicitud, comprueba el nombre asociado a la sesión tras la subida y ejecuta los cambios dentro de una transacción. Un identificador de solicitud repetido con distinto contenido produce conflicto. Los favoritos y denuncias son privados y únicos por usuario y publicación.

La moderación es manual y local, reservada a quien administra el archivo de SQLite. No existe una ruta HTTP de administración. Sustituir `ID` por el UUID exacto después de comprobar el contenido y usar el mismo directorio de datos del servidor. El comando `queue` agrupa las denuncias sin nombres de denunciantes. `dismiss` cierra las denuncias del estudio. `hide` además retira el estudio del público. `restore` restablece la publicación si el autor no la revocó. Un estudio oculto sigue visible para el autor.

```sh
export DATA_DIR="$PWD/data/local18"
node scripts/community-moderate.mjs queue
node scripts/community-moderate.mjs view ID
node scripts/community-moderate.mjs dismiss ID
node scripts/community-moderate.mjs hide ID
node scripts/community-moderate.mjs restore ID
```

Antes de abrir un servicio público hace falta asignar responsables y tiempos de respuesta para las denuncias.

## Pruebas reproducibles

```sh
npx vitest run test/community.test.mjs test/shares.test.mjs
npm run build
node scripts/community-check.mjs
npx playwright test e2e/share.spec.ts
```

La prueba de biblioteca utiliza un servidor efímero en la dirección local y cuentas sintéticas. En Chromium a 390 × 844 y WebKit a 320 × 568 se recorrieron búsqueda, favorito, guardado privado, denuncia, recarga, selección, vista previa, confirmación, publicación, acceso de invitado y revocación. Se comprobó también escritorio a 1.440 × 900. En los diez estados medidos no hubo desbordamiento horizontal ni infracciones detectadas por axe en el área de la biblioteca. En las ocho vistas de tablero se verificaron las 64 casillas mediante prueba de intersección con el contenido visible. Las capturas locales están en `output/leo/community/*-viewport.png`. Son navegadores emulados. La comprobación automática no sustituye una auditoría de accesibilidad manual.
