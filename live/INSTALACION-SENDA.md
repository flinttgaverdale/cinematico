# SendaHarmonic para Ableton Live 12 Suite

SENDAHARMONIC — GENERADOR PARA ABLETON LIVE 12 SUITE
====================================================
Archivo: Cinematico-Generator-Beta-0.2.4.amxd

INSTALACIÓN EN WINDOWS
1. Extrae el ZIP. No abras ni edites los scripts: están dentro del AMXD.
2. En Live, abre Preferencias > Library y localiza User Library.
3. Copia el AMXD a User Library/MIDI Tools/Max Generators.
   Crea estas carpetas si no existen.
4. Abre un proyecto de prueba, una pista MIDI con un instrumento virtual y
   un clip MIDI vacío de 3 compases en 4/4.
5. En el editor MIDI selecciona Generar (Generate) y el dispositivo.
6. Escribe Am F C G, pulsa Actualizar, selecciona intención y recorrido.
   Ver camino muestra los acordes; Aplicar escribe las notas.
7. Escucha el resultado y usa Ctrl+Z para deshacer.

IMPORTANTE
No arrastres el AMXD a la cadena de efectos: es una herramienta MIDI Generator.
No se requiere abrir Max ni instalar librerías JS adicionales.
El nombre interno Cinematico se conserva para no alterar el dispositivo congelado.
Comparte el motor armónico de la web; no reproduce la interfaz Senda 2,
la memoria visual contextual ni todas las funciones de la app.
Versión del dispositivo: 0.2.0-beta.4. Pruebas automáticas de archivo, paridad
del motor y 405 planes MIDI superadas. Falta aceptación real en Live/Windows.
Usa exclusivamente clips vacíos de 3 compases en 4/4 para esta primera prueba.
No se ha comprobado el tratamiento de notas existentes, selección parcial
ni otros compases en el host. Si falla, guarda la consola de Max y la versión
exacta de Live y Max. No sobreescribas una composición real.

Repositorio único:
https://github.com/flinttgaverdale/cinematico
Protocolo de aceptación:
https://github.com/flinttgaverdale/cinematico/blob/main/live/ACEPTACION.md
