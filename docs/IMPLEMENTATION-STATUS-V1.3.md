# Matriz de requisitos de Tempofoil 1.3

VERIFIED se refiere exclusivamente al alcance probado que figura en cada fila. Los recorridos, mediciones y repeticiones están en [QA](QA-REPORT-V1.3.md). Las pruebas externas pendientes se muestran por separado. Los documentos anteriores de RC1 se conservan como antecedentes.

| Requisito | Estado | Implementación, evidencia y límites |
|---|---|---|
|Base e investigación|VERIFIED|[Clon y auditoría](BASELINE-V1.3.md), [recorridos y documentación](PRODUCT-RESEARCH.md). Acceso limitado en algunos productos.|
|RC2 · 1|VERIFIED|[Clave FSRS](RC2-MEMORY.md), test/rc2-memory.test.mjs. Separar e4 y d4, conservar táctica equivalente.|
|RC2 · 2|VERIFIED|[Acta y cálculo](QA-RC2-INDEPENDENT.md), e2e/rc2.spec.ts. Dd1 termina la partida registrada.|
|RC2 · 3|VERIFIED|Combinación de reintentos en test/rc2-memory.test.mjs, sin duplicar XP. Los conflictos reales siguen explícitos.|
|RC2 · 4|VERIFIED|Enlace a Ac4 y retorno en e2e/rc2.spec.ts.|
|RC2 · 5|VERIFIED|Reloj activo y pausa en e2e/rc2.spec.ts. Pérdida posible desde el último guardado si el proceso muere.|
|RC2 · 6|VERIFIED|[Perspectivas](RC2-GAMES.md), test/rc2-games.test.ts y e2e/linked-profiles.spec.ts.|
|RC2 · 7|VERIFIED|test/transfer.test.ts. Solo inicios posteriores comprobados, sin inventar horas.|
|1.0 · persistencia y recuperación|VERIFIED|[Actualización de RC1](QA-V13-REVIEW.md), backup, v08-storage, stable y pwa-update, pruebas locales de recarga y desconexión.|
|1.0 · distribución y arquitectura|VERIFIED|scripts/verify-release.mjs comprueba avisos, PWA, límites de capas y huellas de Stockfish.|
|1.1 · 10.1 y 10.2|VERIFIED|[Guías y ocho niveles](DOSSIERS.md), scripts/verify-dossiers.mjs. Revisión automática por secuencia e idioma.|
|1.1 · 10.3 y 10.4|VERIFIED|[Taller](WORKSHOP.md), branches, v11-contrast, workshop y verify-opening-feedback. No todas las posiciones tienen una táctica forzada.|
|1.1 · 10.5|VERIFIED|[Entrenador](PERSONAL-COACH.md), personal-coach. Prioridades condicionadas a la muestra.|
|1.2 · 11.1 a 11.3|VERIFIED|[Ruta, examen, logros y objetivos](LEARNING-PATH.md), path y v12-path. No demuestra eficacia pedagógica longitudinal.|
|1.2 · 11.4|VERIFIED|[Problemas personales](PERSONAL-TACTICS.md), pruebas de secuencias y partidas terminadas. Depende de análisis suficiente.|
|1.2 · 11.5|VERIFIED|[Modelo de rival](LEARNING-MODEL.md), v07-opponent, observed-openings. Sin equivalencia con Elo humano.|
|1.2 · 11.6 a 11.8|VERIFIED|[Sistema visual](DESIGN-SYSTEM.md), board, verify-design y v1-visual. Cobertura automatizada y visual por muestreo.|
|1.3 · 12.1, perfiles e importación|VERIFIED|[Dos plataformas](QA-V13-DATA.md), linked-profiles y v1-journey. Archivos controlados, PGN local.|
|1.3 · OAuth Lichess|IMPLEMENTED|[PKCE y revocación](ARCHITECTURE-DECISIONS.md), test/lichess-connect.test.mjs. Adaptador probado sin proveedor real.|
|1.3 · OAuth Chess.com y validación con proveedores reales|BLOCKED BY EXTERNAL DEPENDENCY|Faltan aprobación, configuración HTTPS y cuentas autorizadas. Entrada pública y PGN disponibles.|
|1.3 · 12.2|VERIFIED|[Sincronización](AUTOMATIC-SYNC.md), auto-sync y backup. SQLite local, dos navegadores, sincronización con app visible.|
|1.3 · 12.3 y 12.4|VERIFIED|[Rival y explorador](PREPARATION-EXPLORER.md), observed-openings y explorer-server. Estadísticas remotas con respuestas simuladas.|
|1.3 · 12.5|VERIFIED|[Historial 7/30/90](QA-V13-DATA.md), test/trends.test.ts y demo-and-trends. Los datos sin fechas se excluyen de los períodos.|
|1.3 · 12.6|VERIFIED|[Compartir](REPERTOIRE-SHARING.md), shares y share.spec.ts. La revocación no borra copias exportadas.|
|Motor y reglas|VERIFIED|[Metodología](engine.md), pruebas engine, board, rc2 y scripts/independent-catalog.mjs. La legalidad no implica optimalidad.|
|Rendimiento, accesibilidad y demo|VERIFIED|[Muestras de laboratorio](QA-REPORT-V1.3.md) y [ocho perfiles](QA-V13-REVIEW.md). Sin certificación de conformidad.|
|iPhone real, lectores físicos, batería y métricas de campo|BLOCKED BY EXTERNAL DEPENDENCY|Requieren dispositivos y tráfico autorizado.|
|Producción y publicación de versión oficial|DEFERRED WITH DOCUMENTED JUSTIFICATION|Alcance de la entrega limitado al [PR 1](https://github.com/Le0Padill4/Tempofoil/pull/1). No mezclar con main.|
