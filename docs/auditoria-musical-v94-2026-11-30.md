# Fases 2 y 3 — auditoría musical de v94 (30-11-2026)

Base: 4ca3d16e46f05466f33ee29408c1fc3bfeadb614; engine blob a0f350a958be01ae5d3963d87e1327b1e9ea0ae6. Diseño y motor intactos. CI del commit base: https://github.com/flinttgaverdale/cinematico/actions/runs/46399427876 (success). Ejecutar el banco: node audit/v94-musicology-baseline.cjs. Esta sesión ejecutó exactamente ese JavaScript en un entorno aislado, no toda la suite Node/Playwright. Resultados crudos: research/v94-musicology-baseline-results-2026-11-30.json.

## Fase 2: resultados
100 materiales originales (10 familias × 10), 300 continuaciones emocionales reconocidas, 246 alternativas para el último acorde, cero entradas modificadas, cero errores de parseo, cero duplicados exactos dentro de un contexto. Sobre 20 progresiones con inversiones/extensiones, cuatro voces: cero bajos incorrectos, notas ajenas o realizaciones no disponibles; cero omisiones del subconjunto de intervalos verificado. No prueba preservación de todas las extensiones ni calidad auditiva. La prueba no comprueba que cada análisis funcional sea correcto. Corpus contiene transposiciones y patrones relacionados: la etiqueta holdout alterna filas, **no constituye una evaluación independiente por familia**. Antes de ajustar pesos, separar familias de patrones y congelar un corpus nuevo no usado en selección.

11 perfiles × 2 materiales × 2 intenciones × 3 recorridos = 132 continuaciones; todos cambian alguna ruta al cambiar calma/tensión. 9 coincidencias exactas entre 660 comparaciones de rutas homólogas; no medir autoría ni distancia perceptiva con este número. Repetición literal consecutiva: Göransson 11/12, Zimmer 1/12, resto 0; fundamental estacionaria: Herrmann 6/12, Göransson 6/12, Newman 5/12. Newman 29 acordes extendidos, Giacchino 26, Horner 0, de hasta 36 por perfil; la muestra pequeña no justifica cuotas estilísticas.

### Prioridades
P1: tonalHypotheses evalúa mayor/menor natural, aunque modalIdentityEvidence existe para continuaciones. Dm G Dm G admite D dórico, C D C D C lidio, Am Bb Am Bb A frigio, D C G D D mixolidio: no afirmarlos como centro confirmado. Proponer diagnóstico modal paralelo y no alterar ranking tonal hasta verificar controles negativos, transposición y ambigüedad.
P1: el modelo de estilo puede saturar recursos. No premiar repetición de cifrado como sustituto de métrica; no usar número de extensiones como definición de estilo. Ajustar con contraejemplos. Mantener notas comunes, color, función y contexto separados.
P2: composerContinuations sin perfil ignora options.ending; la UI oculta el selector de final sin compositor, por tanto no se demuestra un fallo visible. Revisar contrato antes de exponerlo.
P2: beam de 18 estados y semillas motivas; comparar cobertura y coste antes de ampliar. No afirmar que es causa demostrada.
P2: contraste, cadencia y conducción se deben evaluar junto a frase/melodía real; cifrado por sí solo no basta. Las notas de tendencia, movimientos PLR/S, funciones aplicadas y bajo externo tienen pruebas anteriores, pero no sustituir la comprobación musical de los nuevos casos.

Experimento exploratorio en memoria, sin cambio de engine.js: eliminar premio local +3 por repetición literal en Göransson. Seis contextos, 18 rutas por variante. Repetición 15→2, fundamental estacionaria 12→11, coincidencia exacta con Zimmer 1→2, cercana 4→5. Tres rutas únicas en todos los contextos. **No aprobar variante**: muestra pequeña, aumento de solapamiento y sin escucha. JSON: research/v94-goransson-repeat-experiment-2026-11-30.json.

## Fase 3: evidencia y propuesta
- Cheung et al. (2019), https://doi.org/10.1016/j.cub.2019.09.067: interacción incertidumbre/sorpresa y placer en material armónico de música popular; no receta determinista.
- Bigand et al. (1996), https://pubmed.ncbi.nlm.nih.gov/8668513/: función, disonancia y movimiento en secuencias breves; no confundir tensión acústica y direccional.
- Zentner et al. (2008), https://pubmed.ncbi.nlm.nih.gov/18729581/: GEMS mide emociones relacionadas con música; categorías UI no equivalen a escala psicométrica.
- Tanaka y Daikoku (2026), https://doi.org/10.1515/tnsci-2025-0407: 784 participantes, ocho progresiones, resultados dependen de expectativa modelada y edad; separar activación/agrado, no generalizar a cine.
- Lahdelma et al. (2025), https://doi.org/10.1080/09298215.2025.2582843: N=133, oyentes occidentales e indios, intervalos de armonio en afinación justa; papel de rugosidad/harmonicidad y experiencia. No extrapolar a todos los acordes o texturas.
- Lehman (2013), https://doi.org/10.30535/mto.19.4.2: género cadencial y expectativa cinematográfica, resolución cromática contextual; no firma exclusiva.

Mantener cinco familias y 15 matices. Separar como descriptores simbólicos (no probabilidades de emoción): estabilidad contextual, expectativa funcional, novedad respecto a historia, continuidad/movimiento de voces, color armónico, dirección y cierre. Rugosidad requiere voicing, registro y timbre; no inferir desde el tipo del acorde. Aplicar intención antes de ponderación estilística, conservar resolución explícita del usuario, permitir solapamientos de matices vecinos. A/B con misma melodía, duración, registro, timbre y nivel; cambiar una sola variable y aleatorizar orden. Preguntar adecuación a intención, utilidad, preferencia por separado; sin escucha humana no hay aceptación perceptiva.

## Once lentes — hipótesis de trabajo, no nuevo análisis de partituras
Se reutiliza el registro docs/evolucion-musicologica-2026-11-26.md y docs/investigacion-musicologica-2026-11-27.md; fuentes no verificadas individualmente en su totalidad.
- Williams: preparar y redirigir llegada; conservar cierre explícito.
- Horner: transformación triádica con notas comunes y saltos contextualizados; permitir color si la frase lo pide.
- Herrmann: tensión interválica organizada y registro; no saturar mMaj7/disminuidos.
- Elfman: contraste y simetría controlada; no equiparar disminuido a magia.
- Zimmer: pedal como recurso opcional; capas y ostinato no deducibles de cifrado.
- Giacchino: memoria de célula y recontextualización; no afirmar motivo melódico sin melodía.
- Silvestri: ciclos interválicos y ruptura; evitar patrón fijo.
- Shore: memoria de centros y transformación; no afirmar leitmotiv.
- Morricone: dirección de bajo y economía de cambios; contrapunto no deducible solo por inversión.
- Newman: resonancia, notas comunes, espacio; extensión no obligatoria.
- Göransson: energía rítmica mediante ejercicio separado de la armonía; no premiar repetición literal sin contexto.

## Aceptación de futuras modificaciones
Crear PR por corrección, conservar v94 de producción, no cambiar UI/audio. Asegurar cifrado/bajo original, intervalos definitorios, transposición, no duplicados, casos negativos, cierre solicitado, paridad web/Max. Medir diferencias entre todos los perfiles, no solo perfiles ajustados. Congelar banco por familias, medir latencia, escuchar A/B con usuarios. No fusionar hasta CI y criterios musicales. No se ha ejecutado Ableton ni Android físico ni hecho escucha/lectura de todas las partituras.
