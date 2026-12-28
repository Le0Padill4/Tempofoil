# Tempofoil 1.4 · Control de ejecución

Base local y remota 9a37af0 en dev/tempofoil-v1. Cambio en dev/tempofoil-v1.4, sin publicación, despliegue ni fusión.

- [x] Auditar el producto, los PR y las pruebas de 1.3. Los dos trabajos del PR 1 estaban aprobados. Se conserva la copia independiente tempofoil con sus cambios.
- [x] Reproducir las deficiencias móviles y la agrupación errónea en Tendencias. [Mediciones](V14-PRODUCT-AUDIT.md).
- [x] Corregir la clave compartida de recurrencia y verificarla con 27 pruebas dirigidas. La prueba fallaba al mezclar Dd1 y De2. El parche mencionado no estaba en el proyecto ni en Descargas.
- [x] Simplificar navegación, inicio, importación y progresión. Los archivos mensuales desordenados perdían dos de las 64 decisiones de peón de rey. Prueba roja y verde con 102 originales y los 100 PGN esperados.
- [x] Verificar pistas, pedagogía, temas recurrentes y revisión. 31 series editoriales. Se validaron los 8.801 prefijos en ES y EN. Dos partidas distintas con Dd1 dan una repetición sin añadir jugadas del motor a la línea real.
- [x] Comprobar importación pública desde el navegador con 3 partidas por proveedor y un lote real de 100 de Chess.com con recarga. Se analizaron sus 6.726 medias jugadas en una sesión aislada, con 6.709 clasificaciones. Sin incluir los historiales en el repositorio.
- [ ] Contrastar las dos compilaciones, PWA, idiomas y el catálogo completo.
- [ ] Revisar capturas y cerrar pruebas independientes y documentación.
