# Preparación de 1.8 RC1

- [x] Instalación limpia, compilaciones local y para dispositivo, integridad de recursos y licencias del motor
- [x] Recorridos de invitado, historial, eliminación y recuperación de cuenta, cambio entre pestañas y migraciones
- [x] Contratos de proveedor ausente y sintético, sin respuestas de prueba en producción
- [x] Verificación independiente y comparación móvil y de escritorio
- [x] Preparar [propuesta de PR](V18-PR.md) sin publicarla
- [ ] Revisar con Soaks los métodos reales, seguridad de pistas, evaluación educativa y política de concursos antes de habilitarlos
- [ ] Verificar Safari e instalación en iPhone y Android físicos, teclado virtual, segundo plano prolongado y presión de almacenamiento
- [ ] Para publicar, confirmar condiciones del proveedor, gestor de reportes, cuotas de servicio, HTTPS, copias protegidas y restauración supervisada
- [ ] Antes de combinar, revisar divergencias y verificar CI en el SHA publicado con autorización explícita

El acceso OAuth de Chess.com sigue condicionado a aprobación del proveedor. Las importaciones públicas y PGN funcionan de forma independiente.

## Lista histórica anterior

- [x] Comparar base pública, copia local y revisión de Lichess
- [x] Ejecutar y medir la versión anterior
- [x] Validar personalización y currículo sin perder datos
- [x] Verificar análisis, repertorio y transferencia
- [x] Probar continuidad, recuperación y acceso sin red
- [x] Inspeccionar pantallas y accesibilidad
- [x] Revisar licencias, secretos y dependencias
- [x] Verificar rama pública y clon limpio del primer candidato
- [ ] Confirmar el último SHA y los dos controles de Actions en la [solicitud #1](https://github.com/Le0Padill4/Tempofoil/pull/1)
- [ ] Decisión de publicación en producción por separado
