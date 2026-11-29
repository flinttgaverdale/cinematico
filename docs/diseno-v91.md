# Cinemático Studio · diseño v91

La revisión parte de `main` (`863630f`) y de la PR #31 (`0806b69`). La beta web y el APK se identifican como `0.2.0-beta.7`. El pie de la web identifica el diseño `v91` y el service worker carga el shell `cinematico-studio-v91`.

## Diseño y funcionamiento

- Crear reúne los cifrados sobre una superficie baja y presenta compositor y final de frase en paralelo cuando caben. Las tres ilustraciones originales se trazan con SVG local y se extienden por el fondo completo de las propuestas. La escucha y «Más» conservan su orden y su función.
- Mis acordes destaca los cifrados de las alternativas y usa menta para las notas comunes. Inspiración presenta una corona interactiva de doce sectores. Cada sector responde fuera del rótulo y la tónica activa muestra un contorno y un disco junto al estado accesible. El color sigue la posición del sector en la corona y es independiente de la intención musical.
- Herramientas conserva los paneles y los datos. Las trayectorias de voces se distinguen por color y forma. Los giros armónicos y los destinos tonales conservan sus explicaciones desplegables.

## Comprobación

Ejecutar el flujo `reliability.yml` con Node 22. La prueba `tests/responsive-layout.cjs` verifica una primera propuesta dentro de los 600 px CSS a 390 y 412 px, los valores largos de los selectores, los objetivos de 48 px, la ausencia de recorte horizontal y la activación de cada sector por teclado o puntero. Los gráficos que requieren desplazamiento interno conservan su área desplazable.

La comparación en Chromium utiliza el mismo contenido musical antes y después. La aproximación al Pixel 9a usa 412 × 915 px CSS con DPR 2,625 e insets simulados. El APK mantiene el identificador de la beta 0.2 y usa `versionCode` 7.

## Actualización y reversión

Para refrescar la PWA instalada, abrir [Actualizar Cinemático Studio](https://flinttgaverdale.github.io/cinematico/actualizar.html) y comprobar «Diseño v91» al pie. La página de actualización activa el shell completo cuando termina su precarga.

Si hace falta restaurar la interfaz previa, revertir el merge de la PR #31 y asignar al shell restaurado un identificador de caché nuevo. Conservar las betas Android ya distribuidas. Una APK restaurada y actualizable debe conservar el certificado y usar un código de versión superior.
