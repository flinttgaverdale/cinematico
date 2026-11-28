# Studio Compact · color y márgenes

La revisión parte de `f94c544` e integra el trabajo visual y las comprobaciones de la [PR #27](https://github.com/flinttgaverdale/cinematico/pull/27). La web y Android identifican esta entrega como `0.2.0-beta.5`. El service worker usa la caché `v80`.

## Jerarquía visual

- Ámbar para intención y emoción. La opción seleccionada combina una superficie tintada, una línea y el estado accesible del control.
- Lavanda para el compositor y su referencia. Se aplica a la fila del selector, a Inspiración y a las cabeceras de referencia.
- Salvia para los resultados y su reproducción. Una superficie breve señala el comienzo de las propuestas. El cifrado se mantiene en marfil y con más peso que las explicaciones.
- Azul para análisis y herramientas. En Estudio avanzado señala el área seleccionada, el acorde en estudio, la tónica del círculo y las cabeceras de análisis.
- Naranja para los detalles de identidad y navegación principal. Se conservan las etiquetas, los estados programáticos y los indicadores de foco.

## Márgenes y Android

La web aplica una separación de 22 px arriba, 28 px abajo y 20–26 px a los lados en móvil. La envolvente suma una vez las áreas seguras que expone el navegador. La página de actualización usa la misma regla. La PWA permite rotación.

A partir de Android 11, la actividad deja un único contenedor a cargo de las barras, el recorte y el teclado. El contenedor toma la unión de los insets y ajusta los límites del WebView. Android 8 a 10 conservan el ajuste de la ventana y `adjustResize`. Los márgenes de composición siguen en la web. El empaquetado conserva el identificador `io.github.flinttgaverdale.cinematico.beta02` de la beta distribuida.

## Validación y reversión

- Las regresiones de Node 22 incluyen la conservación del bajo y las extensiones MIDI. El flujo de Chromium cubre el piano, la caché, la actualización de la PWA y 15 configuraciones responsive. La prueba de áreas seguras usa también valores no nulos en vertical y horizontal, en la app y en la página de actualización.
- La comparación visual usa las mismas progresiones y selecciones antes y después en once configuraciones de Chromium. En 32 estados, axe no detectó infracciones. Se comprobaron directamente también los colores semánticos y el contraste de los textos SVG.
- El APK se firma con el certificado de la publicación anterior. Se comprueban la firma, el código superior de versión, la alineación y la igualdad de los 15 activos incluidos respecto al código de la web. El Pixel 9a físico queda pendiente.
- Para revertir la web, se puede partir de `f94c544` y publicar una revisión con un identificador de caché nuevo. Una actualización correctiva de Android requiere la misma firma y un código de versión superior al instalado.
