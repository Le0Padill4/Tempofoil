# Tempofoil · sistema visual y tablero

## Decisiones

La pantalla de práctica mantiene el tablero, el objetivo y la próxima acción en una columna. El teclado mueve el foco por casillas, Intro selecciona y Escape anula la selección. El arrastre se cancela cuando cambia la posición, al rotar o al interrumpir un gesto. Se puede desplazar la página desde una casilla vacía.

La tipografía base es DM Sans y los títulos usan Manrope. La escala de espaciado parte de 4 px. Las acciones principales tienen al menos 44 px de alto. En 390 × 844 las casillas de la práctica italiana miden unos 43 px con la barra lateral de evaluación.

| Uso | Color |
| --- | --- |
| Fondo, superficie y nivel elevado | #1D201F, #292D2B, #353A37 |
| Texto principal y secundario | #F5F5EE, #B8C0B9 |
| Acción, texto de acción y borde | #A6D66D, #172411, #444B45 |
| Lino, oliva, selección y última jugada | #F0E7CF, #799660, #F5D76E, #CDD968 |

Ajustes conserva los tres estilos de interfaz, los siete tableros y los dos juegos SVG originales, Tempofoil y Club. La selección de piezas sigue el perfil incluso en los diagramas memorizados. El alto contraste mantiene los colores base del tema y refuerza texto, casillas y bordes. Los destinos legales muestran puntos, las capturas usan anillos y la última jugada lleva marcas triangulares. Las 13 clasificaciones usan pictogramas distintos con descripciones en ambos idiomas. Para conservar la legibilidad de los fondos claros se emplea tinta oscura.

El movimiento de la pieza dura 160 ms y la respuesta automática 230 ms. La captura se desvanece en 155 ms en su casilla real, también al paso. La respuesta gráfica dura 165 ms y la flecha 175 ms. El movimiento reducido desactiva la interpolación. Sonido y vibración son opcionales. El rechazo de la API de vibración no interrumpe una jugada.

## Verificación local

- En Chromium y WebKit, el estilo calculado de las 84 combinaciones de tema, tablero y contraste dio mínimos de 5,24 para coordenadas, 13,77 para el cuerpo, 5,86 para texto secundario, 5,61 para énfasis y 6,55 para la acción principal. Cada indicador supera 4,5 entre símbolo y fondo en el SVG. Las mediciones se limitan a estos pares.
- La prueba en Chromium con Stockfish en un worker obtuvo 20 muestras del clic al siguiente fotograma entre 10,4 y 36,8 ms, sin tareas largas detectadas. Es una medición local de desarrollo, distinta del INP de campo.
- La ruta de vibración denegada se comprobó con una API simulada. Las pruebas móviles fueron emuladas y no certifican el hardware de un iPhone.
- Las capturas de la revisión en 390 × 844 y los registros de contraste se conservan localmente en `output/leo/visual/`. La referencia inmediata muestra el rediseño en curso al inicio de esta revisión.

Para repetir las verificaciones tras instalar las dependencias y compilar la aplicación, ejecutar desde la raíz del repositorio.

```sh
npx vitest run test/board.test.ts test/board-visual.test.ts
npx playwright test e2e/board
npx playwright test --browser webkit e2e/board-motion.spec.ts e2e/board-visual.spec.ts
```

## Extensiones de 1.8

Hoy prioriza la lección más reciente de la Academia con su diagrama cuando hay una posición local conocida. Las demás actividades se conservan en Cambiar entrenamiento. Comunidad vive en Progreso para mantener cuatro destinos principales. Los perfiles aparecen ocultos por defecto. La biblioteca distingue revisar, confirmar y publicar una copia. Los retos activos priorizan reloj, tablero y envío. Los indicadores de puntuación se omiten cuando falta evaluación fiable.

En 320 px con texto al 200 % se preservan el título y las casillas. La cabecera de ejercicio permite ajustar textos extensos. Las listas secundarias se desplazan. Los controles generales de 44 px se excluyen de las casillas internas de tableros pequeños. Véanse [auditabilidad visual](LEO-VISUAL-AUDIT.md), [revisión independiente](LEO-INDEPENDENT.md) y [galería](v18/README.md).
