# Tempofoil en el navegador

Capturas de la versión 1.8.0-rc.1 en la base 88a0cb2 y de la edición personal local. Los pares usan WebKit a 390 × 844 en español, con datos de prueba. Las pantallas se capturaron en el navegador. El equipo de prueba no incluía un iPhone físico.

| Antes | Edición personal |
|---|---|
| ![Biblioteca anterior](images/before-openings.png) | ![Biblioteca con acceso a la Academia y a las descargas](images/after-openings.png) |
| ![Londres breve](images/before-openings-london.png) | ![Londres con acceso al medio juego](images/after-openings-london.png) |
| ![Temario anterior](images/before-academy.png) | ![Nivel, tarea y requisito de cada materia](images/after-academy.png) |
| ![Revisión anterior](images/before-review.png) | ![Mismo PGN con alternativas y profundidad](images/after-review.png) |
| ![Progreso con comunidad e hitos](images/before-progress.png) | ![Progreso centrado en el repaso](images/after-progress.png) |

La revisión usa la misma partida sintética en ambos casos. Tras 1.e4 e5 2.Ac4 Cc6 3.Dh5 Cf6 se registró 4.Dd1. Se observa la posición anterior, desde la que es posible encontrar el mate en f7. La salida de Stockfish procede de la ejecución local.

## La lección larga

| Desde la posición inicial | Preparación del centro en la cuarta jugada |
|---|---|
| ![Explicación de 1.e4](images/italiana-390.png) | ![Explicación de 4.c3](images/italiana-c3.png) |

[320 × 568](images/italiana-320.png) · [390 × 844](images/italiana-390.png) · [430 × 932](images/italiana-430.png) · [844 × 390](images/italiana-844.png) · [768 × 1024](images/italiana-768.png) · [1440 × 900](images/italiana-1440.png)

![Clase completa en Chromium de escritorio](images/italiana-1440.png)

## Reproducción

Cada recorrido general abre la bienvenida, biblioteca, Londres, Academia, partidas y progreso en seis tamaños y dos navegadores. La versión personal añade la apertura italiana extendida. El total es de 72 capturas de referencia y 84 de la edición personal. Las 12 aperturas de la lección larga mostraron 64 casillas y no se registró desbordamiento horizontal. El informe guarda la medida de cada visita. Los tiempos de este recorrido incluyen esperas para estabilizar la vista. Para comparar velocidad utiliza las [mediciones independientes](../PERSONAL-PERFORMANCE.md).

Desde el directorio raíz, con las dependencias, los navegadores y la compilación ya preparados, se pueden tomar nuevas capturas en una carpeta separada.

```sh
node scripts/personal-screens.mjs comparison dist
node scripts/learning-visual.mjs dist v14
node scripts/v14-visual.mjs
```

Para reproducir la comparación histórica, compila la base 88a0cb2 en una copia separada. Desde la edición nueva, ejecuta `node scripts/personal-screens.mjs before /ruta/a/la/base/dist`. La salida va a `output/personal/before-screens`. Los recorridos específicos de revisión y de enseñanza también se prueban en `e2e/personal-review.spec.ts` y `e2e/deep-study.spec.ts`.
