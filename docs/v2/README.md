# Tempofoil 2.1.0 · Aprende de tu última partida

[Usar Tempofoil](https://tempofoil.vercel.app/) · [Abrir Mis partidas](https://tempofoil.vercel.app/#games) · [Actualizar en iPhone](migration.md)

Esta actualización reúne los cambios de fiabilidad de 2.0 y el entrenador de 2.1. Puedes aprender sin cuenta, con el análisis en tu dispositivo.

1. En **Mis partidas** indica tu usuario público de Chess.com y activa la consulta al volver, o importa un PGN terminado. Comprueba el color si estás estudiando la partida de otra persona.
2. En **Hoy** toca **Revisar mi última partida**. El informe preliminar puede cambiar. Mira la profundidad y la calidad de la evidencia antes de sacar conclusiones.
3. Pulsa **Comenzar revisión**. Antes de mirar las variantes, intenta resolver el problema. Pide una pista si la necesitas.
4. En **Preguntar al entrenador**, elige una pregunta. Sigue las flechas en el tablero o juega una alternativa con **¿Qué pasa si juego esto?**. Avanza paso a paso y vuelve a la partida original.
5. Guarda una decisión útil, abre la línea de apertura correspondiente a tu color y vuelve a intentarlo más tarde sin ayuda.

| Antes | Después |
| --- | --- |
| ![Revisión móvil anterior](img/antes/webkit-390-tactics.png) | ![Jaque y defensa del alfil en f7](img/despues/webkit-390-tactics.png) |

En la partida sintética el jugador retiró la dama y el resultado registrado fue tablas. El diagrama de la derecha muestra lo que podía haber pasado. La dama habría dado mate en f7, protegida por el alfil de c4.

## Guías y evidencia

| Pregunta | Documento |
| --- | --- |
| ¿Qué se corrigió y cómo se publica? | [Notas de versión](release-notes.md) y [lista de trabajo](checklist.md) |
| ¿Cuándo se actualizan las partidas? | [Sincronización y PGN](synchronization.md) |
| ¿Cómo trabaja el motor? | [Análisis y recuperación](analysis-engine.md) y [clasificación](move-classification.md) |
| ¿Cómo sigo mi línea estudiada? | [Aperturas en mis partidas](openings.md) |
| ¿Cómo se construyen las explicaciones? | [Entrenador](educational-coach.md) y [fundamento educativo](learning-science.md) |
| ¿Dónde se guardan mis datos? | [Arquitectura](architecture.md) y [migración](migration.md) |
| ¿Qué se comprobó? | [Validación](validation.md), [revisión independiente](independent.md), [galería](visual.md) y [mediciones](performance.md) |
| ¿Qué queda por validar? | [Límites y próximos pasos](known-limitations.md) |

Para reproducir la aplicación usa las [instrucciones del repositorio](../../README.md#ejecutar-desde-el-código-fuente). Las imágenes y ejemplos educativos usan partidas sintéticas.
