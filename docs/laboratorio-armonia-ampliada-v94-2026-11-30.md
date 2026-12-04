# Laboratorio de armonía ampliada — 30-11-2026
Base v94, 4ca3d16. PR #35, exclusivamente investigación. No se modifica engine.js, UI, caché, APK ni Max.

## Evidencia
Open Music Theory, Collections, https://viva.pressbooks.pub/openmusictheory/chapter/collections/ (colecciones simétricas, octatónica, tonos enteros, acústica); University of Puget Sound, Scales, https://musictheory.pugetsound.edu/mt21c/JazzScales.html (menor melódica y escalas simétricas). Frank Lehman, Hollywood Harmony, https://academic.oup.com/book/3654/chapter-abstract/144986198 y Transformational Analysis and the Representation of Genius in Film Music, https://academic.oup.com/mts/article-abstract/35/1/1/1056464 (análisis contextual de cromatismo triádico). Chromatic Mediants and Narrative Context in Film, https://doi.org/10.1111/musa.12106 (asociaciones narrativas contextualizadas, no ley emocional). Se consultaron fichas/resúmenes y referencias didácticas, no se analizaron nuevas partituras.

## Prototipo
audit/v94-expanded-harmony-laboratory.cjs. Se construyen catálogos a partir de clases de altura y tipos que admite el parser real; se verifica que el cifrado recupera exactamente el conjunto. Menor armónica = 1 2 b3 4 5 b6 7; menor melódica ascendente = 1 2 b3 4 5 6 7, utilizada como colección fija y no regla clásica de dirección. Se exige sensible en las rutas y sexta elevada adicional en melódica. Se distinguen cierre armónico sobre el acorde de tónica y final abierto, no cadencia formal. El ranking es heurístico, no prueba de interés compositivo.

Octatónica: tres colecciones distintas; tonos enteros: dos; hexatónica: cuatro. No se infiere tónica por pertenencia. Se conservan notas comunes y se deduplican conjuntos iguales (incluidas tríadas aumentadas y disminuidos simétricos), evitando presentar equivalentes como variedad. Con el cifrado de v94, cada colección de tonos enteros admite solo dos conjuntos de tríadas aumentadas en el pool de búsqueda. Se ofrece una sola ruta alternante si es la única realmente distinta. No se inventan 7#5 ni otros tipos no soportados. La acústica (lidio dominante) se incluye como colección con referencia explícita, sin cierre tonal automático. Faltan análisis de percepción, ortografía enarmónica fina y otras extensiones.

Modalidad mixta: distingue compatibilidad con modo paralelo, cromatismo dirigido y cromatismo no clasificado. C F Fm C D7 G7 C: Fm compatible con frigio/eólico; D7→G7 contiene F# compatible con lidio, pero también preparación de dominante aplicada, que no se debe ocultar. Los bajos externos se incluyen. No afirmar origen único.
Mediantes: triadas de misma cualidad separadas por tercera mayor/menor, una nota común; se miden desplazamientos mínimos por clases de altura, no voces reales. Ej. C→E conserva E, movimiento mínimo 2; C→Ab conserva C, movimiento mínimo 2. Diferenciar función tonal, relación de terceras y lectura narrativa.
Cuartal: alturas MIDI explícitas, cuartas justas de 5 semitonos, bajo independiente opcional. No fingir que un cifrado de tercera representa un voicing cuartal. Ejemplo D dórico: D2 bajo, E3 A3 D4 G4 (40,45,50,55 con bajo 38, o subir las superiores al registro requerido); disposición explícita, no acorde con raíz atribuida. El prototipo exige rango MIDI y colección elegida.

## Validación reproducible
node audit/v94-expanded-harmony-evaluation.cjs. Ejecución real del JS en entorno aislado; no ejecución Node/CI completa.
- 45 catálogos (36 de menor armónica/melódica/acústica, 9 simétricos).
- 48 continuaciones menores (dos colecciones × cuatro transposiciones × dos finales × tres rutas).
- 23 rutas simétricas, 12 acústicas.
- 352 voicings cuartales registrados, cuatro voces superiores + bajo fijo, 4 modos × 12 centros.
- 96 relaciones de tercera cromática, 36 controles de modalidad mixta.
- Correcciones durante exploración: duplicados por conjuntos de alturas, saturación de disminuidos/aumentados, diversidad de apertura. Persisten preferencias repetitivas en algunos casos; no aprobar ranking como definitivo.
Resultados crudos en research/v94-expanded-harmony-results-2026-11-30.json.

## Integración futura
Priorizar el motor diatónico modal antes de exponer colecciones ampliadas. No añadir seis controles visibles. Primero exponer conservar/transformar el color sobre el centro elegido, y permitir explorar lenguajes ampliados dentro del detalle avanzado existente. La armonía cuartal necesita representación de alturas y reproducción, no solo nombres de acordes; tratar como línea independiente. Correlacionar después con intención y compositor mediante restricciones y preferencias contextuales, no recetas estereotipadas. Pendientes CI, benchmarks de búsqueda en móvil, escucha A/B, verificación real en Live/Android, análisis de partituras. No fusionar ni publicar todavía.
