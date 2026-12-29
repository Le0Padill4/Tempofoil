# Entrega conjunta · Tempofoil 2.1.0

[Aplicación pública](https://tempofoil.vercel.app/) · [Código](https://github.com/Le0Padill4/Tempofoil) · [Ejecuciones de verificación](https://github.com/Le0Padill4/Tempofoil/actions/workflows/verify.yml)

## 2.0 · Revisar partidas con fiabilidad

La auditoría partió de [4592f1a](https://github.com/Le0Padill4/Tempofoil/commit/4592f1a6669692ca6322f718f41a7a5e6a7b8691). Se reprodujeron la selección de color equivocada al pegar un PGN, la pérdida de tareas de análisis y el descarte de mejoras de profundidad. La importación usa la misma identificación en archivo, texto y portapapeles. Una búsqueda puntual queda acotada y se puede cancelar.

Los informes conservan la mejor evidencia compatible por posición. El análisis guarda avances en el dispositivo y ofrece recuperar las decisiones que faltan. El repaso distingue una ayuda de un recuerdo autónomo y admite varias maneras de dar mate. La comparación de aperturas sigue la línea estudiada después de la jugada diez y abre el curso completo en el color elegido.

## 2.1 · Entender y practicar

La última partida ocupa el primer lugar en Hoy. En la revisión se puede pensar antes de ver la respuesta, consultar las relaciones de ataque o defensa y ensayar una jugada distinta. El entrenador regula el detalle, separa el registro real de las hipótesis y mantiene la decisión al volver. Las flechas giran con el tablero y las demostraciones permiten avanzar, pausar, reiniciar y ralentizar.

## Comprobaciones de entrega

La rama de trabajo es `feature/tempofoil-v2-analysis-coach`. El repositorio admite avance directo de `main` tras las comprobaciones de la rama. Vercel ya sigue esa rama. El dominio público debe corresponder a un despliegue de producción listo con el mismo identificador de Git, independientemente de las vistas previas.

Para verificar una publicación, compara el identificador de compilación de la página y de `sw.js`, confirma **Tempofoil 2.1.0** en Ajustes y prueba una actualización conservando la instalación anterior. Revisa la partida, el marcador, los puntos, la sesión pausada y la apertura sin conexión. En otro perfil comprueba una importación nueva, la gráfica y la corrección del mate. Los identificadores y resultados específicos de la publicación se registran después de la integración para evitar modificar el commit comprobado.
