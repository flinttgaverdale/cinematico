# Ritmo armónico en Crear

En una propuesta de Crear, abre **Más → Prueba otra forma de tocarlo** y elige un patrón. Los bloques se ensanchan o estrechan según el tiempo de cada acorde. El botón **Escuchar ritmo** reproduce los acordes sugeridos de esa tarjeta. Pulsa **Detener** o cierra la herramienta para parar.

| Opción | Experimento | Ejemplo con tres acordes |
| --- | --- | --- |
| Regular | Da el mismo tiempo a todos los acordes. | 2 · 2 · 2 pulsos |
| Impulso | Acorta cada acorde respecto al anterior. | 3 · 2 · 1 pulsos |
| Reposo | Cede parte del tiempo al último acorde. | 1,5 · 1,5 · 3 pulsos |

Un pulso dura un segundo, según la referencia de la escucha neutra. Las tres opciones duran dos pulsos por acorde en total y se adaptan a la longitud de cada propuesta. Con un solo acorde las tres opciones coinciden. Los valores fraccionarios pueden mostrarse redondeados. El gráfico y el audio usan los valores completos.

El reproductor obtiene las mismas notas, inversiones y bajos que **Continuación**. Después cambia únicamente el inicio y la duración de cada acorde. Los patrones se pueden elegir en silencio y sus ajustes duran hasta que se generan nuevas propuestas. Cambiar de patrón detiene su escucha si está en marcha. La escucha completa y el piano interpretado siguen disponibles con sus tiempos habituales.

## Base y decisiones

- La rama parte de `main` en `4ca3d16`, Diseño v94. Se revisaron las propuestas de ampliación del corpus musicológico en [#35](https://github.com/flinttgaverdale/cinematico/pull/35), ayuda modal en Crear en [#36](https://github.com/flinttgaverdale/cinematico/pull/36) y economía compositiva con memoria armónica en [#37](https://github.com/flinttgaverdale/cinematico/pull/37). Las tres siguen en sus ramas de revisión.
- La vista inicial de Crear mantiene su composición. Los estilos de la herramienta utilizan la tipografía y el acento de la tarjeta. Las opciones se pueden seleccionar mediante las flechas del teclado. El gráfico admite desplazamiento interno si el ancho o el tamaño de texto lo requieren.
- Los bloques ya hacen visible una decisión musical concreta. La dirección armónica sigue descrita en la tarjeta y el gráfico se limita a mostrar los tiempos. Se dejó fuera una segunda gráfica de trayectoria porque la información de acordes y tiempos, por sí sola, admite distintas lecturas de una frase.
- El cambio usa el reproductor web y el piano sintetizado existentes. El motor compartido, los perfiles de compositores y el dispositivo Max for Live conservan los archivos de `main`. La revisión de caché de esta rama es `cinematico-studio-v96` y el identificador de diseño visible sigue siendo v94.

## Validación

- La suite de fiabilidad pasó sus 41 comandos, incluida la prueba nueva `tests/harmonic-rhythm-browser.cjs`. Aplicada a `main`, la prueba detecta que falta el control dentro de «Más». En la rama se comprobaron planes de 1 a 11 acordes, duración total equivalente, anchos proporcionales, inversiones, bajos ajenos al acorde, conservación de frecuencias, parada manual, cambio de patrón, cierre y navegación.
- Se probó la actualización de una PWA instalada en un origen local desde la caché v94 a v96 y, después de cortar la red, se eligió un patrón y se inició y detuvo el piano. La suite también comprobó el manejo de un fallo de descarga HTTP 503 durante una actualización y el renderizado del piano a 44,1 y 48 kHz.
- Se revisaron capturas de Chromium con `Am – F – C – G` y James Horner en móvil y escritorio, incluidas vistas de 320 px y texto al 150 %. La vista inicial a 390 y 1440 px coincidió píxel a píxel con la referencia. La prueba de layout cubrió 15 configuraciones. Axe no detectó infracciones WCAG A/AA en el componente nuevo en tres tamaños. También se comprobó la selección por teclado y el modo de colores forzados.
- Android compiló con Gradle en modo offline. Se verificó la integridad del APK local y la coincidencia de sus 15 activos con la rama. Una compilación de depuración con identificador aislado se instaló y arrancó en el emulador Android 15. Los bloqueos de Quickstep y System UI en el emulador impidieron completar el flujo táctil. Quedan pendientes la comprobación en Android físico y la evaluación auditiva humana.
