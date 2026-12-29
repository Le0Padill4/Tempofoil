# Fuentes para importar partidas y competir con privacidad

Complemento de la [comparativa de producto](V18-COMPETITIVE-RESEARCH.md). Los registros locales de `output/v18/research/` muestran el tutorial de Chessbook y la práctica de Chessreps. El navegador recibió un 403 al abrir problemas de Chess.com. Para las funciones sociales y de acceso se consultó documentación pública. No se crearon cuentas externas ni se contactó con jugadores.

## Datos de Chess.com

La [API de partidas](https://www.chess.com/news/view/published-data-api) separa los archivos mensuales de partidas terminadas de las partidas activas. En [el importador](../src/infrastructure/providers.ts) conviene mantener solicitudes en serie, recorrer los meses desde el último, ordenar por fecha de finalización, validar, deduplicar y solo entonces aplicar el límite de 100. Con HTTP 429, respetar la espera y permitir reanudar. Mostrar la muestra realmente disponible.

La [guía de PubAPI](https://support.chess.com/en/articles/9650547-what-is-the-pubapi-and-how-do-i-use-it) describe un servicio público de lectura y remite a un formulario para la autenticación. Importar con un nombre público no acredita identidad. Mantener el acceso de Tempofoil separado, sin pedir contraseñas del proveedor. Para ofrecer OAuth faltan acceso aprobado y configuración verificable.

La guía distingue las aplicaciones independientes de las extensiones, permite ciertos usos comerciales de la API y pide aclarar la independencia del producto. El [acuerdo de usuario, apartado 4.D](https://www.chess.com/legal/user-agreement) también restringe determinados usos automatizados, educativos y competitivos. Antes de distribuir una integración pública, aclarar con el proveedor el alcance autorizado. Mantener identidad y materiales propios. Evitar redistribuir historiales o usarlos para entrenar modelos.

## Amistades y competiciones

| Evidencia | Criterio para Tempofoil |
| --- | --- |
| Chess.com separa [privacidad](https://support.chess.com/en/articles/8614157-how-do-i-manage-my-privacy-settings), [solicitudes](https://support.chess.com/en/articles/8712561-how-do-i-accept-or-decline-a-friend-request), [bloqueos](https://support.chess.com/en/articles/8609264-how-can-i-block-another-user) y [denuncias](https://support.chess.com/en/articles/8562517-how-do-i-report-someone). | Hacer opcionales la búsqueda de perfil y la publicación de progreso. Validar la relación en el servidor antes de permitir un reto. Un bloqueo debe impedir nuevos contactos en ambas direcciones. |
| Chess.com ofrece [clasificaciones por modalidad y grupo](https://support.chess.com/en/articles/8705280-what-are-leaderboards). Duolingo documenta [retos que se pueden desactivar](https://blog.duolingo.com/friends-quests/) y [ligas semanales](https://blog.duolingo.com/duolingo-leagues-leaderboards/). | Indicar grupo, período y vencimiento. Comparar resultados verificados bajo las mismas condiciones. Mantener el estudio privado disponible al salir de un concurso. |

## Comprobaciones para Node y SQLite

- [Autorización por solicitud](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html). Resolver la identidad desde la sesión. Exigir permisos sobre cada recurso y comprobar que una tercera cuenta no pueda leer, contestar ni modificar objetos privados, incluso tras revocar un enlace.
- [Sesiones](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html) y [protección CSRF](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html). Conservar los controles de origen de [index.mjs](../server/index.mjs), la cabecera de aplicación y la cookie de sesión de [account.mjs](../server/account.mjs) con HttpOnly, SameSite estricto y Secure en HTTPS. Probar caducidad y cierre de sesión.
- [Integridad del flujo](https://cheatsheetseries.owasp.org/cheatsheets/Business_Logic_Security_Cheat_Sheet.html). Comprobar inscripción, versión y plazo con el reloj del servidor. Aplicar la política verificada de Soaks. Guardar cada resultado una sola vez mediante transacción y restricción única por participante y asignación. Probar envíos simultáneos y repetidos. Mantener el ranking desactivado sin verificador fiable.

Estas fuentes sustentan los criterios de revisión. La evidencia de ejecución se registra por separado.
