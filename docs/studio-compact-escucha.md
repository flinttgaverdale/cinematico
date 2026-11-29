# Studio Compact · acordes y escucha

La beta 0.2.0-beta.6 parte de la [PR #28](https://github.com/flinttgaverdale/cinematico/pull/28) en `363ece6`. Se conserva el aspecto Studio Compact, el código del motor y la reproducción de piano. La web registra el service worker y la caché con el identificador 83.

## Recorrido de composición

- En Crear, la propuesta muestra el cifrado y una acción de escucha. «Más» reúne la continuación sola, el piano interpretado, el paso a Estudio y las explicaciones. Cerrar «Más» detiene una reproducción que quedaría oculta.
- En Mis acordes, la lista de alternativas aparece justo después de la progresión. Los recuentos, las relaciones tonales y los detalles están disponibles bajo demanda. El foco permanece en el acorde o el selector al cambiar la comparación.
- En Inspiración, cada camino se presenta por sus acordes y la escucha. Los nombres de las transformaciones, las fuentes y los tiempos de comparación están en «Más».
- En Herramientas, «Cambiar un acorde» muestra los dos cifrados y qué notas permanecen. «Explorar tonalidades» conserva los destinos y deja las explicaciones y cadencias en el desplegable correspondiente.

## Verificación

El recorrido de Chromium usa `Am F C G`, escucha la progresión original, compara las propuestas con y sin un compositor y comprueba que se conservan los acordes al volver a Crear. Se revisan también extensiones e inversiones con `Cmaj7#11 F#m/C# DmMaj7 G7/B` y `Dbmaj7#11 Ab7/Gb Dbadd9 Bb7`.

Las pruebas se ejecutan con Node 22 y Playwright mediante los comandos de `.github/workflows/reliability.yml`. La matriz incluye áreas seguras simuladas, orientación horizontal y texto ampliado al 125 % y al 150 %. La verificación del piano incluye arranque, parada, cambio de propuesta y render de Web Audio.

El APK de distribución usa el identificador `io.github.flinttgaverdale.cinematico.beta02` y código de versión 6. El teclado, la rotación y la nitidez en un Pixel 9a físico requieren validación en ese dispositivo. Para revertir la web, parte de `45a1617` y usa un identificador de caché nuevo. Para corregir una instalación Android, conserva el certificado y usa un código de versión superior.
