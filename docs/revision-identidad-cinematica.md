# Revisión artística de Cinemático Studio

La revisión parte de la PR #29, en el commit `e2308c8`. Mantiene la marca gráfica y la paleta cálida de la rama. La imagen mencionada como referencia principal no estuvo disponible en el entorno de trabajo. La comparación con esa imagen queda pendiente de la revisión artística.

## Decisiones de diseño

- **Crear** da más presencia al cifrado y concentra intención, referencia y acción junto al editor en escritorio. En teléfonos, los controles mantienen el orden de composición. Los cuatro botones de intención caben en una fila cuando hay espacio y se redistribuyen al ampliar el texto.
- **Propuestas** distingue continuidad, transformación y contraste con tres ilustraciones SVG originales. La escucha y «Más» conservan su posición. En móvil, el arte ocupa un área propia y deja libre el ancho del cifrado cuando la columna se estrecha.
- **Mis acordes, Inspiración y Herramientas** usan las mismas superficies, retícula y navegación. Los iconos ayudan a distinguir las áreas junto a sus etiquetas. La selección de tonalidad, los gráficos, los análisis y la reproducción mantienen sus controles y datos.
- El fondo sigue siendo oscuro. Manrope organiza los encabezados, Inter mantiene legibles la interfaz y el cifrado, e IBM Plex Mono conserva su función técnica. Las tres familias se sirven localmente.

## Revisión de la propuesta

Las capturas comparativas usan `Am F C G` con James Horner en Crear y `Dbmaj7#11 Ab7/Gb Dbadd9 Bb7` en Mis acordes. Se incluyeron las vistas de detalle de alternativas, notas comunes, conducción de voces, transformación y destinos tonales.

La comprobación de Chromium abarca 320–430 píxeles CSS, tableta, escritorio, orientación horizontal y texto al 125 % y 150 %. Una configuración de 412 × 915 píxeles CSS, DPR 2,625 y márgenes del sistema simulados aproxima las condiciones visuales de un Pixel 9a. La validación en Android WebView y en el teléfono físico queda pendiente.

`node tests/responsive-layout.cjs` comprueba la separación entre arte y cifrado, la relación de cada ilustración con su tipo de propuesta, los objetivos táctiles y la ausencia de desbordamiento de página. Se mantienen las comprobaciones de audio, motor, MIDI y PWA del flujo `reliability.yml`.

La caché del shell de la rama pasa de `v84` a `v85` para cargar los recursos visuales revisados. La PR queda para revisión antes de publicar.
