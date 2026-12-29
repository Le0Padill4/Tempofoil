# Retos y competiciones · V1.8

## Estado

En Progreso → Comunidad → Retos, el servidor normal explica que falta el proveedor verificado y da acceso a la práctica local. La aplicación puede instalar una integración revisada mediante `createApp({competitionPolicy})`. No existe modo de activarla desde el cliente, una consulta o una variable de entorno. El calendario, las soluciones, la validación y las políticas educativas pertenecen a Soaks. La prueba usa respuestas fijas en un servidor efímero y cuentas sintéticas.

## Puerto local de servidor

La app espera un objeto de confianza con `version: 1` y un identificador de política estable. Los métodos se ejecutan de forma síncrona dentro de la transacción. Deben ser locales, rápidos, deterministas y sin efectos externos. Antes de activar el servicio se debe acordar la correspondencia con las exportaciones públicas de Soaks. La forma exacta de entrada y los límites están en [el adaptador](../server/contests-contract.mjs). La definición, la validación y el resultado reutilizan los [esquemas del contrato](../src/application/integrations/learning-engine/validation.ts).

| Operación | Responsabilidad del proveedor |
|---|---|
| listChallenges | Ofertas activas y futuras con id único por convocatoria, versión, grupo diario, torneo, ejercicio o amistad, categoría, título ES/EN, dificultad, apertura y cierre en milisegundos UTC, reloj opcional en segundos. Distinguir temporadas y días en los identificadores. |
| generateChallenge | Una definición pública segura por evento. Identificador de ejercicio, posición FEN válida, color opcional y objetivo. Admite decisión, secuencia, recuerdo, selección, identificación, candidatura o cálculo. Mantener claves y explicaciones privadas fuera de la definición. |
| validateChallengeAnswer | Recibir definición y opción o lista SAN canónica legal. Confirmar identificador, versión y veredicto. |
| calculateChallengeScore | Consumir definición, respuesta, validación y tiempo del servidor. Devolver puntuación finita con la misma versión y política. |
| rankChallenges | Opcional. Recibir resultados verificados del grupo permitido sin nombres. Emitir rango y puntuación por participante. Sin este método se oculta la tabla. |
| reviewChallenge | Opcional. Tras el cierre, devolver al propio participante el resumen pedagógico localizado de su respuesta. |

Las convocatorias de apertura, incluidas Italiana, Siciliana y Caro-Kann, las define el proveedor. La app admite reconocimiento, mejor continuación, recuerdo con reloj, tácticas y cálculo. Para una secuencia se juega la línea completa en el tablero antes de enviar.

## Garantías y límites

- El servidor exige sesión y origen válidos. Las operaciones usan solicitudes POST con JSON estricto. Los envíos aceptan exclusivamente el identificador del evento y la respuesta. La autorización de cada duelo se revisa al consultar, iniciar, comparar, enviar y pedir revancha.
- Una única definición queda fijada en SQLite por convocatoria y versión de política. La misma pareja obtiene un único duelo por ronda. La inscripción es idempotente y ninguna reapertura reinicia el reloj. El cierre excluye el instante final. La clave compuesta de evento y cuenta admite un solo envío.
- Resultados privados por defecto. En un duelo ambas partes conocen la comparación tras responder. En los demás eventos cada participante elige compartir con amistades o con todas las cuentas. La preferencia alcanza también resultados previos. La revocación y los bloqueos se aplican a las siguientes consultas.
- Las tablas semanales abarcan desde el lunes 00:00 UTC hasta el siguiente lunes excluido. Las fechas de pantalla se muestran en hora local. Los torneos tienen su intervalo propio. Se distinguen entrenamiento semanal, retos diarios, ejercicios independientes, torneos y grupos de amigos. Los duelos son privados. Se muestran como máximo cien puestos y cien eventos recientes. Los puntos locales y los perfiles sincronizados nunca alimentan la competición.
- El reloj de pantalla es orientativo. El servidor controla inicio, tiempo transcurrido y cierre. Al salir se pierde el borrador de la respuesta y se conserva el instante inicial. La política y las posiciones públicas deben revisarse antes de habilitar el servicio. No se certifica resistencia a asistencia externa, calidad pedagógica ni capacidad bajo carga de producción.

## Reproducción

Ejecutar `npx vitest run test/contests.test.mjs` para los cuatro escenarios HTTP, incluidos tres usuarios, reinicio en disco, temporización, calendario, versiones, duplicados, bloqueo, privacidad y revisión tras cierre. Con la aplicación compilada, `node test/contests-ui.mjs` prueba en Chromium y WebKit la inscripción, el tablero, el envío verificado por el proveedor de pruebas y la tabla. Captura menú, tablero, resultado y clasificación en español oscuro a 390 × 844 e inglés claro a 320 × 568 en `output/leo/contests/`. Los navegadores usaron emulación táctil.
