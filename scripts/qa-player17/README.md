# Prueba aislada del reproductor de la Academia

Desde la raíz del proyecto con Node.js 24 o posterior:

```sh
npm ci
npx playwright install chromium webkit
node scripts/qa-player17/check.mjs
```

La prueba abre un servidor temporal en la interfaz local y usa perfiles de navegador desechables. Recorre los 14 tipos de ejercicio en Chromium (390 × 844) y WebKit (320 × 568) con entrada táctil. Comprueba pistas, alternativas y reintentos, demostración, respuesta automática, notación en español, ocultación de piezas, reconstrucción, guardado, reanudación y finalización. Guarda capturas en `output/qa-player17/`.

El proveedor sintético se monta solo en este documento de prueba y valida respuestas predeterminadas. Las comprobaciones cubren la interfaz y el contrato. La calidad del contenido educativo, el motor de Soaks y los dispositivos físicos requieren pruebas independientes.
