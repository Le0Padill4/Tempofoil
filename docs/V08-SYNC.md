# V0.8 · Cuenta opcional y recuperación

La cuenta de Tempofoil funciona en el servidor Node con SQLite persistente. El invitado guarda su estudio en IndexedDB, incluso sin conexión. La compilación estática de Vercel usa `VITE_DEVICE_DEMO=1` y oculta las cuentas de Tempofoil. Importar un usuario público de ajedrez sigue siendo una operación independiente.

## Combinar dos dispositivos

1. En el primer equipo, abre **Ajustes → Sincronización opcional**, crea una cuenta y usa **Subir**. Para conservar un respaldo privado, usa **Exportar datos** antes de sustituir una copia.
2. En otro navegador que apunte al mismo servidor, inicia sesión. **Descargar** reemplaza el estudio local tras confirmación. Si ya has practicado en ambos, elige **Combinar dispositivo y servidor**.
3. Escoge de dónde tomar ajustes, conexiones y sesiones en curso. Comprueba la revisión y las cantidades mostradas. Al confirmar se actualizan el servidor y, a continuación, el dispositivo. El equipo inicial puede recuperar la nueva copia al conectarse.
4. Si hubo una edición incompatible, conserva **Exportar datos** y **Exportar copia del servidor** por separado. Compara las líneas, notas o partidas. Alinea los cambios incompatibles antes de volver a intentar la combinación. Si optas por una sola copia, **Subir** y **Descargar** siguen disponibles con confirmación. Una revisión caducada no autoriza la escritura.
5. **Cerrar otras sesiones** revoca las demás sesiones de la cuenta, sin borrar los estudios locales. Eliminar la cuenta requiere contraseña y elimina sus sesiones y su copia remota. Borrar el estudio local es una acción aparte.

No se envían cambios en segundo plano. El servidor guarda el estudio completo, incluidos partidas y comentarios, sin cifrado de extremo a extremo. Mantén el archivo SQLite y las copias exportadas en ubicaciones privadas. No existe recuperación de contraseña por correo en este servidor.

## Garantías y límites

- El proceso de combinación se ejecuta en un worker. Valida las dos copias y el resultado con el migrador del perfil. Si la copia remota incluye campos desconocidos o una versión incompatible, se detiene. Conserva el identificador de partida, la fecha de finalización cuando se conoce y los datos de las decisiones de aprendizaje.
- Para cada clave de decisión se admite la misma secuencia de intentos o una que extienda la anterior. Se conserva la tarjeta FSRS correspondiente a la secuencia larga. Esto evita volver a sumar XP o recalcular intervalos ya ganados. Dos historiales divergentes de la misma decisión requieren intervención.
- Se combinan favoritos, marcadores, posiciones guardadas y anotaciones en distintos turnos de la misma línea. Dos versiones incompatibles de una nota, partida o análisis interrumpen la operación antes de escribir. La operación es aditiva. Pueden reaparecer elementos borrados en un solo equipo. La lista de recientes conserva hasta 100 entradas.
- La lectura inicial obtiene la copia completa. La escritura incremental usa `PATCH /api/account`. Envía campos modificados, diferencias de mapas de análisis, marcadores y tarjetas, y solo intentos nuevos si el historial anterior es un prefijo. Si se intercalaron intentos envía el historial combinado completo. Las listas de partidas o repertorios que hayan cambiado viajan como listas completas. El servidor comprueba el límite de 8 MiB tanto en la solicitud como en la copia resultante.
- La escritura [condicional de SQLite](https://www.sqlite.org/lang_update.html) exige coincidencia de cuenta y revisión. Si otro cliente guardó primero, se rechaza el cambio. El cliente también invalida el cálculo si cambia el perfil local. Los dos almacenes no comparten una transacción. Si falla la escritura local tras guardar en el servidor, conserva una exportación del dispositivo y repite la combinación.
- No cambian el esquema SQLite v1 ni IndexedDB v1. La copia sigue siendo un perfil v2. Para retirar la sincronización incremental, restaura cliente y servidor previos juntos conservando una exportación del perfil actual. Un cliente antiguo puede ignorar campos incorporados después de su publicación.

## Comprobaciones

El servicio mantiene cookies locales HttpOnly y SameSite estricto, rotación al autenticar y vencimiento a siete días. En el servidor HTTPS se debe configurar `PUBLIC_ORIGIN` para exigir el origen y emitir la cookie Secure con prefijo `__Host-`. Véanse las guías de OWASP sobre [sesiones](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html) y [almacenamiento de contraseñas](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html). El servicio emplea scrypt con N de 32768, r de 8 y p de 3. Estos controles requieren además proteger el servidor y terminar TLS correctamente.

```sh
npx vitest run test/sync.test.ts test/account.test.mjs
npm run build
npm run e2e -- e2e/v08-sync.spec.ts e2e/learning.spec.ts --grep 'account snapshot|merge an offline'
```

Se verificaron dos contextos aislados de Chromium contra SQLite en memoria, incluida una preferencia editada sin conexión, la repetición de la combinación, la transferencia de una tarjeta y la revocación de sesiones. También se comprobó el flujo en WebKit a 390 × 844 con una cuenta de prueba y datos sintéticos. Las pruebas locales no acreditan disponibilidad de cuentas en la web pública ni comportamiento en un iPhone físico.
