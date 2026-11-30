# Mis acordes · revisión visual v93

La comparación parte del Diseño v92 en `a54ef9f`. El editor adopta la superficie cálida de Crear y reúne el cifrado con los botones existentes. La progresión seleccionable sigue manteniendo el foco al elegir otro acorde por teclado.

El acorde seleccionado preside el área de alternativas con sus notas y el selector de comparación. Las tarjetas reutilizan los SVG locales de Crear. El cifrado, el nombre desarrollado y las notas quedan por delante de la ilustración. Dos bandas distinguen las coincidencias con el original y con el siguiente acorde escrito. La primera frase de la explicación aparece en la tarjeta. Las advertencias y los datos de comparación se consultan en «Más».

La presentación usa las mismas alternativas, notas, explicaciones y orden que devuelve el motor. Se conservan los controles de notación, notas fijadas y análisis. La reproducción disponible en Crear e Inspiración mantiene sus controles y su implementación.

## Validación

- Comparar `Am F C G` y `Cmaj7#11 F#m/C# DmMaj7 G7/B` en Chromium a 390, 412 y 1440 px. Revisar «Buscar contraste» con un detalle abierto. La matriz incluye 320 px, tableta, texto al 150 % e insets simulados.
- Ejecutar la suite `reliability.yml`. La regresión responsive comprueba los cifrados y su orden, los colores, las ilustraciones fuera del árbol accesible y la conservación del foco del selector al cambiar el método de comparación.
- Comprobar colores forzados con la navegación y un acorde seleccionados. Las etiquetas activas usan el par de colores del sistema para conservar el contraste.
- Activar el shell `v93` desde `actualizar.html` sobre `v92`, recargar sin red y abrir las alternativas con su arte SVG.
