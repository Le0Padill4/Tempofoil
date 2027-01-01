# Cambios de Tempofoil

## 2.3.0 · Elo por ritmo e impacto de cada jugada

- El [modelo local](docs/elo/README.md) distingue la pérdida media al principio y al final de la partida, el equilibrio de las posiciones y el reparto del tiempo. [Comparación con 2.2](docs/elo/validacion-v2.md).
- **Analizar y estimar Elo** permite ir directamente al análisis estándar. Los controles de pausa y reanudación quedan junto al tablero y recuerdan el tipo de análisis al recargar.
- **Resumen** muestra el rango de referencia y las decisiones que cuentan. Si falta confirmar una pérdida crítica, puedes saltar a esa jugada.
- En Revisión, compara los puntos esperados para el bando que movió. En posiciones con una captura sin recaptura o mate inmediato, una flecha señala la respuesta tras ver la jugada. Los movimientos de la interfaz respetan la preferencia de movimiento reducido.
- El clasificador comprueba variantes más largas y recapturas legales antes de destacar sacrificios y oportunidades. Los informes anteriores siguen disponibles.

## 2.2.0 · Elo estimado por partida

- Hoy y Mis partidas muestran tu estimación. Resumen compara ambos bandos, indica cuántas decisiones cuentan y, con suficiente historial, muestra tu media reciente.
- Una partida con análisis rápido se puede ampliar desde el resumen. Si faltan decisiones fiables, la app explica el motivo. Puedes completar el ritmo cuando el PGN lo omite.
- El cálculo local usa cuatro referencias de ritmo y aprovecha los relojes fiables cuando aportan información. Deja intactos el perfil, el informe y los repasos. [Metodología](docs/elo/README.md) · [Validación y límites](docs/elo/validacion.md).

## 2.1.0 · Análisis personal y entrenador interactivo

Entrega conjunta de dos hitos en una sola actualización. [Guía de uso](docs/v2/README.md) · [Compatibilidad](docs/v2/migration.md) · [Capturas](docs/v2/visual.md)

### 2.0 · Fiabilidad de la revisión

- Color de cada PGN, referencias canónicas, incorporación de metadatos y conservación de la cola al importar.
- Fusión de evaluaciones por posición, recuperación en IndexedDB, clasificador local de quinta versión y reintentos de posiciones insuficientes.
- Ejercicios con soluciones alternativas, reconocimiento de la ayuda reciente y comparación con el curso estudiado más allá de la jugada diez.

### 2.1 · Entrenador

- Explicaciones graduadas, relaciones en el tablero y alternativas jugables sin cambiar la partida registrada.
- Accesos directos desde Hoy, navegación del informe a la lección en el color correcto y demostración con pausa y velocidad reducida.

## 1.8.0-rc.1 · Revisión local acumulada

- 1.4 recupera el alta y las actividades interrumpidas, conserva la ayuda, distingue los saltos y evita que el reloj corra mientras se lee. Se revisó la interfaz móvil con texto ampliado, teclado y entrada táctil.
- 1.5 conecta las preguntas en posición, las alternativas con Stockfish, las sesiones de 5, 10 o 15 minutos y las comparaciones de 7, 30 o 90 días.
- 1.6 añade colecciones, preferencias, grafo de transposiciones, intercambio PGN anotado, preparación y simulación con reloj y revisión separada.
- 1.7 reúne el taller en Academia, guarda los intentos y retoma la última posición. El reproductor consume catorce formatos de ejercicio. Los escenarios con el proveedor educativo adicional usan datos de prueba.
- 1.8 incorpora recuperación con código de un uso, perfiles privados, amistades, bloqueos, reportes y estudios publicados voluntariamente. El servidor valida las competiciones con una política inyectada. Solo se ha probado con una política sintética.
- [Guía para conservar los perfiles y actualizar SQLite](docs/V18-MIGRATION.md). Sin despliegue público ni cambio en las ramas compartidas.

## 1.4.0-rc.1 · Candidata local

- Hoy permite iniciar y retomar en un toque. Aprender, Partidas y Progreso separan la biblioteca, los informes y la evolución del repaso.
- El inicio pide Elo aproximado y ofrece acceso de invitado. Las partidas públicas se ordenan antes de seleccionar la muestra y se distinguen las decisiones de cada lado.
- La enseñanza distingue una alternativa válida de un fallo, ofrece cuatro ayudas y presenta el resumen de cada sesión. Se añaden 12 series ES/EN y explicaciones de consecuencias legales en todo el catálogo.
- El informe agrupa el mismo error por posición y jugada en partidas distintas. Los patrones temáticos conservan sus propias pruebas y contraejemplos.
- La revisión permite pasar del intento a la solución animada y comparar variantes sin alterar el PGN. Se conserva el historial de intentos, las perspectivas y la memoria FSRS.
- Paleta Oliva, tablero Oliva y lino, piezas Club, apariencia del sistema y vibración opcional. El análisis por lotes descansa con la pestaña oculta.

