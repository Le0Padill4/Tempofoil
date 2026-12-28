# Verificación de Tempofoil 1.3

## 1.0 RC2

En RC1 se reprodujeron los 7 fallos antes de corregirlos. Dos aperturas conservaban una única tarjeta, Qd1 recibía una continuación ficticia, el reintento generaba conflicto, el reloj perdía los 40 segundos y la pausa, Bc4 abría Nf6, una partida importada desde ambos jugadores perdía la segunda perspectiva y una partida solapada contaba para transferencia. Los casos están en test/rc2*, e2e/rc2* y test/transfer.test.ts. La prueba de navegador usa una partida sintética y Stockfish real.

La primera integración pasó 287 pruebas automáticas, 16 escenarios Chromium y 32 vistas a 390 px sin hallazgos del guion, incluida la [revisión](v13/rc2.png). Se repitieron las pruebas específicas tras endurecer la detección de etiquetas de tiempo incompatibles. El registro posterior al mate se corta también en la tira de jugadas y en la notación. La rama no altera el PGN. El retorno usa el historial de la pestaña. Cada 10 segundos activos y en pausa, cambio de vista u ocultación se intenta persistir el tiempo. Un cierre abrupto puede perder el intervalo aún pendiente.
