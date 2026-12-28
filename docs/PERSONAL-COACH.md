# Entrenador personal · V1.1

El plan de entrenamiento propone hasta tres temas con posiciones distintas. En Informes se puede abrir el turno de origen, comenzar una sesión o contrastar las últimas 24 horas o siete días con el período precedente. El cálculo `local/1` usa exclusivamente datos del perfil y del catálogo. No consulta servicios de IA.

## Evidencia y límites

- Se excluyen las demos y se deduplica por partida y perspectiva activa. El entrenador usa hasta las 100 partidas más recientes de la selección. Una partida cuenta una vez por tema. Las apariciones de una respuesta rival se agrupan por posición anterior, jugada y color.
- En las posiciones analizadas se exige profundidad mínima y soluciones compatibles con el tablero. Solo se infieren temas tácticos simples de una respuesta respaldada por el motor. Se prioriza un mate inmediato incluso si otra variante apareció más veces. Si falta análisis, el ejercicio de apertura se presenta como práctica de una línea del catálogo.
- Las respuestas recientes, el ritmo elegido, la dificultad según Elo, la frecuencia de errores verificados y su pérdida de evaluación influyen en el orden. Los repasos vencidos o fallados conservan su calendario. Si el jugador necesita pistas o le cuesta retener decisiones, se reducen las tandas. Cuando sigue pocas respuestas preparadas o aplica poco lo practicado, se da más peso a las respuestas de sus rivales.
- Los recuentos del informe usan ventanas consecutivas de duración fija. Las partidas sin final fiable quedan fuera de la comparación temporal. Para la transferencia rigen además [las reglas de RC2](RC2-GAMES.md). Los resultados de aperturas y ejercicios son descriptivos. Para comparar aciertos sin ayuda se requieren al menos cinco intentos por período. Se marca la muestra como pequeña cuando hay menos de tres observaciones del tema.
- La retención compara respuestas sin ayuda entre repasos que ya tocaban sobre una decisión conocida. Se separan los reintentos resueltos de los aciertos iniciales. El tiempo estimado usa la mediana reciente de decisiones cronometradas, con un valor inicial de 25 segundos. No incluye lectura ni pausas.

## Verificación

`npx vitest run test/personal-coach.test.ts` cubre muestras, deduplicación, legalidad, restauración, períodos contiguos, exclusión temporal, retención y mates. `npx playwright test e2e/personal-coach.spec.ts` importa un archivo simulado de Chess.com con 102 partidas, usa las 100 más recientes y ejecuta Stockfish local. Con interfaz en español y Elo 1200 se obtienen tres prioridades. Se abre la decisión anterior a 4.Qd1 y se resuelve 4.Qxf7#. El caso inspecciona el ancho y captura el informe a 320, 390 y 1440 píxeles. La prueba usa un navegador simulado y ningún perfil real.
