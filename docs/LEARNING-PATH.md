# Ruta de aprendizaje · 1.2

La vista `#path` combina las líneas elegidas en el plan, recientes, favoritas y personales. Cada color tiene una línea de referencia. El orden recomendado prioriza errores pendientes y después introduce una línea, comprueba el recuerdo, cambia la respuesta rival, continúa con una línea real del motor y propone una prueba. Todos los pasos se abren libremente. Si no hay continuación analizada, el enlace lleva al taller. Las variantes personales usan las jugadas que el usuario guardó.

## Qué mide el dominio

Los cálculos usan las tarjetas activas. Al agrupar por posición, decisión, variante, familia con ECO, familia, color, tema o estructura, el denominador equivale a decisiones registradas. No equivale al número total de variantes existentes. Se muestra el número de respuestas rivales distintas que se resolvieron.

Una decisión nueva pasa a presentada al recibir ayuda y a aprendizaje al acertarla de forma independiente. Se cuentan los días locales distintos en que se acertó al primer intento estando la tarjeta nueva o vencida. Las pistas y fallos reinician la serie. Dos días con un intervalo FSRS de al menos siete días permiten retención. Para dominar una decisión hacen falta al menos tres días, catorce días de intervalo y acertar una prueba o aplicar la decisión en una partida posterior verificada. El análisis temporal se limita a las últimas cien partidas elegibles. Un fallo o vencimiento vuelve a poner la tarjeta en repaso. Los grupos por familia o apertura requieren además afrontar distintas respuestas. Se trata de criterios de producto explicables, sin validación psicométrica.

## Metas y logros

El perfil persiste la línea, el color, las metas y las preferencias opcionales. Los logros se reconstruyen de los intentos históricos. No se guardan XP adicionales por abrir la vista, resolver dos veces una tarjeta no vencida ni repetir la sincronización. Cada nivel requiere 100 XP. La semana empieza en lunes según la fecha del dispositivo. Cada objetivo diario cuenta una decisión una vez. La recuperación opcional une dos tramos de racha separados por un día de descanso en los siete días anteriores al cumplir la meta de hoy. El día omitido no suma.

Se puede ocultar la gamificación. El sonido y la animación siguen las opciones del tablero. `npx vitest run test/path.test.ts` valida niveles de dominio, repaso, agrupación, logros, controles de ambos colores y persistencia. Los datos de prueba incluyen intervalos sintéticos y no acreditan retención de usuarios reales.
