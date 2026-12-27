# Revisión independiente de la interfaz

27 de diciembre de 2026. Probé la versión local de producción en `127.0.0.1:4261` con Playwright, perfiles desechables y datos ficticios. Partí de los criterios de aceptación y de la aplicación abierta.

## Pruebas realizadas

- **Aperturas y repaso.** En WebKit completé las siete jugadas de Dos caballos de memoria, con 3…Nf6 y rotación de 375 × 667 a 667 × 375 entre los dos toques del enroque. En Chromium corregí Bb5 tras pedir una pista en Hoy. Adelanté el reloj del navegador un día tras fallar e4. Un toque en «Repasar 1» abrió la cola, que pude terminar tras girar y recargar la página. En otra prueba desde Hoy, antes y después de recargar se mostraron los mismos 10 XP.
- **Análisis.** Importé como negras `1. e4 e5 2. Bc4 Nc6 3. Qh5 Nf6 4. Qxf7# 1-0`. En la posición 5/7, antes de 3…Nf6, la dama estaba en h5 y el caballo negro en g8. Probé 3…g6, giré el tablero, volví a la partida, marqué la posición y resolví el reintento sin ver la respuesta. Volver recuperó 5/7 y Práctica mostró una guardada. También recuperé una importación con Qh9 inválida pegando una partida válida con nombres largos.
- **Interacción y rendimiento.** En Chromium navegué rápidamente de 0 a 6 y de 6 a 1 durante la búsqueda. El turno, la posición, la URL y el gráfico, cuando estaba disponible, coincidían. Al salir de la evaluación de la variante y avanzar a 6/7, la flecha indicó Qxf7#. Una muestra de 100 fotogramas en 390 × 844 registró 16,8 ms en el percentil 95 del intervalo entre fotogramas y ninguna tarea principal de 50 ms o más.
- **Accesibilidad y tamaños.** Tab, flechas y Enter permitieron resolver Bc4 con foco visible. Comprobé los títulos de varias rutas y las etiquetas del tablero. En WebKit cambié a inglés y tema claro, giré y recargué Hoy sin red. Medí el ancho del documento en Hoy, Caro-Kann y lección guiada en 320 × 568, 375 × 667, 390 × 844, 430 × 932, 768 × 1024, 1024 × 768, 1366 × 768, 1920 × 1080 y tres tamaños horizontales de teléfono. No observé desbordamiento horizontal de página.

## Hallazgos de la primera pasada

- WebKit 375 × 667, demo filtrada por negras. Tras abrir la última partida (Cedar) y volver mediante «Partidas», se conservaron los filtros, pero el desplazamiento pasó de 892 a 794 px. El botón Analizar quedó detrás de la barra inferior.
- En 320 × 568 la barra inferior cubrió parcialmente «Practicar posición» en 5/7. El botón siguió accesible al desplazar. La tira de jugadas de Hoy mostró cortado el primer movimiento visible. En 568 × 320 se partió la última letra de «De memoria» en la vista de Caro-Kann.
- En Dos caballos la explicación breve de 7.Re1 seguía proponiendo desarrollar el alfil. El texto describía el plan inicial de la apertura y resultaba poco útil en esa jugada.

## Segunda pasada tras las correcciones

Repetí los casos anteriores en perfiles nuevos y revisé las capturas de Chromium y WebKit.

- En 375 × 667, al volver de Cedar se conservaron los filtros y el desplazamiento exacto de la lista, 892 px en WebKit y 888 px en Chromium. «Analizar» quedó a la vista en ambos.
- En 320 × 568 se lee «2… Nc6» en Hoy. En la Italiana, «Pista», «Lección guiada» y «De memoria» caben sobre la barra. En 568 × 320 ambos botones de la Caro-Kann caben en una línea.
- En 320 × 568, «Practicar posición» ocupa de 408 a 452 px y la barra empieza a los 508 px. Un toque abrió el reintento con negras sin revelar la solución. Para leer la última línea de la explicación aún hay que desplazar la página. Comprobé su lectura con la rueda en Chromium y mediante desplazamiento programático en WebKit.
- En WebKit volví a completar Dos caballos con rotación durante el enroque. Después de 7.Re1 se mostró «La torre protege el peón de e4», coherente con la posición.

## Alcance

Esta muestra con movimiento reducido y tamaños emulados no incluye dispositivos físicos, barras dinámicas reales, instalación autónoma, lectores de pantalla, conexiones a perfiles personales ni una certificación WCAG. El rendimiento corresponde a esta partida corta en el equipo local.
