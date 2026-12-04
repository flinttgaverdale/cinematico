# SendaHarmonic · sistema visual y revisión

SendaHarmonic es el nombre provisional de la interfaz hasta completar la comprobación comercial. La revisión parte de `cbcdb51` de `main`, con Diseño v94 y el ritmo armónico de la PR #38. La segunda iteración toma como referencia la maqueta de cinco pantallas facilitada durante la revisión. La aprobación visual sigue abierta.

## Auditoría inicial

| Hallazgo en `cbcdb51` | Decisión |
| --- | --- |
| La edición de Crear, el tono de Inspiración y los controles avanzados compartían estilos base y varias rondas de overrides. | `studio.css` organiza los tokens, los componentes comunes, cada área y la adaptación responsive. Las fuentes y sus licencias siguen en local. |
| Cuatro pestañas superiores y un acceso separado a Estudio avanzado. | Cinco accesos directos. Avanzado abre una retícula de seis accesos a controles existentes. En móvil la barra queda abajo, dentro del área útil. |
| La progresión de Crear se distinguía principalmente como texto en el editor. | Cifrado con caras reutilizables y grados solo si el motor sugiere un centro. La notación original se conserva. |
| El contexto de Inspiración y los ajustes de Crear eran visualmente dispares. | Tonalidad y modo de referencia se pueden consultar desde Crear. Ambos valores controlan la misma referencia de Inspiración. El compositor y el final de frase de Crear mantienen sus efectos previos. |
| Mis acordes y Herramientas combinaban niveles de detalle con estilos de ficha distintos. | Las notas comunes, el cifrado y los diagramas de datos tienen prioridad. Los trazos de la portada de Herramientas se alimentan de las voces y destinos calculados. Los detalles permanecen disponibles bajo sus desplegables. |
| La producción web usa GitHub Pages y una caché de shell versionada. Android empaqueta los assets en un WebView que consume `WindowInsets`. | La revisión conserva la ruta de instalación PWA, las claves de almacenamiento, el origen local de Android y el protocolo de actualización. |

## Portada

La portada toma la composición de marca de la maqueta y se abre al cargar la web, la PWA o el APK. «Entrar al estudio» abre las cinco áreas con el último espacio de trabajo guardado. La portada se precarga en el mismo shell offline y conserva los identificadores de instalación.

## Sistema visual

- **Superficies.** `--bg` `#151D18`, `--bg-raised` `#202820`, `--surface` `#29332B`, `--txt` `#F1F2EC`, `--muted` `#B5BDB3`, `--sage` `#B9DDB8`. El acabado combina transparencia y degradados estáticos. Las superficies se pueden dibujar sin filtros de desenfoque ni fuentes remotas.
- **Tipografía.** Manrope en la marca y los encabezados, Inter en el texto y cifrado, IBM Plex Mono para las etiquetas de altura del gráfico. Las tres familias se distribuyen con sus licencias SIL OFL.
- **Componentes.** Espaciado en pasos de 4 px CSS a tamaño de texto normal. Radios de 10, 14 y 16 px. Acciones y desplegables de al menos 48 px. Foco de 2 px con separación. Los controles nativos conservan selección por teclado y escalado del sistema.
- **Identidad.** Dos ondas redondeadas en la cabecera, el icono instalable, el favicon y el arranque Android. Las formas dejan margen para las máscaras de PWA. El logotipo usa mayor peso en Senda.
- **Color.** Esperanza, Melancolía, Tensión, Épica, Misterio y Calma usan los valores existentes del catálogo. «Ver todas» conserva las quince opciones, incluido Suspense, Asombro y Contraste. El color de emoción vive en estos controles. Las notas comunes y los estados de escucha usan salvia. Las líneas de voces se distinguen también por formas. Los doce sectores de la rueda siguen el orden de quintas y sus colores no codifican emociones.
- **Estados.** La selección usa contorno y fondo, la escucha cambia el icono y la etiqueta a Detener, un mensaje de error acompaña a la entrada y el detalle se abre bajo demanda. El sistema admite colores forzados. Los efectos son estáticos.

## Funciones preservadas

| Área | Comprobación |
| --- | --- |
| Crear | Seis accesos rápidos, los quince matices del catálogo, once compositores, final opcional, tres propuestas, transporte del piano, apertura de una propuesta en Mis acordes y Regular, Impulso y Reposo dentro de Más. |
| Mis acordes | Edición y selección, inversión y bajo independiente, alternativas, contraste, notas comunes, laboratorio de voces, bloqueos y lectura armónica. |
| Inspiración | Rueda de doce sectores táctiles y accesibles por teclado, tonalidad, modo, intención, compositor, ejemplos y escucha de caminos. |
| Herramientas y Avanzado | Gráfico de voces con desplazamiento interno, fijación de notas, giros P/L/R/SLIDE, rutas tonales y accesos a los análisis existentes. |
| Datos y música | Motor `engine.js`, activos Max y piano sin modificaciones musicales. PWA bajo la misma URL de inicio y ámbito. Clave `cinematico-workspace-v2`, identificadores Android y origen de almacenamiento conservados. |

## Validación reproducible

1. Desde la raíz, sirve la web con `python3 -m http.server 4173`. Ejecuta los comandos de [.github/workflows/reliability.yml](../.github/workflows/reliability.yml) en Node 22 con Playwright. `CINEMATICO_SCREENSHOTS=artifacts/senda node tests/responsive-layout.cjs` guarda capturas de la matriz.
2. Para revisar la ruta Android, usa el empaquetado documentado en [android/README.md](../android/README.md) y compila el candidato con `cinematicoBeta02=true`, `cinematicoVersionCode=10` y `cinematicoVersionName=0.2.0-beta.10`. Compara el certificado y el SHA de los assets antes de intentar `adb install -r`. El paquete existente es `io.github.flinttgaverdale.cinematico.beta02`.
3. Antes de aprobar, compara las capturas móviles y de escritorio con la maqueta original y prueba el APK firmado sobre la beta.9 en un Pixel 9a. Comprueba teclado, rotación, navegación del sistema, accesos táctiles, piano y ritmo sin red.

## Publicación y vuelta atrás

1. Tras la revisión visual y las comprobaciones en el teléfono, fija el nombre comercial y revisa `main` para determinar si hay cambios posteriores. Comprueba la PR y fusiona mediante una revisión que permita revertirla como unidad.
2. GitHub Pages despliega `main`. Comprueba en una sesión nueva y en una PWA ya instalada que la caché `cinematico-studio-v97` y el footer corresponden a la revisión aprobada. La actualización explícita sigue en `actualizar.html`.
3. Distribuye Android por GitHub Releases tras verificar el SHA-256, el código de versión y el certificado. El APK de revisión de esta rama es un candidato local.
4. Para volver a la interfaz anterior, revierte la integración y despliega el shell anterior bajo un **nuevo ID de caché superior**. Conserva el ámbito PWA y las claves de los datos. En Android recompila el último árbol aceptado con **un `versionCode` superior al de cualquier APK que se haya instalado**, el mismo identificador y la misma firma. Esto permite recuperar la interfaz sin pedir una desinstalación.
