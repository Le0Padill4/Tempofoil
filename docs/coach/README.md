# Entrenador de aperturas

**Prueba la Italiana.** En un perfil nuevo de invitado, ve a **Hoy → Aprender esta apertura**. También puedes abrir [la Italiana en el servidor local](http://127.0.0.1:4173/#openings/eco/aa4c5d23f6d8e54a), elegir blancas y pulsar **Lección guiada**. La aplicación usa SAN internacional. En la interfaz, B representa el alfil y N el caballo.

1. **Aprende.** Juega e4, Nf3 y Bc4. El rival responde con e5 y Nc6. Al colocar el alfil en c4, mira qué casillas se iluminan y por qué f7 merece atención. Si abres la explicación ampliada, la respuesta automática se pausa. Puedes desactivarla con el interruptor.
2. **Comprueba la idea.** Pulsa **Terminar**. Elige el peón que amenaza el alfil. Si eliges otra casilla, puedes intentarlo de nuevo. Después de acertar se muestra el recorrido por la diagonal.
3. **Recuerda.** Pulsa **Repetir sin pistas**. Prueba 2.Nc3. El entrenador identifica la Vienesa y mantiene la posición anterior para otro intento. La primera pista señala el caballo de g1. La segunda muestra Nf3 y la flecha. La sesión conserva el primer intento y permite repasar lo fallado.
4. **Aplica.** Completa la línea y elige **Aplicar lo aprendido**. Frente a …Bc5, intenta c3 y observa qué avance prepara. Para contrastar otra respuesta, prueba [Giuoco Piano](http://127.0.0.1:4173/#openings/eco/bd1d1cda2b40da6a) con blancas a nivel 1200. Tras la fase de memoria, el rival cambia …Bc5 por …Nf6. Se admiten d3 y Nc3. El cierre explica la posición que jugaste y permite continuar desde allí.

## Capturas de la aplicación

La comparación usa el mismo recorrido, idioma y tamaño. Son perfiles de prueba locales sin historial de usuario.

| Pantalla | Antes | Ahora |
| --- | --- | --- |
| Hoy, WebKit 390 × 844 | [Abrir](before-today390.png) | [Abrir](after-today390.png) |
| Caro-Kann, WebKit 390 × 844 | [Abrir](before-guided390.png) | [Abrir](after-guided390.png) |
| Explorador, WebKit 390 × 844 | [Abrir](before-explorer390.png) | [Abrir](after-explorer390.png) |
| Caro-Kann, Chromium 1440 × 970 | [Abrir](before-guided1440.png) | [Abrir](after-guided1440.png) |

| Explicación | Respuesta alternativa | Pregunta final |
| --- | --- | --- |
| ![El alfil apunta a f7](webkit-390-why.png) | ![Reconoce la Vienesa](webkit-390-alternate.png) | ![Pregunta sobre la diagonal](webkit-390-answer.png) |

También puedes ver [la pista](webkit-390-hint.png), [la aplicación de la idea](webkit-390-apply.png), [el tema claro](webkit-390-light.png), [la lección en escritorio](chromium-1440-why.png) y [el resumen en escritorio](chromium-1440-answer.png).

## De dónde salen las respuestas

- [Investigación y decisiones](research.md). Se compararon las experiencias públicas y las guías con la evidencia sobre predicción, recuperación y repaso. Se conservaron los SVG de autoría propia, redibujados con silueta Staunton.
- [Explicación de una decisión](../../src/domain/coach.ts). Se reproduce la jugada legal en su posición. El entrenador combina [65 decisiones redactadas específicamente](../../src/domain/coach-ideas.ts) y reglas para ataques, defensas, control, capturas, enroque y jaque. La pregunta se basa en la posición resultante. No se presupone que una línea sea fuerte por estar en el catálogo.
- [Selección para la fase Aplica](../../src/application/lessonPath.ts). Se busca una respuesta rival diferente que cambie la decisión y conserve el orden previo y el color. Se ponderan la familia, la amplitud de las ramas del catálogo, los modelos didácticos a niveles iniciales y las recomendaciones de Stockfish. Si no hay una rama útil, se intenta una continuación real o se vuelve a los puntos de decisión de la variante. El peso de una rama no representa su frecuencia en partidas jugadas.
- El recuerdo de una línea exige su jugada concreta o su corrección histórica. La tarea de aplicación puede admitir otra recomendación del motor o cualquier mate inmediato verificado en los ejercicios de mate. Existen otras jugadas legales que pueden ser buenas. Los ejercicios de aplicación llevan una clave de repaso distinta para evitar mezclar su progreso con la reproducción exacta.
- [Barra de evaluación](../../src/ui/PositionMeter.tsx). El motor ya analizó el catálogo y la compilación extrae las puntuaciones de los cursos iniciales para evitar la descarga inicial de WebAssembly. Fuera del libro se consulta Stockfish en segundo plano. La revisión reutiliza su propio análisis. La etiqueta positiva favorece a blancas y la negativa a negras. Una evaluación pendiente o imposible de obtener se indica explícitamente. Si nunca se descargó el motor, se necesita conexión para el primer análisis fuera del libro. La práctica libre contra el motor se mantiene sin asistencia.

## Cobertura y límites

La revisión de Lichess usada es [48a8c0e](https://github.com/lichess-org/chess-openings/tree/48a8c0e733facfdc9a3723fe882e51ec28014074). Las [3.865 secuencias](../catalog-coverage.json) abarcan 149 familias literales y 3.177 nombres. Veinte secuencias solo tienen una jugada de blancas.

| Comprobación | Resultado local |
| --- | --- |
| [Contenido bilingüe](content.json) | 8.801 prefijos y 82 correcciones, con 17.766 resultados en español e inglés. Se validaron la jugada, la estructura, la respuesta y los distractores. |
| [Aplicación a Elo 1200](lesson-report.json) | 7.710 combinaciones de secuencia y color. En 7.204 cambia la respuesta rival, en 473 se amplía la línea y en 33 se repasan decisiones de la misma línea. |
| Ejercicios de aplicación | 7.723 tarjetas generadas en 1.903 posiciones distintas, con 10.501 soluciones comprobadas. Las posiciones se pueden repetir entre variantes. |
| Pruebas funcionales | 146 pruebas de Vitest con muestras públicas activadas. Los 35 recorridos de Playwright pasaron, incluidos dos del entrenador. WebKit comprobó el uso táctil, la recarga sin conexión, la importación, el análisis y la persistencia. |
| [Prueba visual](../../scripts/lesson-visual.mjs) | 240 estados en Chromium y WebKit. Se comprobaron los dos giros del tablero, los dos temas y las anchuras 320, 375, 390, 430, 768, 1024, 1440 y 1920 px, junto con dos tamaños horizontales. Se verificaron 24 estados con axe en Chromium a 390 y 1440 px. |
| Rendimiento orientativo | En Chromium local, una muestra sintética de 100 partidas de 60 medias jugadas tardó 244 ms en procesarse en el trabajador de importación y 199 ms en recuperarse. Una búsqueda rápida tardó 125 ms, y la consulta ya almacenada, 6 ms. |

El control automático cubre las posiciones y las opciones de respuesta. La calidad pedagógica de cada variante no se ha evaluado individualmente con jugadores. Las medidas de navegador son emuladas. Falta la comprobación física en iPhone.

## Repetir las comprobaciones

Desde la raíz con Node 24, tras `npm ci` y `npx playwright install chromium webkit`, ejecuta lo siguiente.

```sh
npm run check
npm run catalog:check
npm run coach:check
node scripts/independent-catalog.mjs
npm run qa
```

Para incluir las muestras en línea de ambos proveedores, usa `PUBLIC_SMOKE=1 npm run check` en un entorno POSIX. Para la prueba visual, deja `npm start` en ejecución y lanza `node scripts/lesson-visual.mjs` en otra terminal. Los resultados detallados de cada combinación quedan en `output/coach/qa/lesson-cases.json` y las mediciones del navegador en `output/coach/visual/measurements.json`.