[Pruebas y límites](docs/V14-QA-REPORT.md) · [Cambios visuales](docs/v14/README.md)

## 1.3.0 · Revisión para desarrollo

- RC2 separó la memoria de líneas, la partida y sus hipótesis, y las perspectivas. Corrigió reintentos sincronizados, enlaces, reloj y transferencia temporal.
- La base 1.0 reforzó el guardado, las copias y la recuperación de vistas.
- 1.1 añadió explicaciones adaptativas, guías de apertura, taller y prioridades personales.
- 1.2 introdujo ruta, dominio por decisión, objetivos, táctica de partidas y rival adaptativo.
- 1.3 añadió perfiles vinculados, preparación, explorador por posición, informes históricos, sincronización opcional, copias revocables, demo sintética y conexión opcional a Lichess. Ver [evidencia y límites](docs/IMPLEMENTATION-STATUS-V1.3.md). La actualización conserva el estudio local y migra las tarjetas al cargarlo. Respaldar el perfil y la base antes de cambiar de versión.

## 0.2 · Personalización

El plan separa colores y muestra evidencia, repeticiones y cobertura observada. La cola conserva identificadores FSRS y elimina preguntas equivalentes. Las correcciones interrumpen la continuación incompatible. La cantidad se configura por separado del objetivo diario. El reloj descuenta pausas, segundo plano e inactividad de más de 30 segundos.

## 0.3 · Diseño

Nueva paleta Océano y tablero Jade. Se conserva el estilo clásico. La pantalla de hoy explica el origen de la decisión y mantiene el tablero completo. Comparación de variantes, filtros y resumen de partidas, ajustes de movimiento y contraste.

## 0.4 · Revisión

Antes, jugada real y solución parten de la misma decisión. Se comparan continuaciones, pérdidas y explicaciones. El reintento oculta la respuesta. La notación en español es opcional. Se conserva la lectura de informes de la versión anterior.

## 0.5 · Repertorio

Árbol interactivo por color, detección de primeras respuestas sin preparar, recomendaciones, discrepancias, seguimiento y alta de respuestas desde el análisis.

## 0.6 · Transferencia

El informe local conecta una práctica con las partidas terminadas después, identifica jugadas aplicadas y compara decisiones reales. Incluye fechas, tamaños de muestra, desglose por periodo y propuesta semanal.

## 0.7 · Rival, comparación y medio juego

Siete estrategias de respuesta con semillas reproducibles, recuentos por posición y entrada al motor al salir del árbol. Cuarta etapa Continúa con ideas y consecuencias de las jugadas. Ocho parejas de posiciones con planes en español e inglés.

## 0.8 · Sincronización, perfiles y PWA

Combinación explícita de copias con control de revisiones, carga incremental y revocación de sesiones. Validación de recursos sin conexión, descarga recuperable de Stockfish y reintento de guardado. Se conserva la importación pública y se prueban por separado las fronteras de OAuth.

## 1.0.0-rc.1 · Candidato de revisión

La demo genera cuatro PGN sintéticos y comprueba su legalidad. Se añadió un recorrido independiente de 100 partidas con pausa y recarga. Se corrigió el reloj en pantallas pequeñas, la separación de la notación, las pestañas horizontales y el mensaje del reintento. La integración continua valida las decisiones únicas, los lotes educativos, las explicaciones de desvíos y la demo. La rama de revisión queda excluida de la publicación automática de Vercel.

En la revisión de Linux se detectó una lectura prematura del estado sin conexión. Ajustes ahora vuelve a consultar la disponibilidad cuando la instalación inicial toma el control de la página.

## 1.0.0-rc.2

Corregidos los siete fallos de memoria, línea registrada, reintentos sincronizados, reloj de estudio, enlace desde transferencia, perspectivas de una partida compartida y atribución temporal. Antes de actualizar ambas partes guardar una copia del perfil. Ver [migración de memoria](docs/RC2-MEMORY.md) y [partidas](docs/RC2-GAMES.md).

## 1.0.0 · Base verificada en desarrollo

Permite guardar el perfil tras un error de carga y recuperar la navegación. Conserva los filtros al regresar desde un ejercicio, el repaso al borrar una partida con un problema compartido y la cola correspondiente al perfil elegido. No hay cambio destructivo de esquema. Se añade medición local en tres motores de navegador.

## 1.1.0 · Enseñanza

Guías bilingües por familia, ocho niveles, taller de decisiones, respuestas comparables en el tablero, guardado de intentos y recomendaciones con evidencia. Se conserva la versión del perfil. Se reconoce el origen del taller en sesiones restauradas. No requiere credenciales nuevas.

## 1.2.0 · Práctica adaptativa

Ruta libre, metas y pruebas de dominio, problemas tácticos de partidas terminadas, rival con doce modos, objetivos de continuación y misión diaria. El perfil incorpora preferencias opcionales y evidencia de examen. Las capturas se animan desde la casilla real incluso en passant. La interfaz sigue la preferencia de movimiento reducido.
