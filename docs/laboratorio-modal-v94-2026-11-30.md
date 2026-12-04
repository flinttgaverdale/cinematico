# Laboratorio modal contextual — 30-11-2026

Base v94 4ca3d16; PR #35, investigación aislada. No se cambia engine.js, interfaz, PWA, APK ni .amxd.

## Fundamentación
- Open Music Theory, Diatonic Modes: https://human.libretexts.org/Bookshelves/Music/Music_Theory/Open_Music_Theory_2e_%28Gotham_et_al.%29/08%3A_20th-_and_21st-Century_Techniques/8.08%3A_Diatonic_Modes — centro, colección, gesto modal; una escala no equivale al centro.
- Open Music Theory, Modal Mixture: https://viva.pressbooks.pub/openmusictheory/chapter/modal-mixture/ — préstamo entre modos paralelos; extrapolar a otros modos como ejercicio de diseño, no afirmar función.
- Berklee Online, Music Modes: https://online.berklee.edu/takenote/music-modes-major-and-minor/ — notas características y énfasis de tónica, duración y acentos.
- Frank Lehman, Transformational Analysis and the Representation of Genius in Film Music: https://academic.oup.com/mts/article-abstract/35/1/1/1056464 y Hollywood Harmony, introducción https://academic.oup.com/book/3654/chapter-abstract/144986198 — cromatismo triádico y transformación contextual. Se consultaron fichas/resúmenes; no nuevos análisis de partituras completas ni asociaciones modo-emoción demostradas.

## Prototipo
audit/v94-modal-laboratory.cjs deriva 7 tríadas y 7 séptimas desde cada colección de seis modos (jónico, dórico, frigio, lidio, mixolidio, eólico). Locrio se difiere por ambigüedad con sensible. La API exige centro/modo elegido o hipótesis modal inequívoca; si varias, responde ambiguous sin forzar una. Si fuente mixta, solo un ejercicio explícito, sourceCompatible=false.

Genera tres rutas distintas por patrón de fundamentales, preservando entrada, grado característico en un acorde no tónico, colección incluyendo bajo escrito. Cierre significa retorno a acorde del centro, no cadencia formal; apertura significa evitar ese acorde final. Intención añade preferencias pequeñas de continuidad, expansión, color o demora, sin probabilidades emocionales; contraste no debe romper el modo estricto, se explora por separado. Penaliza saturación de disminuidos, repetición de raíz y resolución de dominante secundaria fuera del centro, favorece acordes característicos y triada final. Pesos heurísticos no validados auditivamente. No se altera búsqueda existente.

parallelModalStudy compara colecciones con misma fundamental. Préstamo: un acorde incluye alturas de la colección paralela ajenas a la fuente, vuelve a acorde de la fuente. Transición: dos acordes o más incluyen alturas nuevas y el tramo es compatible con el destino. No implica que se perciba una nueva modalidad ni atribuye función o modulación. Pedal opcional explícito conserva bajo de tónica; patrón de bajos escritos se registra, no afirma duración ni ejecución. No se fuerza pedal en uso normal.

## Resultados
Ejecutar node audit/v94-modal-laboratory-evaluation.cjs desde raíz. Ejecución aislada de JavaScript con motor v94 y prototipo aditivo; no Node/Playwright local.
- 72 catálogos (6 modos × 12 transposiciones), 14 acordes válidos cada uno.
- 48 contextos de búsqueda (6 × 4 transposiciones × 2 finales), 144 recorridos; tres patrones de raíces distintos por contexto, colección y grado característico conservados, finales solicitados cumplidos.
- 12 recorridos paralelos; 18 recorridos con bajo fijo. Sin mutar entrada.
- 4 controles de detección automática más caso de fuente mixta explícita.
- Comparación ilustrativa de calma: motor v94 sin elección modal explícita 12/18 dentro de la colección, 3/18 regresos a fundamental elegida, 3/18 ambas; prototipo con restricción modal y retorno explícito 18/18 ambas. No objetivos equivalentes ni prueba de superioridad perceptiva.
- 48 realizaciones a cuatro voces con motor de voicing actual: 0 fallos de bajo, notas ajenas o realizaciones ausentes; 5 omisiones de quinta justa en acordes de cuatro notas con bajo independiente, registradas. No afirmar conservación de todas las alturas ni evaluación artística. Ejemplo Gm dórico, Am7/G–C/G–Gm: bajo Sol2 mantenido, tenor La3–Sol3–Sol3, alto Mi4–Mi4–Re4, soprano Do5–Do5–Sib4. Movimiento total 6 semitonos entre voces.
- Comparación exploratoria de 5 compositores sobre Dm G/D Dm G/D, calma, closed: de 15 rutas existentes 10 compatibles con colección de Re dórico, 0 regresan a Re como fundamental. El cierre de v94 se refiere a centros tonales candidatos, no a un modo elegido; no es incumplimiento del contrato original. No modificar perfiles hasta diseñar integración modal y evaluar diversidad.

## Siguiente integración
Ofrecer preservación del modo seleccionado dentro de controles existentes. En ambigüedad, sugerir lecturas sin imponer, respetar preferencia explícita del usuario. Combinar intención y estilo como preferencias dentro de restricciones (Shore: memoria de centro; Newman: resonancia; Zimmer: pedal solo si pertinente; Horner: transformación y notas comunes; Williams: preparación y llegada), no afirmar que el modo identifica un autor. Medir comparación global, pruebas negativas, repertorio independiente, latencia móvil y escucha. Incluir voicing de bajo más cuatro voces cuando haya cinco alturas necesarias, sin omitir silenciosamente notas de identidad. Pendiente CI del nuevo laboratorio, validación humana, Android y Ableton físicos. No fusionar o publicar aún.
