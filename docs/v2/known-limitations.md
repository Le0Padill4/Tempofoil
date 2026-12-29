# Alcance y límites de 2.1

- **Publicación externa.** La aplicación solo conoce partidas terminadas que ya figuran en el archivo público o que se importan desde un PGN. El botón de búsqueda respeta cachés y límites. Una PWA cerrada no sincroniza ni calcula de manera continua.
- **Identidad.** Un nombre público no verifica la propiedad de una cuenta. Dos archivos sin enlace ni tiempo fiable pueden requerir revisión manual. Los ejemplos de retrasos, cuentas y errores de red proceden de respuestas controladas.
- **Profundidad.** La velocidad depende del dispositivo y de otras tareas. Cuando no se verifica una posición se muestra la limitación. Una variante a profundidad finita puede cambiar. En las partidas largas no siempre se alcanzó la profundidad crítica deseada. Consulta las [mediciones](performance.md).
- **Aprendizaje.** Las explicaciones combinan texto editorial y reglas con evidencia local. Los patrones descritos en la [guía del entrenador](educational-coach.md) no agotan todas las posibilidades del ajedrez. Las partidas de control comprueban lo que la aplicación puede justificar. No se realizó revisión humana individual de todas las posiciones. La comparación de rendimiento sigue siendo personal y por ritmo. No hay conversión validada de precisión a Elo.
- **Datos.** Un cierre brusco puede perder el último tramo de cálculo aún sin guardar. La restauración depende del almacenamiento disponible. Los datos del perfil y de las partidas personales quedan en el dispositivo en la versión web pública.
- **Dispositivos.** Se usaron perfiles de navegador aislados, Chromium y WebKit con tamaños de iPhone y emulación táctil. La validación física en iPhone, el consumo de batería y el comportamiento bajo presión de almacenamiento siguen pendientes.

## Prioridades propuestas para 2.2

1. Medir tiempo, temperatura y batería en iPhone físico y ajustar los presupuestos de búsqueda sin reducir el umbral de evidencia.
2. Validar los diagramas y las explicaciones con entrenadores y jugadores de varios niveles. Medir la transferencia a nuevas posiciones con oportunidades comparables.
3. Facilitar la revisión de coincidencias ambiguas de partidas antiguas sin mezclar sus comentarios ni sus fechas de repaso.
