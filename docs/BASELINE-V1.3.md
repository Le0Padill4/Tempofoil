# Línea base de la revisión 1.3

El PR #1 estaba abierto y el último commit público de dev/tempofoil-v1 era 1f8d551985879954fdf9a52f12ef98ef70e0b408. Los dos controles previos habían pasado. Main seguía en a8edf86778b73fa4f996e2333a25a073488322ff. El árbol de desarrollo estaba limpio. No se utiliza la copia de trabajo antigua con 118 entradas locales.

La referencia se ejecutó en un clon anónimo aislado, Node 24, instalación npm ci. Se conservan React, TypeScript, Vite, chess.js, FSRS, Stockfish 19 Lite, IndexedDB y servidor opcional con SQLite. El modo dispositivo es estático y lleva el adaptador de archivos públicos. El flujo verify.yml comprueba formato, tipos, pruebas, currículo y producción. El worker cachea la versión y el motor por separado.

RC1 pasó 272 pruebas estándar. La prueba de red es optativa. La entrada JS de Vite ocupó 243,58 kB, 79,02 kB con gzip. Se capturaron 128 estados en Chromium a 390, 768 y 1440 px y WebKit a 390 px, sin alertas del guion. Los defectos de semántica, tiempo y sincronización requieren pruebas adicionales.

Cinco TSV, 3.865 secuencias, 3.177 nombres, 149 familias, 500 códigos, 37.700 medias jugadas, 8.801 prefijos, 7.983 posiciones, 8.192 aristas y 7.710 combinaciones de color y secuencia. 37.700 pasos guiados, 37.700 de memoria y 15.026 de problemas. A 1200 Elo hay 6.834 preguntas distintas y 16 planes comparativos bilingües. El formador anterior distingue 67 prefijos específicos y 8.734 generados.
