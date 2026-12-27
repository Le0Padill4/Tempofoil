# Tempofoil · Ritmo

27 de diciembre de 2026 · [Galería interactiva](gallery/index.html) · [Comparación de diez productos](competitive-ux.md) · [Revisión independiente](independent-qa.md) · [Tablero](board-qa.md) · [Accesibilidad](accessibility.md)

**Para jugar** abre la carpeta `tempofoil` del ZIP y ejecuta `node server/index.mjs` con Node 24.14.0. Entra en [Hoy](http://127.0.0.1:4173/). Prueba el alfil de f1 a b5, pide una pista y corrige a c4. Para analizar con negras, en Partidas carga la demo, abre Maple contra Demo, analiza y elige 3…Nf6. La galería se abre directamente en el navegador sin servidor.

## Cómo elegimos el diseño

La base `6e5a216` ya permitía jugar como invitado, estudiar variantes, importar PGN y analizar sin límite local. En el teléfono la barra tapaba parte de las acciones tras el error. Arrastrar el alfil podía desplazar la página 168 px. Faltaba una entrada directa al repaso pendiente y se podía perder el intento en curso. Las capturas originales se guardaron en `83de3c5` antes de cambiar la aplicación.

Comparamos dos composiciones de la Italiana después de 2…Nc6 sobre la misma posición jugable. Los cuatro renders son propuestas de diseño. Solo se conservan sus imágenes.

| Propuesta | Teléfono de 390 × 844 | Escritorio de 1440 × 900 |
|---|---|---|
| **Estudio** · marfil, granate y títulos con serifas | [Tablero de 366 px](directions/estudio-390.png) desde y=181. Notación separada y acciones hasta y=768. | [Navegación superior](directions/estudio-1440.png), tablero de 650 px y panel de lectura. |
| **Ritmo** · acento menta y progreso segmentado | [Tablero de 374 px](directions/ritmo-390.png) desde y=141. Acciones juntas hasta y=744. | [Navegación lateral](directions/ritmo-1440.png), tablero de 650 px y un panel de juego. |

Elegimos **Ritmo**. El turno y el paso se reconocen al mirar el tablero. La pista queda al alcance del pulgar y hay 24 px adicionales para una corrección antes de llegar a la barra. Ambas propuestas permitían mover al entrar. La comparación de lectura es visual, sin cronometraje de usuarios. Conservamos el caballo de Tempofoil, las piezas SVG, DM Sans y Manrope. La interfaz comparte colores de estado, foco, espaciado y movimiento. No incorporamos dependencias ni imágenes de competidores.

## Antes y después

[14 pares de capturas](gallery/index.html) con [datos de partida originales](gallery/before/states.json) y [mediciones finales](gallery/after/states.json). Chromium, español de Ecuador, tema oscuro, movimiento reducido, hora fija 13:00 UTC, zona de Guayaquil. El guion verifica posición, orientación, jugadas, idioma y tamaño. Los porcentajes son superficie del tablero sobre el área visible inicial.

| Medida | Antes | Ritmo |
|---|---:|---:|
| Toques desde Hoy hasta poder mover, invitado | 0 | 0 |
| Toques para un repaso vencido desde Hoy | 2 | 1 |
| Tablero de lección en 390 × 844 | 354 px · 38,2 % | 374 px · 42,5 % |
| Espacio libre sobre la barra tras error / pista / acierto | −8 / −31 / −37 px | 38 / 41 / 38 px |
| Análisis móvil, lado y borde superior | 360 px · y=195 | 366 px · y=71 |
| Tablero de lección en 1440 × 900 | 564 px · 24,5 % | 650 px · 32,6 % |
| Análisis de escritorio, lado y borde superior | 564 px · y=238 | 570 px · y=124 |

En la Caro-Kann con negras, el tablero baja de y=106 a y=142 para mostrar la apertura y el paso. Se mantiene ahí al fallar con 1…e5, pedir pista y corregir con 1…c6. En el análisis de Maple contra Demo se compara la posición tras 3.Bc4, antes de 3…Nf6, con negras abajo. Tendencias usa las mismas cinco partidas ficticias y una analizada. Para medir toques, fallamos Bb5, corregimos Bc4, avanzamos 70 segundos y recargamos. Antes había que entrar en Práctica y abrir los pendientes. Ahora basta pulsar Repasar en Hoy. En ambos casos volvimos a jugar Bc4.

## Qué cambió para quien juega

- **Hoy y aperturas.** El repaso muestra motivo y duración estimada. El catálogo filtra por nombre, color, ECO y avance. Sus diagramas muestran posiciones reales y las 38 ramas siguen abiertas. Se distinguen la guía, la práctica de memoria y la partida contra el motor.
- **Tablero.** Se puede tocar, arrastrar o usar flechas y Enter. Las marcas de captura, jaque, pista y selección tienen formas distintas. Una jugada ilegal conserva la selección. Una alternativa legal permite reintentar sin mostrar la solución. Solo atribuimos una pérdida al motor si evaluó esa misma jugada en esa posición.
- **Partidas.** Desde las aperturas jugadas se llega a la partida y a la posición anterior al error. La navegación sincroniza notación, gráfico, perspectiva, línea y flechas. Se puede guardar, practicar y volver a la jugada. Las búsquedas canceladas o superadas dejan de actualizar la vista. Los resultados parciales son provisionales.
- **Continuidad.** La sesión diaria y el último ejercicio adicional conservan índice, pista, respuesta, orientación y tiempo. El primer intento y su revisión FSRS se guardan juntos. Las copias antiguas siguen admitidas. Las listas recuperan filtros y desplazamiento durante la misma sesión de pestaña. Las variantes exploratorias son temporales. La cuenta opcional sigue transfiriendo perfiles completos manualmente. No hay sincronización continua.

## Cómo lo verificamos

La investigación separó recorridos operados de capturas oficiales. Un colaborador auditó tablero y gestos, otros trabajaron en aperturas y pruebas de ramas. La dirección de diseño comparó ambas propuestas, integró las pantallas y revisó las imágenes. Una revisión independiente detectó pérdida del desplazamiento, controles tapados y una explicación incorrecta para 7.Re1. La [segunda pasada](independent-qa.md) confirmó las correcciones. Ajustamos además la lectura de la última jugada, la cabecera ampliada y el movimiento reducido.

| Herramienta o habilidad | Decisión o prueba |
|---|---|
| `frontend-design` | Dos composiciones distintas de la misma lección y jerarquía de Ritmo. |
| `web-design-guidelines` | Foco visible, nombres de controles y lectura con texto ampliado. |
| `gestures` | Captura y cancelación de puntero, respuesta directa al arrastrar, desplazamiento desde casillas vacías. |
| `playwright` | Interacciones táctiles, mediciones de las casillas y capturas emparejadas. |
| `ui-ux-pro-max` | Alternativas al arrastre y acciones al alcance de una mano. |
| `marketing-plugin:competitor-research` | Separar observaciones directas, ayuda oficial y material promocional. |

### Resultados

- `npm run check` pasó formato, lint, TypeScript, 88 pruebas, compilación y comprobaciones de arquitectura, licencias, caché y motor. La prueba externa opcional pasó aparte con las dos plataformas. `npm audit` informó cero vulnerabilidades.
- `npm run qa` pasó 28 pruebas de Chromium, integridad, ocho comprobaciones de WebKit y mediciones de importación. Los recorridos cubren [dos respuestas de la Italiana](../../e2e/branches.spec.ts), [cola, rotación y XP, fallo de PGN, posición guardada, análisis rápido y teclado sin red](../../e2e/redesign.spec.ts) y [gestos y reglas especiales](../../e2e/board.spec.ts). También pasaron 4 pruebas en móvil emulado y la demo táctil en español con axe y recarga.
- [300 mediciones](checks/layout.json) en Chromium y WebKit, diez tamaños por navegador y quince estados por tamaño, en español e inglés y ambos temas. Sin desbordamiento horizontal ni fallos en las comprobaciones de geometría. Se verifican los centros de las 64 casillas cuando hay tablero y las acciones esenciales en seis estados de juego y análisis. En las otras nueve vistas se comprueba la distribución general.
- [72 estados adicionales](checks/access.json) en Chromium con teclado, nombres largos, datos ausentes, texto al 200 %, espacio reducido e insets simulados. Contraste de texto normal en oscuro y claro de 16,71 y 13,69 a 1. Texto secundario de 6,69 y 5,87. Foco de 8,11 y 5,48. Bordes de campo de 3,46 y 3,96. Son muestras de los colores base.
- Con Stockfish trabajando, la mediana del clic al siguiente fotograma fue de 14,1 ms en 20 muestras de Chromium sin tareas de 50 ms o más. El primer ejercicio no requiere cargar el motor. El ensayo local de 500 partidas recuperó las 500 tras reabrir. El rendimiento varía con el equipo.

### Repetir desde el código fuente

```sh
npm ci
npx playwright install chromium webkit
npm run check
npm run qa
CHESS_MOBILE=1 E2E_PORT=4284 npx playwright test e2e/chess.spec.ts
node scripts/engine-browser.mjs
PUBLIC_SMOKE=1 npx vitest run test/providers-live.test.ts
npm start
```

La comprobación opcional `PUBLIC_SMOKE` consulta proveedores públicos. Para repetir las pruebas visuales con el servidor abierto, usa otra terminal desde la misma carpeta.

```sh
node scripts/demo-check.mjs
node scripts/design-sweep.mjs http://127.0.0.1:4173
node scripts/design-access.mjs http://127.0.0.1:4173
node scripts/design-capture.mjs after http://127.0.0.1:4173
node scripts/design-gallery.mjs
```

Los dos últimos comandos regeneran las capturas actuales y la galería. Para reproducir la referencia desde Git, extrae `git archive 6e5a216` en otra carpeta, ejecuta allí `npm ci && npm run build` y arranca `PORT=4260 DATA_DIR=:memory: npm start`. Desde el proyecto actual ejecuta `node scripts/design-capture.mjs before http://127.0.0.1:4260` en una copia de trabajo de prueba. Los documentos y capturas de `docs/evidence` corresponden a la entrega anterior.

**Alcance.** Se probaron navegadores reales en el Mac con tamaños y entradas emulados. No había teléfonos físicos ni simulador iOS disponible. Quedan sin verificar las barras dinámicas y la suspensión del sistema en iPhone y Android, instalación autónoma, VoiceOver, TalkBack y zoom desde el menú del navegador. En pantallas cortas o con texto ampliado algunos detalles requieren desplazamiento vertical. Las comprobaciones apuntan a WCAG 2.2 AA y no constituyen una certificación. Entrega local sin publicación pública.
