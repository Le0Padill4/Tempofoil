# Interfaz de entrenamiento 1.4

**Una decisión en primer plano.** En Hoy el botón principal inicia o reanuda la actividad. Aprender reúne ruta, catálogo, repertorio, práctica, errores y taller. El explorador, preparación de rivales, finales y plan se agrupan bajo Más herramientas. Partidas concentra historial e informe. Progreso enlaza dominio, tendencias y aplicación. Se conservan las rutas anteriores, incluido `#today` para abrir el ejercicio directamente.

## Jerarquía y color

El tema Oliva añade variables a [los estilos compartidos](../src/ui/olive.css). Los perfiles con ajustes guardados conservan su paleta y tablero. El aspecto del sistema se sigue solo si se elige en Ajustes.

| Uso | Valores de partida |
| --- | --- |
| Fondo, panel, superficie secundaria y borde | `#1D201F` · `#292D2B` · `#353A37` · `#444B45` |
| Texto principal y secundario | `#F5F5EE` · `#B8C0B9` |
| Acción y texto sobre acción | `#A6D66D` · `#172411` |
| Tablero, selección y última jugada | `#F0E7CF` · `#799660` · `#F5D76E` · `#CDD968` |
| Marcas de movimiento legal | Centro traslúcido con contorno. Anillo en una captura. |

Manrope y DM Sans se sirven localmente. Se usan tamaños relativos y una escala de espaciado de 4 px. Las explicaciones priorizan una o dos ideas. Las acciones principales tienen al menos 44 px de alto en las vistas medidas. Las casillas se ajustan a un octavo del tablero y en pantallas pequeñas pueden ser menores. Los colores de evaluación se acompañan de iconos, texto y descripciones accesibles. Se puede usar contraste alto, aspecto claro, oscuro o del sistema. Los indicadores del motor y los recuentos comparten un registro.

## Interacción

- Al entrar en una lección se reduce la navegación móvil y se conserva la salida. La barra inferior respeta áreas seguras. En horizontal de poca altura la portada utiliza dos columnas compactas.
- Las piezas **Tempo** y **Club** son SVG originales en [pieceSet.tsx](../src/ui/pieceSet.tsx). Los componentes se registran en código y no admiten marcado remoto.
- La animación de desplazamiento dura 160 ms para la jugada propia y 230 ms para la respuesta. La captura se desvanece en su casilla real. El enroque mueve las dos piezas. Se cancela el arrastre al rotar y se respeta la preferencia de reducir movimiento.
- Sonido y vibración son opcionales. La vibración depende del navegador. La información se puede entender con ambos desactivados.
- El modo de solución diferencia lo sucedido en la partida de la línea hipotética. Al reintentar se ocultan el destino, la recomendación y las señales que la delatarían.

[Revisión visual](V14-VISUAL.md) · [Galería](v14/README.md) · [Resultados completos](V14-QA-REPORT.md)
