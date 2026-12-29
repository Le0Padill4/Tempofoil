# Propuesta de revisión local

**Título sugerido** · Tempofoil 1.8 RC1 · Continuidad del entrenamiento, Academia, repertorios y comunidad opcional

Origen `feature/leonardo-app-v14-v18`. Base compartida propuesta `dev/tempofoil-v1` una vez que ambos responsables vuelvan a comprobar sus revisiones. La rama remota seguía en `9a37af0`. La comparación acumulada incluye once cambios locales anteriores hasta `2b8525f`. Para aislar este encargo, revisar desde la referencia local `d164de0`. La [solicitud histórica 1](https://github.com/Le0Padill4/Tempofoil/pull/1) no se modificó.

## Qué revisar

1. Comprobar el alta interrumpida, las sesiones aparcadas y el momento en que empieza el reloj. Revisar que los saltos conserven el intento y los puntos correctos.
2. En una partida terminada comparar la decisión registrada con una variante hipotética. Revisar los accesos a la mejor jugada y el reintento a ciegas.
3. Exportar e importar las dos rutas de la Caro-Kann. Revisar el grafo, la preparación y el aislamiento de la simulación.
4. Reabrir una actividad de Academia sin conexión y comprobar la pista. Validar el [contrato](LEARNING-ENGINE-CONSUMER-CONTRACT.md) y las condiciones de visibilidad con Soaks. Revisar especialmente el filtrado de referencias a ejercicios aparcados en `application/learner.ts`.
5. Verificar la [migración SQLite](V18-MIGRATION.md), el cambio de cuenta en varias pestañas y la revocación de una copia pública. En servidor sin política deben permanecer inactivos los retos puntuados.

## Evidencia y retirada

- Código validado en `9cbf5dc5e985e31e0c45188f6518b0379096f080`. [Informe de entrega](V18-DELIVERY.md) y [comparación visual](v18/README.md).
- Comparar las revisiones remotas, verificar de nuevo cualquier interfaz compartida y repetir las pruebas de contratos antes de una integración conjunta. El resumen de [responsabilidades](COLLABORATION.md) identifica las rutas reservadas.
- Para retirar, detener el servicio, recuperar el respaldo compatible en otro directorio y probar con la versión que lo generó. Los datos del navegador se exportan por separado. Evitar reactivar contenidos revocados al recuperar una copia antigua.

La solicitud está preparada como documento. No se publicaron ramas, solicitudes nuevas, mensajes ni despliegues. La habilitación de competiciones reales exige un proveedor aprobado por su responsable.
