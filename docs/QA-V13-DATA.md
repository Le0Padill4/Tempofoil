# Revisión independiente de datos y perfiles de Tempofoil 1.3

Se probó la compilación integrada local `tempofoil-0db27b4dc833b0`, generada en una copia aislada. Chromium ejecutó el cliente de producción y el servidor Node usó una base SQLite efímera. La fuente de partidas fue sintética en todos los casos. No hubo cambios en proveedores, cuentas externas ni datos del usuario.

## Resultados

| Perspectiva | Qué se verificó | Resultado |
| --- | --- | --- |
| Primer acceso en español | Elegir 1200 y continuar hasta la importación pública | Correcto |
| Perfil anterior | Inyectar en IndexedDB un perfil sintético producido con el código RC1 en `1f8d551`, recargar y guardar un cambio de Elo | Se migró la clave del ejercicio. Se conservaron los dos intentos, sus 10 XP totales, la tarjeta FSRS completa, la partida, la línea, el ejercicio guardado y el marcador original. |
| Recorrido de ejemplo | Entrar en `?tour=1` desde el perfil migrado, navegar en Tendencias y salir | El contenido íntegro de la entrada local y su revisión antes y después coincidieron. |
| Tendencias | Contar victorias, tablas y derrotas desde la perspectiva del usuario | En 7 días fueron 2/2/2, en 30 días 2/3/2 y en 90 días 3/3/2. El filtro de negras a 90 días dio 1/1/0 y permitió abrir ambas partidas. En 7 días con ritmo blitz hubo dos tablas. |
| Fechas desconocidas | Recuperar una partida PGN sin hora de finalización | Se mantiene en la biblioteca. Se excluye del período con aviso de fecha incierta. La estadística de entrenamiento se mantiene independiente. |
| Cambio de perfil | Alternar archivos sintéticos de Chess.com y Lichess, recargar, borrar uno y desvincular el otro | La lista refleja el perfil activo, conserva la partida de la otra fuente y evita nuevas consultas al cambiar. |
| Dos dispositivos simulados | Dos contextos de navegador, un servidor local, cambio offline con recarga, cambio independiente en el segundo cliente, reconexión y conflicto | Se combinaron Elo y ritmo sin borrar cambios. Al editar el mismo valor con datos distintos se pausó la tarea y se conservó el valor local. Se verificaron pausa y cierre de sesión. |

El primer ensayo de perfiles reprodujo un fallo. La lista quedaba vacía al regresar de Lichess a Chess.com porque persistía el filtro de origen anterior. Se corrigió el restablecimiento del filtro al cambiar de identidad y se añadió una prueba de regresión. El cambio de perfil, la sincronización y ambos recorridos de preparación y exploración pasaron en la repetición integrada. La revisión de intercambio también detectó una jugada nula `--` que no debía publicarse. El validador ahora la rechaza.

## Repetición

```sh
npm run build
npx playwright test e2e/linked-profiles.spec.ts e2e/auto-sync.spec.ts e2e/observed-openings.spec.ts e2e/demo-and-trends.spec.ts
npx vitest run test/observed-openings.test.ts test/explorer-server.test.mjs test/trends.test.ts test/auto-sync.test.mjs test/shares.test.mjs
```

La comprobación adicional de migración se hizo con un perfil temporal en español de 1200 Elo y apariencia clara. El generador RC1 utilizó `initial`, una Italiana con 3.Bc4, dos invocaciones de `review` separadas por 24 horas y una partida terminada sin fecha. El cliente original validó ese perfil mediante `migrate` antes de cargarlo en una base de prueba. Los guiones externos y registros de revisión permanecen en `output/v13`. La suite publicada cubre los flujos repetibles sin subir bases privadas.

Los escenarios de pantalla usan eventos táctiles simulados. Se revisaron las capturas de Tendencias clara y oscura a 390 px y se comprobó el ancho con filtros a 320, 390 y 1440 px. Las simulaciones de red y de dos clientes no certifican el comportamiento de Safari en un dispositivo físico, las autorizaciones OAuth de terceros o la sincronización contra un despliegue público.
