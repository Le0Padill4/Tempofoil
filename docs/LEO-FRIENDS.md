# Amigos y perfil en Tempofoil 1.8

En Comunidad, abre Amigos y elige Editar perfil y privacidad. El perfil comienza oculto. Quien decide aparecer en búsquedas puede recibir solicitudes por las primeras tres letras o más de su usuario de Tempofoil. Los resultados se limitan a 20 coincidencias. Al enviar una invitación se comparte el alias, la pieza elegida y el usuario de Tempofoil con el destinatario. Una importación pública externa jamás cambia ese usuario.

Solo el destinatario puede aceptar o rechazar. Quien envía puede retirar la solicitud pendiente. Si las dos personas se invitan, la segunda debe aceptar explícitamente. Desactivar la búsqueda descarta las solicitudes recibidas aún pendientes y conserva las amistades confirmadas. El control Actualizar trae el estado del servidor. No hay mensajes externos ni sondeo periódico.

Un bloqueo elimina las solicitudes y la relación en ambos sentidos. Impide búsquedas mutuas y nuevas solicitudes. Desbloquear no restaura la amistad. Gestionar permite reportar abuso, suplantación o spam. El operador con acceso autorizado a la base local revisa los reportes de cuentas. No hay suspensiones automáticas ni confirmación de intervención humana. Puede priorizar sin exponer a quienes reportaron con la siguiente consulta.

```sql
SELECT target, reason, COUNT(*) AS total, MIN(created_at) AS oldest
FROM social_reports GROUP BY target, reason ORDER BY oldest;
```

## Integración

- `POST /api/social/friends/{operación}` necesita sesión vigente, origen coincidente, `X-Tempofoil: 1` y `X-Tempofoil-Account` que coincida con el usuario actual. Cada operación se valida en una transacción de SQLite. La identidad nunca se toma de los datos editables.
- `list` devuelve perfil, solicitudes, amigos y bloqueos propios. `profile` acepta alias, una de cuatro piezas, descubrimiento y progreso como preferencias independientes y la revisión guardada. Ante un conflicto se carga el último estado con Actualizar y se vuelven a aplicar los cambios deseados.
- `search` recibe `query`. `request`, `accept`, `reject`, `cancel`, `remove`, `block` y `unblock` reciben `id` del otro jugador. `report` requiere también `reason`. Se admite un reporte por par dirigido y hasta 40 solicitudes enviadas pendientes. Las claves únicas evitan duplicar amistades.
- El progreso opcional de amistad muestra únicamente el tamaño de la lista de intentos sincronizada, declarado por el dispositivo y sin valor competitivo. Puede cambiar al restaurar o recortar el historial. No se publican partidas, decisiones, aciertos, puntos ni errores. Sin copia sincronizada se omite el dato.
- El archivo de contactos es una instantánea de lo que ya ve el usuario. La exportación de cuenta y la copia del entrenamiento son independientes. La eliminación de la cuenta limpia el perfil social, las relaciones, los reportes y los bloqueos asociados mediante claves foráneas. No borra copias que otra persona ya descargó.

## Repetición local

```sh
npx vitest run test/relations.test.mjs
npm run build
node test/relations.browser.mjs
```

Las cuatro pruebas de SQLite y HTTP verificaron tres cuentas sintéticas, conflictos, permisos, datos privados y borrado. El guion de navegador usa dos cuentas sintéticas por navegador en una base efímera. Verificó el perfil en inglés claro y los contactos en español oscuro a diez tamaños en Chromium y WebKit, 40 estados en total. Los dos controles de axe sobre la sección social en Chromium no encontraron infracciones en las reglas de nivel A y AA de WCAG 2.0 y 2.1 ejecutadas. Las capturas quedan en `output/leo/relations/`. La revisión detectó que la navegación inferior tapaba el botón de guardado antes de desplazarse. Se acortó la explicación y se verificó que la acción principal del perfil aparece en la primera vista a 390 × 844 con el perfil sintético. Las pantallas más pequeñas permiten desplazamiento. No se usó un teléfono físico.
