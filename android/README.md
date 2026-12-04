# SendaHarmonic para Android

[Descarga el APK oficial](https://github.com/flinttgaverdale/cinematico/releases/download/v0.2.0/SendaHarmonic-0.2.0.apk) y ábrelo desde Descargas. Android 8 o posterior. Si ya tienes la beta.9 de distribución, instala el APK sobre ella. Android conserva los datos de la instalación existente.

La versión 0.2.0 usa el código 11, el identificador `io.github.flinttgaverdale.cinematico.beta02` y el certificado de distribución anterior. La actualización de la PWA se realiza por separado desde la [página de actualización](https://flinttgaverdale.github.io/cinematico/actualizar.html). La primera beta de depuración tenía una identidad distinta y pertenece al historial.

## Compilación y comprobación

Desde `android/`, ejecuta `gradle :app:assembleRelease --no-daemon` con JDK 17 y Android SDK 35. Gradle empaqueta la web de este repositorio con las fuentes y licencias locales. El workflow `android-apk.yml` valida en PR el arranque offline, las propuestas, el piano y la recuperación del proceso de renderizado. Su ejecución manual en `main` genera un candidato firmado con certificado y checksum verificables.

Verifica la actualización de dos entregas firmadas con `python3 android/verify_upgrade.py anterior.apk nuevo.apk --sdk SDK`. Añade `--serial SERIE --interactive` para instalar ambas en un teléfono de prueba que aún no tenga el paquete. Conserva el identificador y la firma en futuras publicaciones. Incrementa el código de versión en `app/build.gradle`.

El piano y el motor funcionan en el WebView sin permisos de Internet. Si Android System WebView interrumpe el renderizado, aparece «Volver a intentar» y se crea un WebView nuevo sobre el mismo origen y almacenamiento. Si el proveedor del sistema falta o está deshabilitado, la aplicación muestra una indicación para habilitarlo o actualizarlo.
