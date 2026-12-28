# Ejecución y controles

1. Congelar la línea base pública. Comparar con archivos locales, ejecutar npm ci, npm run check y node test/performance.mjs y capturar vistas con datos sintéticos.
2. Para cada fila de ROADMAP-V1, reproducir el fallo, escribir pruebas de contrato, modificar primero el dominio, después los adaptadores y por último las vistas. Separar los cambios por versión. Registrar riesgos y revisión independiente.
3. Ejecutar npm run check, npm run catalog:check, npm run coach:check, node scripts/independent-catalog.mjs, node scripts/verify-opening-feedback.mjs, npm run qa y npm audit --audit-level=high. Verificar el contrato de despliegue con la compilación móvil.
4. Revisar el intervalo Git, activos, avisos y secretos. Publicar solo la rama de desarrollo. Comprobar instalación sin credenciales y estado de Actions. La promoción de producción queda fuera del candidato.
