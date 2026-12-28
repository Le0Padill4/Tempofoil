# Auditoría móvil · Base 1.3

El código inicial de la rama de desarrollo coincidió con el SHA del PR abierto y con la revisión desplegada. Se usó una copia aislada con npm ci, Node 24.14.0, sin acceder a partidas reales. Pasaron 341 pruebas estándar, con una prueba optativa de red omitida, 102 escenarios de Chromium y ocho controles WebKit. Los siete fallos históricos tienen regresiones en rc2, rc2-memory, rc2-games y transfer. Las comprobaciones de producto revelaron deficiencias aun con esos resultados.

| Pantalla de 390 × 844 | Observación antes del cambio |
|---|---|
| Conexión | El formulario de proveedor, cantidad, PGN y nombre público competía con continuar como invitado. |
| Práctica | 1.779 px de alto, cinco herramientas antes de la cola de repaso. |
| Ruta | 1.948 px de alto. Cinco enlaces y dos selectores antes de la primera actividad. |
| Informe | Con dos partidas sintéticas distintas terminadas en Dd1, Chromium dio 4.408 px de alto. Elecciones propias a 1.994 px, rivales a 2.165, errores a 3.164. En WebKit fueron 4.410, 1.995, 2.166 y 3.165 px. |
| Revisión | Seis botones, notación, gráfica y dos filas de controles antes de la explicación. La explicación empezó a 767 px y la acción a 813, bajo el pie. |
| Alternativa | Ab5 revelaba Ac4 dos veces y pedía reintentar. La respuesta crecía de 251 a 592 px y la explicación comenzaba a 668 px. |
| Datos | Una misma posición con dos errores distintos se contaba como repetición. La clave usa posición legal normalizada y SAN jugada. Se exigen partidas distintas. |

La arquitectura ya separaba la lógica de aprendizaje, la infraestructura del motor y la interfaz. Se conservan los contratos de PGN, IndexedDB, SQLite y FSRS. Las mayores fuentes de complejidad eran los componentes de ruta extensos, los controles repetidos y los estados de selección visibles simultáneamente.
