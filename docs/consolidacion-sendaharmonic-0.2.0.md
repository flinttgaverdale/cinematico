# Consolidación de SendaHarmonic 0.2.0

La base publicada era `cbcdb51021447747a59b62635c9d95aa92ae75e4`, Diseño v94 con ritmo armónico. Esta entrega adopta la portada y las cinco áreas revisadas en la PR #40. Mantiene el repo, la dirección `/cinematico/`, la identidad de instalación de la PWA, el almacenamiento `cinematico-workspace-v2`, y el identificador y certificado de distribución de Android.

## Resolución de PR pendientes

| PR | Resolución |
| --- | --- |
| [#26](https://github.com/flinttgaverdale/cinematico/pull/26), [#27](https://github.com/flinttgaverdale/cinematico/pull/27) | Sustituidas por la paleta semántica y las cinco áreas de SendaHarmonic. Los estados de selección y el foco siguen cubiertos por la matriz responsive. |
| [#35](https://github.com/flinttgaverdale/cinematico/pull/35) | Conservados el banco congelado, las evaluaciones y los resultados de armonía ampliada y modal. Los generadores se ejecutan como instrumentos de investigación desde `audit/`. |
| [#36](https://github.com/flinttgaverdale/cinematico/pull/36) | Conservado el expediente del asistente modal. La interfaz expone continuidad modal sobre sus rutas habituales mediante el motor común. El buscador modal independiente queda en su rama y en la investigación de la PR #35. |
| [#37](https://github.com/flinttgaverdale/cinematico/pull/37) | Conservados los estudios, corpus y controles sobre memoria, economía y operaciones de versión. Las métricas simbólicas quedan fuera de la selección de propuestas. |
| [#39](https://github.com/flinttgaverdale/cinematico/pull/39) | Sustituida la copia experimental de memoria por hechos verificables de la ruta elegida. Conservados el corpus de 200 casos y el documento de integración. Su CI había detenido la integración directa. |
| [#40](https://github.com/flinttgaverdale/cinematico/pull/40) | Base visual definitiva. Portada, componentes, colores, tipografía local y navegación preservados. |

## Funcionalidad integrada

Dentro de «Más», la memoria identifica una armonía anterior cuando coinciden fundamental, notas y bajo. La continuidad modal aparece si hay una sola lectura admisible con el bajo de ancla repetido y la propuesta conserva la colección y la nota característica. La escucha de un primer paso usa el original y el primer acorde de una propuesta existente, cuando retoma una armonía anterior o resuelve una expectativa contextual. Se ofrece como máximo una por análisis. Los once perfiles, el motor de búsqueda de rutas y el ritmo armónico conservan su implementación. El duplicado antiguo `preview/engine.js` se retiró y `/preview/` sigue llevando a la página de actualización.

El registro de Android mostró un fallo del proceso de renderizado de WebView 124 y su escalada a la actividad, que carecía de un controlador. La actividad elimina el WebView dañado antes de ofrecer el reintento en el mismo origen. El APK empaqueta los assets directamente desde la raíz con Gradle. Se conserva `io.github.flinttgaverdale.cinematico.beta02` y aumenta el código de versión a 11.

## Publicación y restauración

- La etiqueta `pre-sendaharmonic-2026-12-04` apunta al último `main` de Cinemático Studio. La entrega oficial `v0.2.0` apunta a la revisión aprobada de SendaHarmonic y contiene APK, checksum y metadata de compilación.
- Para volver atrás, restaura el contenido Web/PWA de esa etiqueta en un commit nuevo con un identificador de caché superior a v99. Conserva el mismo ámbito y almacenamiento. En Android se necesita recompilar el árbol restaurado con el mismo identificador y certificado y un código superior a 11 para permitir actualizar en sitio.
- `live/build_amxd.py --check` verifica el empaquetado y que el núcleo de Max proviene de `engine.js`. La compatibilidad comprobada es estructural y de simulación. La prueba interactiva en Ableton Live 12 y la escucha en un teléfono físico requieren a sus respectivos equipos.


## Ajustes de aceptación

Se corrige el entorno de la prueba Android que falló por ausencia de `adb` en PATH y ausencia del AVD `senda-ci`: se exportan las rutas del SDK, se define un directorio de AVD explícito, se selecciona un perfil de dispositivo no interactivo y se verifica su creación antes de arrancar. La prueba de arranque, audio y recuperación sigue siendo obligatoria; no se considera aprobada hasta un resultado verde.

Crear conserva las tres rutas, escucha completa y breve, ritmo, acceso al análisis y piano interpretado. Se eliminan las justificaciones genéricas, los bloques de gestos y desarrollo de frase y la explicación estilística de cada propuesta. Permanecen solo los hechos contextuales de memoria/modalidad y la atribución breve de fuentes. En Mis acordes se eliminan párrafos redundantes sin perder las notas, coincidencias, hipótesis tonales y detalles técnicos. La caché se incrementa a v99. El motor y los archivos Max no se modifican.

La ejecución del 4 de diciembre confirmó portada, edición, propuestas y Web Audio offline en Android 15 emulado. La inyección de fallo por CDP `Page.crash` no produjo una recuperación verificable. Se sustituye por la API nativa de terminación del renderizador, accesible exclusivamente en la variante depurable y Android 10 o superior. Se exige el callback real, la supervivencia de la actividad, el botón de reintento, un nuevo destino WebView y la conservación del espacio. El test de navegador ahora comprueba los títulos visibles de las tres rutas en vez de las explicaciones retiradas. Pendiente resultado de CI.
