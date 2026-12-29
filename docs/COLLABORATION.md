# Responsabilidades e integración

La rama de trabajo local es `feature/leonardo-app-v14-v18`, derivada del punto de control `d164de0`. Incluye los avances de 1.4 RC1 (`2b8525f`). El borrador [#1](https://github.com/Le0Padill4/Tempofoil/pull/1) apunta a `dev/tempofoil-v1`, no contiene este trabajo. Antes de intervenir sólo figuraban en origin `main` (a8edf86) y `dev/tempofoil-v1` (9a37af0), con los dos últimos trabajos de CI verdes para este último. No había rama, contribuciones ni guía CODEX-INTEGRATION de Soaks en este checkout. La rama esperada es `feature/soaks-learning-engine`. Verificar de nuevo antes de combinar.

| Responsable | Límites | Verificación |
|---|---|---|
| Leonardo | App, UI y accesibilidad, proveedor de partidas, reconocimiento, Stockfish, estadísticas de hechos, compatibilidad de perfiles, almacenamiento, PWA, cuentas y permisos, simulador, comunidad, operaciones | Compilar, migrar, probar flujos en ambos motores de navegador y asegurar autorización en el servidor |
| Soaks | `src/{domain,application,infrastructure,content}/pedagogy/`, `test/pedagogy/`, `docs/learning-engine/`. Explicaciones, currículo, decisiones de aprendizaje, planificación, dominio, FSRS educativo, desafíos, evaluación y puntuación | Validar contenido y política, proporcionar versión y exportaciones públicas estables, pruebas de referencia |
| Integración | Adaptador de Leonardo en `src/{application,infrastructure}/integrations/learning-engine` y presentación en `src/ui/learning` | Acuerdo de contrato, posición legal, orientación de evaluación, errores, ausencias, cancelación y compatibilidad de versiones |

Preservar como compartidos dossier y derivados, coach-ideas, education, learning, personalCoach, openingFeedback, position-comparisons, personalTactics, middlegame, learner y learning-path. Los cambios locales preexistentes de 1.4 en teaching y sessionOutcomes se preservaron. En learner sólo se depuran referencias de sesiones aparcadas al desvincular partidas. El trabajo nuevo se conecta desde adaptadores. No hay motor educativo paralelo.

Antes de cada fase, comparar `git status -sb`, `git ls-remote --heads origin`, autores, solicitudes abiertas y rutas reservadas. Incorporar únicamente interfaces publicadas y revisadas en un commit aislado. No copiar ramas ajenas ni resolver solapamientos automáticamente. Los cambios en una interfaz requieren acuerdo, pruebas de consumidor y revisión por ambos responsables.

Ver [contrato](LEARNING-ENGINE-CONSUMER-CONTRACT.md) y [estado](LEONARDO-INTEGRATION-STATUS.md). No enviar datos personales ni respuestas correctas a servicios externos. Sin verificación educativa de confianza las competiciones clasificadas permanecen inactivas.
