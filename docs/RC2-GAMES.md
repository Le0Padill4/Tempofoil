# RC2 · Perspectivas y aplicación en partidas

## Defecto 6 · Una partida vista por dos jugadores

En RC1, importar la misma partida primero como blancas y luego como negras conservaba la primera perspectiva. El perfil de negras quedaba sin partida para entrenar. La conciliación de dos copias también fallaba.

El identificador de RC1, el PGN original, la secuencia legal y el análisis permanecen en un solo registro. Cada perspectiva identifica la plataforma y el color de un jugador del PGN. La vista activa ocupa los campos históricos. Las demás se conservan en `perspectives`, con un máximo de una por combinación de origen y color. Importar de nuevo, cambiar de perfil y conciliar dos copias seleccionan la perspectiva que coincide con la plataforma y el nombre. Se conservan los PGN locales y no se infiere que se haya importado la cuenta del rival por conocer su nombre.

La cola de análisis reconoce las asociaciones guardadas. Los resultados y ejercicios automáticos usan el turno de la perspectiva activa. Al cambiar de lado se reutiliza el análisis y se crean las tarjetas de sus propios errores verificables. Desvincular detiene la cola pública y conserva las partidas, tarjetas e historial. Al restaurar se comprueban la identidad, legalidad, unicidad y procedencia. Dos PGN distintos con la misma clave en dispositivos distintos requieren resolver el conflicto de sincronización. Dos registros con claves distintas siguen separados incluso si terminan en la misma posición.

## Defecto 7 · Orden temporal de la práctica

Una partida de 08:00 a 10:00 no demuestra que una lección terminada a las 09:00 se aplicara en esa partida. RC1 empleaba únicamente la hora final. Ahora se exige que el inicio conocido sea estrictamente posterior a una resolución correcta y que exista un final compatible dentro de la muestra. La comparación usa instantes absolutos. Una segunda práctica durante la partida no borra una práctica válida anterior. Se excluyen la partida de origen, objetivos incompatibles, horas iguales o contradictorias y marcas insuficientes.

- `startedAt` y `completedAt` tienen fuente independiente. `confidence` distingue hora declarada en PGN, dato del proveedor, desconocido y conflicto.
- `importedAt` identifica la primera importación conocida por perspectiva. `date` conserva la ordenación y la identidad de RC1. Ninguno de esos dos campos acredita una decisión.
- [Chess.com](https://www.chess.com/news/view/published-data-api) aporta la hora de fin y, cuando está disponible, la de inicio. [Lichess](https://github.com/lichess-org/api/blob/master/doc/specs/schemas/GameJson.yaml) separa creación y última jugada. `lastMoveAt` se conserva sin convertirlo en hora de finalización. Un reloj de cuenta atrás no aporta la hora absoluta de cada jugada.
- Un PGN puede declarar fecha y hora UTC o fecha, hora y desfase numérico explícito. Las zonas locales ambiguas, fechas incompletas o imposibles y horas contradictorias no generan evidencia. Las horas declaradas dependen de la exactitud del archivo.
- El informe muestra los motivos de exclusión y separa la muestra descriptiva de los encuentros atribuibles. Una coincidencia no demuestra causalidad.

Los perfiles anteriores se conservan. Una partida histórica sin inicio explícito sigue sin acreditar transferencia hasta obtener evidencia mediante una nueva importación. La migración comparte la copia de seguridad y el procedimiento de reversión de [RC2](RC2-MEMORY.md). No se cambia el esquema SQL.

## Pruebas locales

Antes del cambio, las tres reproducciones fallaron. Se añadió otra reproducción para horas de inicio incompatibles entre el PGN y el proveedor. Después pasaron 54 pruebas en siete archivos, TypeScript y tres pruebas de navegador contra una compilación local aislada. Los perfiles, respuestas de archivo y evaluaciones de prueba son sintéticos. No se utilizaron cuentas reales. Los registros locales están en `output/v13/games-*.log`.

```sh
npx vitest run test/{rc2-games,transfer,learner,import,providers,sync,platform}.test.ts
npm run typecheck
npm run build
npx playwright test e2e/rc2-games.spec.ts e2e/v06.spec.ts
```
