# Diseño y movimiento · 1.2

La posición ocupa el área principal. En escritorio se lee la decisión al costado del tablero. En teléfono se apilan el contexto, el tablero, el objetivo y las acciones. A 320 px el contador comparte fila con el título y el reloj. El tablero de la sesión diaria pasó de 212 a 266 px en la prueba de 320 × 568, conservando la barra y el acceso a la pista. En el primer acceso, la posición ilustrada en escritorio y su notación muestran la Italiana tras 3.Ac4. El móvil prioriza la elección del ritmo y del Elo.

## Fundamentos

- DM Sans se usa para instrucciones y controles. Manrope distingue títulos y cifras. Los tiempos y puntuaciones usan números tabulares. La escala de espacios es 4, 8, 12, 16 y 24 px.
- En modo océano oscuro el fondo es #101B2C, el panel #19283D y la superficie elevada #293F5B. El acento #51D4B3 identifica acciones y el foco #94CCFF permite seguir el teclado. En claro el acento es #09685D sobre #F5F4EF. Se preservan las preferencias anteriores.
- Las variables semánticas en `src/ui/polish.css` separan éxito, advertencia, error, información y logro. El estado también tiene texto o una marca visible. El tablero conserva sus seis temas, coordenadas, marcas, anillos de captura, foco por casilla y modo de alto contraste.
- Los botones y controles externos al tablero tienen una altura base de 44 px. El tablero permite dos toques, arrastre o flechas y Enter. La región de estado distingue jaque de mate. La selección de promoción está en un diálogo.
- El contenedor y la navegación están en `main.tsx`. Los componentes Board, PositionMeter, ReviewDecision, MoveClassificationBadge, Workshop, CoachReport y Recovery reutilizan los mismos estilos globales. Los indicadores nativos de progreso conservan la semántica de carga.

## Movimiento

| Acción | Tiempo | Comprobación |
| --- | --- | --- |
| Pulsación, foco de navegación y apertura de panel | 85, 170 y 210 ms | Transiciones acotadas sin animar el tamaño del tablero |
| Movimiento propio y del rival | 160 y 230 ms | Desplazamiento por transformaciones tras verificar la posición completa. El enroque desplaza dos piezas |
| Captura | 155 ms | La pieza eliminada se desvanece fuera de la cuadrícula interactiva en su casilla anterior, también al paso |
| Insignia y flecha | 135 y 175 ms | Se muestran sin bloquear toques |
| Evaluación y despliegue de detalle | 200 y 195 ms | Barra por escala y detalle por opacidad |
| Progreso, final de lección y logro | 380 y 620 ms | Aparición breve sin movimientos de cámara |

La lógica de `boardMotion.ts` comprueba la transición con chess.js. Un salto de variante o un retroceso no crea un trayecto imposible. Un arrastre no repite el vuelo de la pieza. El cambio de posición, de orientación, de visibilidad o de preferencia de movimiento cancela las animaciones obsoletas. La preferencia de movimiento reducido suprime los efectos y conserva el resultado legible.

## Verificación

Ejecutar `npm run build`, `node scripts/verify-design.mjs` y `npx playwright test e2e/board.spec.ts e2e/board-motion.spec.ts e2e/redesign.spec.ts e2e/workshop.spec.ts`. El guion crea un servidor local y una base temporal. El informe y las capturas se escriben en `output/v13/design`.

En la revisión aislada del diseño pasaron 19 pruebas de interacción. Se comprobaron 18 pantallas de inicio, práctica diaria y taller, en ambos temas, con Chromium a 320 y 1440 px y WebKit a 390 px. No se detectaron desbordamientos horizontales, tableros ocultos por la navegación ni infracciones de las reglas WCAG A y AA analizadas por axe en las 12 pantallas Chromium. El contraste de las coordenadas sobre las casillas normales fue de 5,30 a 14,54 a 1 en los seis tableros, medido a partir de los colores CSS calculados. Estas mediciones no certifican conformidad WCAG completa, una prueba con lector de pantalla ni el rendimiento de un iPhone físico.

### Comprobación en 1.3

La acción de compartir sigue al editor para mantener ocho filas visibles en apaisado. El botón de pista mantiene su tamaño al pasar a solución para evitar que el navegador desplace el tablero entre pulsaciones. Los recuentos de Tendencias se despliegan al solicitarlos. La [galería comparativa](v13/index.html) usa capturas de 390 y 1440 px y se puede abrir localmente sin servidor.
