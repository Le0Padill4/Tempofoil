# Revisión independiente de la integración

La prueba inicial usó la compilación de producción local `f507ac8e5efc2c` y el servidor Node con SQLite en memoria. Para repetirla tras las correcciones compilé la interfaz de trabajo en un directorio separado. Usé Chromium y WebKit con entrada táctil, pantalla emulada de 390 × 844 y español de Ecuador. Las cuentas eran sintéticas. No hubo contacto con jugadores externos.

## Problemas reproducidos y correcciones comprobadas

| Caso | Antes | Repetición |
| --- | --- | --- |
| Volver a la Academia | Tras guardar una pista de «Anticipar la amenaza» y cerrar la pestaña, la raíz recomendaba empezar la Italiana. La actividad real aparecía como enlace secundario a 605 px de la parte superior. | En ambos navegadores, el tablero muestra la posición pendiente, con el nombre de la lección, el número de ejercicio y una pista. «Continuar lección» es la acción principal a 495 px de la parte superior. |
| Dos cuentas en pestañas del mismo navegador | Al salir en una pestaña y registrar otra cuenta, la primera conservaba la identidad anterior. Pulsar Salir allí cerraba la nueva sesión. La consulta de la cuenta pasó de HTTP 200 a 401. | El servidor comprueba el usuario esperado antes de cerrar la sesión. En ambas pruebas el intento desactualizado dejó intacta la sesión nueva. La consulta siguió dando 200 y la segunda pestaña pudo recargarse con la cuenta correcta. |
| Jugada nula en contratos educativos | El analizador aceptaba el pase de turno `--` y emitía `a8a8`. También se aceptaba en las jugadas de una explicación y en la demostración de un ejercicio. | Tras aplicar una comprobación de legalidad adicional, se rechazaron los tres casos en pruebas directas del adaptador. |

Para repetir la comprobación de la Academia, completar el alta de invitado con 1200, ir a Aprender, abrir Academia y tocar la primera pista en «Anticipar la amenaza». Cerrar después de guardar y abrir la raíz con el mismo perfil. Para comprobar las cuentas, usar dos pestañas de un mismo contexto de prueba y dos identidades desechables. Al cambiar de usuario, comprobar que cualquier solicitud anterior de salida por cuenta se rechaza sin borrar la sesión nueva. La observación inicial de dos pestañas visibles en modo sin interfaz gráfica mostró que la etiqueta podía tardar en reflejar el cambio mientras el navegador no notificaba un cambio de foco. Esta prueba distingue la etiqueta de la autorización efectiva.

## Revisión visual y límites

Inspeccioné las capturas de selección de Elo, respuesta correcta en la Italiana, revisión de la omisión de mate, consulta al entrenador, comparativa semanal, simulación, Academia, perfil social, amistades, publicación, retos y clasificación. En revisión móvil caben el tablero, la explicación principal, el reintento y la acción para ver la mejor jugada. El selector secundario de color requiere desplazamiento. En la publicación móvil se revisa el tablero antes de llegar al consentimiento. En retos, la captura de ejercicio deja visibles el temporizador, las 64 casillas y el botón de envío.

Los registros y capturas propios quedan en `output/leo/independent18/` en el equipo de prueba. Los retos y la clasificación usan definiciones sintéticas aisladas. Esta revisión comprueba la interfaz y el manejo de las respuestas. La calidad pedagógica y la puntuación del motor de Soaks requieren sus exportaciones reales. La prueba de reapertura de esta revisión usó una conexión local activa. Para la comprobación sin red, véanse [los recorridos de PWA](LEO-PWA.md). No se certifican dispositivos físicos ni producción.

### Seguimiento de la etiqueta

Se añadió una señal de recarga entre pestañas del mismo origen. No contiene nombre, contraseña ni estado de partidas. En la compilación `1b23bc3b135e9b`, la prueba `e2e/session-change.spec.ts` confirmó la retirada de la identidad anterior en Ajustes y Comunidad y la aparición de la nueva. La comprobación de foco y la autorización del servidor siguen activas.
