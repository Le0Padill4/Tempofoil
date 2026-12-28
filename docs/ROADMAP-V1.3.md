# Tempofoil · Ruta 1.3

Trabajar sobre dev/tempofoil-v1, PR [#1](https://github.com/Le0Padill4/Tempofoil/pull/1). Mantener main y producción separados. La fuente de datos de cada recomendación debe ser visible y la primera partida de prueba debe poder jugarse sin credenciales.

1. RC2. Reproducir los siete defectos con el código de RC1, añadir pruebas que fallen antes de corregirlos y comprobar migración de perfiles, revisiones y claves.
2. Base estable. Comprobar las dos compilaciones, seguridad, accesibilidad, actualización sin red, recuperación y teclado. Revisar Stockfish y sus licencias.
3. 1.1. Explicaciones por nivel, cursos con dossiers, decisiones fuera de la línea y entrenador local. Verificar legalidad, idiomas y cobertura.
4. 1.2. Ruta opcional de aprendizaje, dominio por evidencia, desafíos, práctica táctica, rival y diseño para dispositivos táctiles. Comprobar que no se infla la puntuación.
5. 1.3. Comparar partidas y rivales, explorar posiciones, compartir con consentimiento y sincronizar cuando hay servidor de cuentas. Verificar revocación, privacidad y uso local.
6. Repetir las pruebas y la inspección visual, revisar el intervalo Git, actualizar el PR y comprobar el SHA remoto y los dos trabajos de Actions.

Ver [estado](IMPLEMENTATION-STATUS-V1.3.md), [base](BASELINE-V1.3.md) y [pruebas](QA-REPORT-V1.3.md).

Los hitos locales se implementaron en orden. La [matriz](IMPLEMENTATION-STATUS-V1.3.md) enlaza las verificaciones. La rama de revisión sigue separada de producción. Las aprobaciones OAuth, la medición en dispositivos físicos y el despliegue en infraestructura persistente requieren validación externa.
