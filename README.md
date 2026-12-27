# Tempofoil

[![Verificación](https://github.com/Le0Padill4/Tempofoil/actions/workflows/verify.yml/badge.svg)](https://github.com/Le0Padill4/Tempofoil/actions/workflows/verify.yml)

Aprende aperturas, revisa partidas terminadas y vuelve a jugar las posiciones que te costaron puntos. El tablero, la evaluación de Stockfish y los repasos funcionan en tu dispositivo. Puedes entrenar como invitado, en español o inglés, sin suscripción ni claves privadas.

[Galería y pruebas](docs/platform/README.md) · [Catálogo](docs/eco.md) · [Motor](docs/engine.md) · [Arquitectura](docs/architecture.md) · [Datos públicos y PGN](docs/providers.md)

![Revisión de una partida de demostración con tablero, gráfico y alternativa](docs/platform/after/1440-analysis.png)

## Ejecutar desde el código fuente

Instala Node.js 24 con npm y Git. El entorno de referencia usa Node 24.14.0.

```sh
git clone https://github.com/Le0Padill4/Tempofoil.git
cd Tempofoil
npm ci
npm run build
npm start
```

Abre [Tempofoil en tu navegador](http://127.0.0.1:4173/). Usa Ctrl+C para cerrar el servidor. El primer arranque crea la base SQLite en `data/`. Node puede mostrar un aviso sobre el módulo experimental SQLite. El enlace local funciona en el equipo que ejecuta el servidor. El repositorio publica código fuente y no incluye un sitio de producción.

### Primer recorrido

1. Indica tu ritmo y Elo o elige **No sé mi Elo**. Puedes cambiar el idioma en esta pantalla.
2. Introduce un usuario público de Chess.com, carga un PGN de partidas terminadas o entra como invitado. Para explorar datos de ejemplo entra en **Partidas → Cargar demo**.
3. Si importas partidas, deja la pestaña abierta para ver el avance del análisis local. Puedes pausar, reanudar o abrir una partida. Espera a que termine el guardado antes de cerrar la pestaña.
4. En **Tendencias**, compara lo que juegas con lo que te juegan. Elige color, variantes y tiempo de práctica. En **Aperturas** busca `B12` o `1.e4 c6 2.d4 d5 3.e5` y prueba una lección, memoria o una decisión sobre el tablero.
5. Abre una partida analizada. Selecciona una categoría en **Resumen** o toca un punto del gráfico. En **Revisión** intenta corregir el error y guárdalo. Usa **Análisis** para comparar alternativas sin alterar la partida.
6. Vuelve a **Hoy** para el repaso espaciado. Los aciertos sin ayuda en ejercicios nuevos o vencidos suman XP. Puedes repetir tantas veces como quieras.

Toca origen y destino o arrastra la pieza. Con teclado, usa las flechas para elegir casilla y Entrar o Espacio para confirmar. El panel de análisis admite flechas, giro y reproducción. En Ajustes puedes elegir tema, paleta de tablero, contraste y sonido.

## Datos, motor y límites

- El [índice de Lichess](docs/eco.md) conserva las cinco tablas oficiales, las secuencias exactas y el grafo de transposiciones. El [informe por fila](docs/catalog-coverage.json) y la [auditoría independiente](docs/platform/independent-catalog.md) permiten verificar la cobertura.
- Las explicaciones bilingües se construyen con reglas de posición, jugadas legales y evidencia del motor. Los nombres históricos no garantizan que una jugada sea buena. Los ejercicios con errores comprobados enseñan una corrección.
- Se importa el historial público con la [API publicada de Chess.com](https://www.chess.com/news/view/published-data-api). También se admite Lichess. El nombre público no autentica la identidad. No se piden contraseñas de esos servicios. No hay credenciales OAuth preconfiguradas.
- Stockfish 19 Lite analiza ambos colores de hasta 100 partidas recientes por lote. Se puede volver a analizar con mayor profundidad. Las once clasificaciones y la precisión son cálculos propios. Una búsqueda sin evidencia suficiente queda sin clasificar. Usa la aplicación únicamente para estudio y partidas terminadas.
- El perfil se guarda en IndexedDB. La cuenta local opcional de Tempofoil permite transferir una copia explícita al servidor. [Copias, conflictos y borrado](docs/backend.md). Antes de cambiar de navegador o borrar datos, exporta tu perfil desde Ajustes. Los perfiles y las partidas personales quedan fuera del repositorio.
- Para entrenar sin conexión, abre la compilación una vez con red y deja que se instale la caché. Haz un análisis para guardar el motor. La disponibilidad de instalación como PWA y la retención de datos dependen del navegador.

## Desarrollo y pruebas

`npm ci` instala también las dependencias de desarrollo. El paso `postinstall` prepara Stockfish y sus avisos. Mantén el servidor de `npm start` en marcha y ejecuta `npm run dev` en otra terminal para usar Vite con recarga. Para la PWA usa la compilación de producción.

No hacen falta variables de entorno. [La plantilla](.env.example) documenta las opciones. Por ejemplo, `PORT=4180 DATA_DIR=./output/profile npm start` permite una prueba aislada en un sistema POSIX. `npm run migrate` crea o verifica el [esquema](server/schema.sql). `npm run seed` genera una copia de demostración en `output/`. No se sobreescribe el perfil del navegador.

```sh
npx playwright install chromium webkit
npm run check
npm run catalog:check
node scripts/independent-catalog.mjs
npm run qa
npm audit --audit-level=high
```

En Linux, Playwright puede necesitar `npx playwright install --with-deps chromium webkit`. La [integración continua](.github/workflows/verify.yml) ejecuta estas verificaciones en ramas y solicitudes de cambio. Las pruebas de servicios externos son voluntarias. La [guía de verificación](docs/platform/README.md) detalla las ejecuciones reales y las simuladas.

## Documentación y atribución

- [Capas y persistencia](docs/architecture.md), [repertorios](docs/repertoire.md), [operación local](docs/operations.md) y [actualización o reversión del catálogo](docs/eco.md).
- [Investigación comparativa](docs/platform/research.md) y [registro de implementación](docs/platform/checklist.md). Los documentos de diseño inicial y aceptación anterior se conservan como antecedentes.
- [Licencias y atribuciones](docs/licenses.md), [avisos de dependencias](docs/notices/dependencies.txt), [GPLv3 del motor](docs/notices/Stockfish-GPL-3.0.txt) y [fuentes correspondientes con red NNUE](scripts/engine-source.tar.gz). El repositorio público no concede por sí mismo una licencia adicional sobre el código original.
