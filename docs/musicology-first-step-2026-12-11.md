# Ciclo musicológico 2026-12-11 — primer paso contextual

Motor de referencia: blob a0f350a958be01ae5d3963d87e1327b1e9ea0ae6. Solo laboratorio, no publicar. Revisadas PR #35, #36, #37, #39, #41, #42 y engine.js.

## Hallazgos
1. tonalHypotheses considera solo mayor/menor natural; modalIdentityEvidence aparece después de seleccionar la ruta de autor. En modo libre, Dm G/D Dm G/D con calma obtiene Em7 Fmaj7 Cmaj7 como primera ruta, perdiendo el bajo. No se afirma que la lectura dórica sea única musicalmente.
2. emotionalContinuations usa patrones de tres acordes; composerContinuations explora tres pasos, salvo excepciones de cierre. No debe exigir tres acordes cuando una acción basta.
3. La diversificación usa diferencias de acordes/etiquetas y el anclaje emocional depende de recetas. Hay que separar gesto, incertidumbre y emoción; no confundir distancia con interés. Pendiente implementar selector común de acciones y contrastar con perfiles.

## Experimento
firstStep restringido a calma, nostalgia y ternura; conserva bajo fijo en las últimas 3–4 armonías cuando existe una sola hipótesis modal compatible con el bajo y el acorde de ancla; propone recuperar un acorde previo y/o mantener sin agregar acorde. En contexto tonal claro ofrece una llegada a tónica ya escrita si dominante 7/9, sensible y séptima pueden resolver. No modifica entrada ni obliga a aceptar. En contraste, tensión y casos sin evidencia se abstiene. No infiere voces reales ni emoción.

## Resultados simbólicos
Ejecutado motor real y funciones de prueba en JavaScript aislado: 271 aserciones; 48 casos modales (4 familias x 12 transposiciones), bajo preservado por primer acorde: base 0/48, candidato 48/48. 12 llegadas explícitas V7–I en 12 tonalidades mayores: base 0/12, candidato 12/12. 7 controles negativos más controles de intención y no mutación. El diseño del corpus favorece las condiciones del prototipo: no generalizar a repertorio o preferencia. Las transposiciones no son observaciones independientes. No se ejecutó Node/CI ni escucha humana. No integra motor, UI, caché ni Max; no publicación. Ejecutar node audit/first-step-context-2026-12-11.cjs.

## Fuentes y límites
- Cheung et al. (2019), Current Biology, doi:10.1016/j.cub.2019.09.067. Interacción incertidumbre/sorpresa en placer; no prueba óptimo universal ni utilidad creativa.
- Moderating effects of chord progressions on the emotional experience of major and minor chords (2025), doi:10.1016/j.actpsy.2025.104690. Contexto modera valencia mediante estabilidad/tensión; no asignación fija acorde-emoción.
- Harrison & Pearce (2020), Music Perception 37(3), 208–224, doi:10.1525/mp.2020.37.3.208. Modelo de conducción, dependiente de repertorio; no equiparar pitch-class distance y voces reales.
- Lehman (2018), Hollywood Harmony, Oxford University Press, https://academic.oup.com/book/3654. Cromatismo triádico y expresión cinematográfica; interpretación estilística, no evidencia causal general.
- Margulis (2014), On Repeat, Oxford University Press, https://www.ncbi.nlm.nih.gov/nlmcatalog/101716130. Repetición y percepción; mantener como opción creativa, no regla.
- Frontal EEG and Emotional Impressions in Response to Chord Progressions (2026), https://www.jstage.jst.go.jp/article/ijae/25/3/25_IJAE-D-25-00037/_article/-char/en. Los resultados dependen del contexto experimental; no trasladar a reglas universales.

## Siguiente
Corpus independiente con pedal no tonal, bajos alternados, cambios de modo, cadencias engañosas, melodía incompatible y casos de tensión; revisar falsos positivos y falsas abstenciones, pruebas de todos los perfiles, pruebas de escucha ciega con músicos y equivalencia web/Max antes de integrar. Mantener misma interfaz; probar primer paso sin modificar las tres rutas actuales.
