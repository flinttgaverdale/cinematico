# Observatorio de cognición musical

## 11 de diciembre de 2026 · Contexto, economía y diversidad

La referencia de ejecución es `main` en `80c145af5ff3cc326960189a13c522ac5df7ac53`. El ciclo recupera los estudios de [armonía ampliada](laboratorio-armonia-ampliada-v94-2026-11-30.md), [modalidad](laboratorio-modal-v94-2026-11-30.md), [memoria](inteligencia-compositiva-memoria-contextual-2026-11-30.md), [economía](criterio-economia-compositiva-2026-11-30.md), [diversidad](meaningful-diversity-audit-2026-11-08.md) y el [dossier de once compositores](../research/composer-study-11-profiles-2026-11-08.md). La [consolidación](consolidacion-sendaharmonic-0.2.0.md) documenta qué quedó activo y qué se archivó de las PR #35, #36, #37 y #39. La [PR #43](https://github.com/flinttgaverdale/cinematico/pull/43) ensaya retornos y prolongaciones fuera de la aplicación. Sus pruebas motivan este ciclo. El candidato nuevo exige un bajo fijo en todo el fragmento para un retorno modal y reserva el retorno tonal a una intención de llegada. El banco amplía las sonoridades, las entradas con bajo independiente y los controles de abstención.

### Auditoría del motor activo

| Área | Capacidad existente | Límite observado |
| --- | --- | --- |
| Identidad y memoria | `tonalHypotheses` propone centros mayores y menores a partir de cobertura, fundamentales y enlaces cadenciales. `modalIdentityEvidence` coteja colección, nota característica y posible apoyo. «Más» muestra coincidencias de fundamental, alturas y bajo. | La ruta neutra se elige con patrones mayor/menor. La evidencia modal llega tarde para elegir una propuesta. La ponderación del último acorde aporta escasa información ante un cambio de centro dentro del fragmento. |
| Frase y expectativa | `continuationExpectation` distingue una llegada local, suspensión, prolongación y posible desvío de una dominante. La búsqueda por autor coteja enlaces y contexto, con recurrencias, tipo de destino y operación de frase. | Los símbolos recogen oportunidades de resolución. La melodía, la métrica y la duración son necesarias para reconocer el cierre formal. Dominantes suspendidas y colores extendidos merecen controles propios. |
| Conducción | `pitchClassMotionEstimate` compara clases de altura y emparejamientos. `voiceLead` realiza una disposición concreta para escucha e identifica bajos de inversión o independientes. | Una nota común de cifrado puede pasar a otra voz u octava. Un bajo común escrito no determina su duración. Las cuatro voces disponibles pueden requerir omitir una quinta justa en acordes de cinco alturas. |
| Gesto e intención | El matiz agrupa preferencias de llegada, apertura, continuidad, demora, expansión y contraste. El piano puede cambiar ritmo armónico e interpretación dentro de propuestas existentes. | Una receta puede confundir un gesto elegido con un modo obligatorio. Si el oyente percibe calma o melancolía depende también de la interpretación, su familiaridad y la situación de escucha. |
| Perfiles | Los once perfiles comparten generación de candidatos y aplican pesos y procedimientos distintos. P/L/R/S se reservan a tríadas. Pedales, mediantes, enlaces predominante–dominante, recurrencia y cromatismo interno ofrecen vías de desarrollo. | La búsqueda acotada puede descartar rutas antes de evaluarlas como frase. Un mismo recurso puede ser pertinente en varios compositores. La identidad estilística requiere más que un encadenamiento de cifrados. |

### Carencias en orden de prioridad

1. **Continuidad modal y bajo escrito.** Impacto alto, fundamento armónico directo, integración acotada. En `Dm7–G/D–Dm7–G/D` con Calma, la primera opción añadía `Am7–Fmaj7–Cadd9` y abandonaba el bajo de Re. Las tres propuestas originales omiten el Si natural característico del color dórico del fragmento. El candidato recupera `Dm7` cuando el bajo se mantiene en toda la entrada, el acorde de apoyo aparece al menos dos veces y un vecino aporta la nota característica de una sola lectura admisible sobre ese bajo. Conserva cifrado, extensión, bajo y dos rutas largas existentes. El texto propone probar otra duración en el vecino. **Ocho materiales elegibles**, con cuatro modos, pasan de **0/8 a 8/8** primeras rutas que mantienen el bajo en todos sus acordes añadidos. Se preserva el carácter hipotético del centro modal.
2. **Llegada que ya está preparada.** Impacto alto, fundamento funcional directo, integración acotada. `Dm–Gm–A7–Dm–Bb–A7` con intención de llegada ofrecía primero `Em–A7–D`. El candidato ofrece solo `Dm` como primer paso. Exige una dominante de séptima o novena hacia la principal hipótesis tonal, el acorde de apoyo ya escrito en posición fundamental y ausencia de evidencia mayor/menor contradictoria sobre esa fundamental. En los **cinco materiales elegibles**, la primera propuesta pasa de tres acordes a uno. En tres se conservan todas las clases de altura de la fuente en ambas versiones. En dos, la versión anterior introducía alturas ajenas y el retorno nuevo recupera el acorde exacto. Los controles `Dm–G7`, `C–Fm–Cm–G7`, `C–Dm–G7sus4` y la intención Suspense mantienen sus rutas previas. En `Cmaj7–Cmaj7` y `Emaj7#11/G#` conviene incluir en futuras escuchas la prolongación o una pausa como opciones reales. La interfaz actual envía acordes reproducibles al motor de piano. Integrar una acción sin acorde exige decidir cómo realizarla y compararla, fuera del contrato de tres caminos del generador MIDI.
3. **Diversidad aparente y utilidad musical.** Impacto apreciable, mayor incertidumbre. Algunos caminos cambian el color conservando la misma fundamental y bajo. En otros casos, esa semejanza dificulta elegir. El selector experimental busca en el haz existente un recorrido de fundamentales y bajos diferente si cuesta hasta dos puntos de la heurística interna. En diagnóstico, los pares con la misma secuencia pasan de **56 a 20 de 660**. En reserva, de **85 a 27 de 990**. Cambia al menos una ruta en **70 de 550** combinaciones de material, matiz y referencia. El coste de dos puntos pertenece al ensayo. No representa una diferencia perceptiva. En Herrmann, `Gm–GmMaj7–Gdim` y `Gdim–Gm–GmMaj7` exploran transformaciones sobre el mismo apoyo y el selector ensayado introduce `Edim`. En Göransson, un pedal seguido de repetición puede ser el procedimiento que merece conservarse. La variante queda aislada en `audit/` y los 550 conjuntos con referencias son idénticos entre `main` y el candidato de integración.

Los retornos breves usan la misma tarjeta, piano y acceso a Avanzado. El motivo se lee al abrir «Más». Un acorde admite escucha normal y carece de comparación entre duraciones relativas, por lo que su tarjeta omite el selector de ritmo. En las rutas de varios acordes siguen disponibles Regular, Impulso y Reposo.

### Perfiles y evidencia ergonómica

| Referencia | Pregunta musical para la siguiente escucha |
| --- | --- |
| John Williams | ¿La ruta prepara una llegada con dirección propia? Una dominante basta cuando el material ya la trae. |
| James Horner | ¿Las transformaciones triádicas mantienen una voz reconocible al tocarlas? La cercanía de clases de altura requiere comprobar la realización. |
| Hans Zimmer | ¿Un bajo constante permite desarrollar el gesto con densidad y subdivisión? Añadir fundamentales por variedad puede dispersarlo. |
| Bernard Herrmann | ¿Cambia el movimiento interno manteniendo el apoyo? `mMaj7` es un recurso contextual y la simetría también puede organizar el pasaje. |
| Danny Elfman | ¿El contraste se oye en voces y articulación? Las sonoridades disminuidas por sí solas dicen poco sobre el gesto. |
| Michael Giacchino | ¿El retorno transforma material reconocible o vuelve a introducir una preparación? Comparar con una versión que conserve el motivo tocado. |
| Alan Silvestri | ¿El desplazamiento interválico dirige la frase? Una cuarta lidia melódica puede funcionar sobre la misma armonía. |
| Howard Shore | ¿Una variante modal o una tercera cromática conserva la identidad de la idea? Verificar con una línea melódica común. |
| Ennio Morricone | ¿El bajo ya actúa como línea independiente? Comparar voces por separado para evitar adjudicar su dirección solo a las fundamentales. |
| Thomas Newman | ¿La resonancia y la inversión abren espacio suficiente? Comparar una pausa con otra extensión. |
| Ludwig Göransson | ¿El cambio de acentos modifica la energía con el mismo apoyo? Controlar el efecto cuando se cambian también los cifrados. |

Estas preguntas aplican los expedientes existentes. Los ejemplos de este ciclo son originales. Las identificaciones de recursos en obras, reducciones publicadas y declaraciones de autores conservan el grado de evidencia de los expedientes anteriores. [Fuentes y casos por compositor](../research/composer-study-11-profiles-2026-11-08.md)

### Fuentes, nivel de acceso e implicaciones

Se revisaron las fichas y materiales guardados del proyecto. Se buscaron fuentes primarias y bibliografía reciente con Crossref, Europe PMC, PubMed, OpenAlex, Music Theory Online y PLOS. El proxy denegó estas consultas. Se consultaron las fuentes abiertas disponibles en GitHub. El alcance es una revisión dirigida, con referencias adicionales para lectura pendiente, y no permite afirmar una búsqueda bibliográfica exhaustiva hasta diciembre de 2026.

| Línea | Evidencia y aplicación | Acceso |
| --- | --- | --- |
| Cadencia y modo | «Classical cadence types» separa llegada armónica y cierre formal. «Modal mixture» identifica la sensible elevada como parte de la práctica tonal en menor. Sustentan la explicación cauta de los retornos A7→Dm y C7→Fm. La clasificación de una cadencia requiere más información de la que aporta el cifrado. | Capítulos completos consultados. [Cadencias](https://github.com/OpenMusicTheory/OpenMusicTheory.github.io/blob/a907aa015f7ec54b925ddb070d2d36aecd0dc705/cadenceTypes.md) · [Intercambio modal](https://github.com/OpenMusicTheory/OpenMusicTheory.github.io/blob/a907aa015f7ec54b925ddb070d2d36aecd0dc705/modalMixture.md) |
| Expectativa y sorpresa | Meyer y Huron ofrecen marcos para expectativas aprendidas. Cheung et al. estudian interacción entre incertidumbre y sorpresa en placer durante la escucha. El contexto y el estímulo importan. La elección creativa de un músico bloqueado es otra variable. | Fichas y estudios reseñados previamente. [Meyer](https://press.uchicago.edu/ucp/books/book/chicago/E/bo28551887.html) · [Huron](https://mitpress.mit.edu/9780262582780/sweet-anticipation/) · [Cheung et al.](https://doi.org/10.1016/j.cub.2019.09.067) |
| Jerarquía y memoria | Krumhansl y Kessler estudian la inducción de jerarquías tonales. Lerdahl y Krumhansl contrastan modelos de tensión. Margulis estudia repetición y atención musical. Temperley ofrece una línea para comparar explicaciones probabilísticas y el modelo actual de cobertura. Ninguna de estas líneas autoriza a interpretar un favor heurístico como probabilidad de tonalidad o emoción. | Registros previos y referencias bibliográficas. [Krumhansl y Kessler](https://doi.org/10.1037/0033-295X.89.4.334) · [Lerdahl y Krumhansl](https://doi.org/10.1525/mp.2007.24.4.329) · [Margulis](https://www.ncbi.nlm.nih.gov/nlmcatalog/101716130) · [Temperley](https://davidtemperley.com/music-and-probability/) |
| Interpretación y emoción | Juslin y Västfjäll distinguen varios mecanismos. Los estudios recogidos de Daikoku et al. y Carraturo et al. atienden a expectativas y variabilidad cultural. Koelsch y Patel quedan como líneas para distinguir correlatos de escucha, predicción y procesamiento musical. La intención sigue bajo control del usuario. | Estudios anotados en el corpus y referencias de ampliación. [Juslin y Västfjäll](https://pubmed.ncbi.nlm.nih.gov/18826699/) · [Daikoku et al.](https://pmc.ncbi.nlm.nih.gov/articles/PMC11075058/) · [Carraturo et al.](https://pubmed.ncbi.nlm.nih.gov/39721138/) · [Koelsch](https://doi.org/10.1038/nrn3666) · [Patel](https://global.oup.com/academic/product/music-language-and-the-brain-9780195123753) |
| Transformación y cine | Lewin, Cohn y Tymoczko proporcionan marcos de relación y parsimonia. Lehman, Murphy y Richards aplican análisis contextual a repertorio audiovisual. Las relaciones modeladas ayudan a proponer pruebas de interpretación. Deducir un motivo o atribuir una autoría queda fuera de lo que permite el cifrado. | Bibliografía y análisis de fragmentos registrados anteriormente. Las tres primeras referencias orientan la revisión teórica pendiente. [Lewin](https://global.oup.com/academic/product/generalized-musical-intervals-and-transformations-9780195317138) · [Cohn](https://www.jstor.org/stable/843871) · [Tymoczko](https://doi.org/10.1126/science.1126287) · [Lehman](https://doi.org/10.30535/mto.19.4.2) · [Murphy](https://mtosmt.org/issues/mto.22.28.1/mto.22.28.1.murphy.php) · [Richards](https://mtosmt.org/issues/mto.16.22.1/mto.16.22.1.richards.html) |
| Modelos y corpus recientes | Harrison aporta código para separar perspectivas de expectativa. AugmentedNet aborda tareas tonales sobre representaciones simbólicas. Los corpus de Gotham y DCML aportan anotaciones de partitura, centros y cadencias que permiten separar una prueba de análisis de una prueba de creatividad. El repertorio tonal y las licencias limitan el traslado al producto. | Repositorios, documentación y citas de los estudios consultados. Las partituras y anotaciones externas quedan fuera de la distribución. [Harrison](https://github.com/pmcharrison/hvr-analyses) · [Nápoles López](https://github.com/napulen/AugmentedNet) · [When in Rome](https://github.com/MarkGotham/When-in-Rome) · [Hentschel et al., 2025](https://github.com/DCMLab/distant_listening_corpus) |

### Banco, evaluación y siguiente ciclo

El [banco de 26 materiales](../research/cognition-cases-2026-12-11.json) separa 10 casos de diagnóstico y 16 de reserva de estructura propia. Incluye modos, bajos ajenos, armonía cromática sin centro único, acordes aislados, cambio de región y una entrada que ya termina en su acorde de apoyo. Ambos grupos son ejercicios del mismo ciclo. La reserva sirve de control interno. Las transposiciones comprueban simetría e invariantes de implementación, de modo que no aumentan el número de ejemplos musicalmente independientes.

| Dimensión | Observación actual | Evidencia que aún requiere escucha |
| --- | --- | --- |
| Coherencia, identidad y continuidad | Reaparición exacta, alturas nuevas, bajo escrito retenido, notas comunes, movimiento estimado y destinos. | Adecuación al fraseo, conservación de una melodía real y función efectivamente percibida. |
| Intención e interés | Objetivo escogido, abstención ante contraste o centro ambiguo, tipo de cambio audible que se quiere probar. | Familiaridad, sorpresa y comodidad en el instrumento, como valoraciones separadas. |
| Conducción y economía | Disposición del piano, bajo más grave y número de eventos añadidos. | Si prolongar, rearticular o cambiar la inversión ayuda más que añadir un evento. |
| Diversidad, justificación y utilidad | Contornos, coincidencia de primera idea, hechos citados y diferencia entre alternativas. Las propuestas contrastadas siguen siendo reproducibles. | Comprensión de la justificación, cuál tocaría primero y tiempo hasta volver a componer. |

Ejecución reproducible desde el repositorio con Node 22:

```bash
node tests/context-anchored-returns.cjs
node audit/observatorio-cognicion.cjs > comparativa.json
node audit/exportar-comparaciones-midi.cjs comparativa.json MIDI
```

La regresión valida **312** entradas transpuestas, con **156** retornos y **156** controles de abstención. La revisión de referencia falla en el primer retorno modal. La comparativa incluye 550 conjuntos de tres propuestas por versión con referencias y un experimento de selección separado. Los seis pares MIDI usan el mismo material original y voicing inicial, piano, velocidad y ventana de seis pulsos para la continuación. Cinco comparan los retornos y uno repite ambos archivos como control. La duración larga de un solo acorde es una condición comparativa del experimento, independiente de la escucha normal de la app.

Validación técnica local. Node `22.23.5` y Chromium completaron las **43 comprobaciones** del flujo de fiabilidad, incluidas las 15 configuraciones responsive, render de piano a 44,1 y 48 kHz, arranque sin conexión y actualización de PWA. La caché del candidato es `cinematico-studio-v101`. El compilador determinista de Max vuelve a empaquetar el mismo motor y valida el contenido del AMXD y de sus ZIP. Los perfiles y la selección por omisión de Max conservan sus salidas. Las pruebas de Max son estructurales y simuladas. El acceso a un teléfono físico y a Ableton Live sigue pendiente.

Siguiente estudio propuesto. Usar el [protocolo ciego existente](../research/listening-pilot/README.md) con músicos que puedan tocar las ideas. Comparar tres acciones sobre el mismo contexto, prolongar o pausar, recuperar un acorde y seguir una ruta larga. Contrabalancear el orden, mantener timbre, pulso y material inicial, y añadir una segunda ronda con una melodía real aportada por el músico. Registrar por separado coherencia, novedad, facilidad de ejecución y cuál permite seguir componiendo. Someter a esa prueba también los casos en que diferenciar contornos altera un pedal o un cromatismo interno. No se realizó escucha humana en este ciclo. El proyecto necesita ese resultado antes de alterar pesos estilísticos o de introducir un modelo general de memoria y segmentación.

## 11 de diciembre de 2026 · Validación independiente y criterio compositivo

La referencia publicada sigue en `80c145af5ff3cc326960189a13c522ac5df7ac53`. El candidato que se puso a prueba es `dfef4ff473a9c84053125fa1a161b0a51a17f1da`. La consulta de GitHub al iniciar el ciclo confirmó que la PR #43 seguía en borrador y que `main` carecía de revisiones posteriores. Los trabajos de las PR #35 y #37 aportaron el banco y los prototipos de memoria y economía. La búsqueda modal de la #36 queda como investigación. La #39 y su consolidación en la #41 establecen la separación entre hechos de contexto y selección de rutas.

### Fase 1 · Qué falló y qué se corrigió

| Caso de nueva autoría | Hallazgo en #43 | Corrección y límite |
| --- | --- | --- |
| `G7 C/G F/G G7 C/G F/G` | Promueve `G7` como apoyo mixolidio. `G7→C/G` también presenta una llegada local hacia Do, incluso con Sol en el bajo. | Deja de promover el retorno modal cuando otro centro candidato recibe una llegada desde una dominante de séptima o novena, o llegadas triádicas repetidas. Una relación triádica aislada se trata con menor fuerza. Se conservan las lecturas posibles en el análisis experimental. |
| `Gmaj7 Am7 D7 Gmaj7 Am7 D9` | Recomienda volver a `Gmaj7` después de la misma preparación y núcleo dominante que el músico ya oyó. | Se omite la promoción del retorno al mismo acorde cuando ya se escribió la preparación equivalente y se conserva el bajo de dominante. Cambiar séptima por novena no crea por sí solo una nueva preparación. No se descarta la repetición como decisión compositiva. |
| `Db Ebm Ab7 Bbm Cb Ab7` | Con intención de llegada, antepone `Db` aunque `Ab7` ya tuvo una salida hacia `Bbm`. | Si la última respuesta funcional observada fue V–vi o V–VI, se mantiene abierta la elección del destino. La cadencia engañosa es una posibilidad escrita. Su efecto perceptivo requiere contexto temporal y ejecución. |

Antes de la corrección se observaron siete promociones contrarias a los criterios registrados, 84 fallos al transponer los siete casos. Después pasan los 576 casos derivados y las 312 regresiones anteriores. Se conservaron los seis retornos breves fundamentados del banco nuevo. Los controles incluyen bajos alternados, intercambio mayor y menor deliberado, dominantes suspendidas, una sola sonoridad, paralelismos cromáticos y una intención explícita de contraste. El alcance es la promoción del retorno breve en Crear. Las rutas históricas siguen disponibles cuando este se abstiene. La abstención global pertenece al experimento de selección.

### Fases 2–3 · Identidad y recursos de desarrollo

El [laboratorio](../audit/compositional-criteria.cjs) reutiliza la memoria de la PR #37. Distingue la sonoridad exacta con su bajo, notas comunes, recurrencias literales de una célula, posibles pedales y vocabulario de la idea. Conserva hipótesis tonales y modales, además de la lectura de los tres últimos eventos cuando el material es suficientemente largo. Esa ventana aporta una lectura reciente para comparar. Carece de autoridad para establecer un cambio de centro. Los pulsos solo aparecen como hechos si están anotados explícitamente en un caso. Alturas comunes en dos cifrados permiten ensayar un enlace sin presumir que una voz real las mantuvo.

| Qué hacer con la información | Ejemplo | Decisión del laboratorio |
| --- | --- | --- |
| Conservar el material | `Bbadd9/F` repetido | Probar sostener esa disposición, con su bajo Fa, antes de añadir otro acorde. |
| Transformar un rasgo | `Fm7 Abmaj7 Fm7/C` | Recuperar el bajo Fa de una disposición previa. Se mantiene la armonía superior. |
| Introducir contraste | `Bmaj9 C#/B Bmaj7 C#/B D#m/B C#/B` | Ensayar cambiar la tercera de `C#/B`, manteniendo el bajo Si, porque el músico pidió contraste. Se excluye ese recurso si cambia la tercera escrita en el bajo. |
| Mantener la escucha abierta | `Bm7 Gmaj7 Aadd9` | Abstenerse de una intervención priorizada con este vocabulario y la información disponible. |

`C Dm7 G7 C Dm7 G7` y `Cm Abmaj7 C/E Fm Cm G7` terminan en `G7`. Bajo la misma intención de llegada, el primer contexto permite cambiar el pulso del gesto repetido y el segundo deja abierta la elección de tercera y destino. El motor experimental se abstiene en el segundo. La comparación separa el último acorde de la memoria del discurso.

Se compararon continuidad, recuperación, prolongación, inversión, variación por una altura, cambio de color, alteración del pulso y silencio. Un retorno añade un evento. Una inversión o un cambio de tercera se ensayan como sustitución declarada del último evento. Sostener y descansar son acciones con cero acordes añadidos. Las propuestas de desplazamiento de región, resolución parcial y movimiento de voces internas independiente quedan como líneas de investigación. Requieren evidencia que distinga las intenciones y una realización capaz de conservar la melodía y la articulación aportadas.

### Fases 4–5 · Discurso, expectativa y emoción

- **Interpretación musicológica.** Schönberg y Caplin relacionan la presentación, la repetición y la continuación con el desarrollo de una idea. Las descripciones de período y frase en Open Music Theory muestran que el análisis necesita melodía, ritmo y cadencia. El capítulo de forma popular muestra que una transición o un contraste desempeñan papeles distintos en diferentes esquemas. El laboratorio registra recurrencia y llegada armónica como indicios, sin deducir una forma ni una culminación. Se leyeron los capítulos disponibles. Los dos libros quedan como bibliografía para consulta primaria. [Schönberg](https://www.faber.co.uk/product/9780571196589-fundamentals-of-musical-composition/) · [Caplin](https://global.oup.com/academic/product/classical-form-9780195104806) · [Funciones temáticas](https://github.com/OpenMusicTheory/OpenMusicTheory.github.io/blob/a907aa015f7ec54b925ddb070d2d36aecd0dc705/themeFunctions.md) · [Forma popular](https://github.com/OpenMusicTheory/OpenMusicTheory.github.io/blob/a907aa015f7ec54b925ddb070d2d36aecd0dc705/popRockForm-functions.md)
- **Evidencia científica y teoría de la escucha.** Lerdahl y Jackendoff ofrecen una distinción entre agrupación, métrica y jerarquía que ayuda a separar observaciones. Meyer y Huron ofrecen marcos de expectativa y Margulis sitúa la repetición como fenómeno de escucha. Cheung et al. estudian interacción de sorpresa e incertidumbre en placer, y los trabajos de 2025 que el Observatorio ya reseñó analizan estabilidad y efectos de contexto. Estas publicaciones orientan un ensayo de interpretación. La elección creativa de un músico y su respuesta afectiva necesitan sus propias medidas. Los textos primarios externos consultados por URL volvieron a quedar limitados por el proxy. [Lerdahl y Jackendoff](https://mitpress.mit.edu/9780262621076/a-generative-theory-of-tonal-music/) · [Cheung et al.](https://doi.org/10.1016/j.cub.2019.09.067) · [Carraturo et al.](https://pubmed.ncbi.nlm.nih.gov/39721138/) · [Fuentes previas](emotion-harmony-study-2026-11-08.md)
- **Decisión de producto.** Se reformularon las justificaciones de Misterio, Tristeza e Inquietud para describir qué se puede probar y escuchar. Las recetas y sus salidas se conservaron. En separado, el selector experimental condiciona la intervención a un gesto elegido y a hechos verificables. El selector puede abstenerse y queda fuera de la aplicación. La utilidad para desbloquearse y la calidad estética siguen pendientes de evaluación con músicos.

### Fases 6–7 · Selección y corpus acumulativo

El selector requiere evidencia de la entrada, compatibilidad con el gesto, una disposición pianística posible si se propone otro cifrado y una intervención distinta de las ya seleccionadas. La selección usa prioridades por tipo de tarea, sin sumar una nota artística. Cada registro explica lo que conserva, cambia, espera, abre o deja incierto. Conservación de bajo, cambios añadidos, clases de altura nuevas y movimiento de clases de altura se registran por separado. La prueba de una disposición a cuatro voces no acredita facilidad de ejecución en guitarra ni un efecto expresivo.

El [banco nuevo](../research/compositional-criteria-corpus.json) incorpora 48 materiales de autoría propia, seis por familia. Hay 16 casos de desarrollo y 32 reservados para contraste dentro del ciclo. El control de coincidencias coteja 870 firmas válidas extraídas de los JSON históricos, incluidas progresiones registradas en resultados previos. Normaliza la transposición y distingue cualidad y bajo. La reserva fue escrita para este ciclo por el mismo evaluador. Su independencia es respecto a los casos de desarrollo y a los corpus anteriores. Se necesita un segundo anotador para una evaluación externa.

| Familia | Nuevos | Meta acumulativa |
| --- | ---: | ---: |
| Tonal | 6 | 80 |
| Modal | 6 | 80 |
| Cromática | 6 | 70 |
| Cinematográfica | 6 | 70 |
| Ambigüedad | 6 | 50 |
| Economía | 6 | 50 |
| No funcional | 6 | 50 |
| Difícil | 6 | 50 |

El selector ofrece cero opciones en **14** materiales, una en **30** y dos en **4**. Su primera elección coincide con la hipótesis anotada en **12/16** de desarrollo y **30/32** de reserva. Hay seis discrepancias para escuchar. Por ejemplo, ante `A9 D/A G/A A9 D/A G/A` propone variar el pulso de la célula mientras la anotación prefería sostener `G/A`. En `Am Em Abm E` se abstiene de cambiar la tercera porque `Em` ya forma parte del material, aunque una transformación diferente podría aportar contraste. Son desacuerdos de elección musical. No se trataron como errores del analizador ni se ajustó el selector para ocultarlos.

### Fase 8 · Arquitectura de los once perfiles

Se contrastaron ocho materiales de reserva en los once perfiles. Los **88 conjuntos** reproducen las rutas anteriores, con sus evidencias de apertura, recurrencia, bajo, transformación y llegada. La comparación estudia la coherencia del modelo en ejercicios originales. Las referencias de cine proceden del expediente previo. [Once perfiles](../research/composer-study-11-profiles-2026-11-08.md) · [Reducciones y observaciones](../research/score-microanalysis-phase1-2026-11-08.json)

| Grupo de problemas | Contraste para la próxima escucha | Evidencia actual |
| --- | --- | --- |
| Williams, Silvestri y Giacchino | Diferenciar una llegada preparada, el impulso de un motivo y la vuelta a su material bajo otro color. | Los expedientes incluyen ejemplos de *Star Wars* y *Back to the Future*, y material documentado de *Up* y *Ratatouille*. El cifrado de ensayo solo registra enlaces y gestos de armonía. |
| Horner, Shore y Elfman | Comparar continuidad de una altura o tema reconocible con el efecto de reelaborar el modo y el registro. | Análisis de cues de *A Beautiful Mind*, escritura temática en *The Lord of the Rings* y testimonios sobre *Edward Scissorhands*. Falta cotejar repertorio independiente para atribuir un perfil de transformación con confianza. |
| Zimmer, Göransson y Newman | Igualar el piano para comparar añadir acordes, cambiar el pulso o dejar resonar y descansar. | *Interstellar*, *Oppenheimer* y *Saving Mr. Banks* ilustran procesos documentados. Un cifrado repetido por sí solo tampoco identifica ritmo, interpretación o estilo. |
| Herrmann y Morricone | Comparar una voz cromática interior, un pedal y un enlace de bajo independiente sobre un material mínimo. | El análisis de *Vertigo* y la documentación sobre *The Mission* y *Once Upon a Time in the West* ofrecen casos de partida. La prueba de motores no verifica que el procedimiento sea distintivo de un autor. |

Queda pendiente conseguir acceso legal a más de una obra con fragmentos analizables para cada perfil. Los casos con entrevistas y los fragmentos publicados tienen distinto peso. Este ciclo no modifica las ponderaciones de los perfiles.

### Reproducción y siguiente decisión

```bash
node tests/independent-continuation-regression.cjs
node audit/evaluate-compositional-criteria.cjs > comparativa.json
node audit/exportar-comparaciones-midi.cjs comparativa.json MIDI --criterio
```

El comparador conserva los resultados publicados, los de #43 antes de la revisión, el candidato corregido y las alternativas experimentales por caso. Los seis pares MIDI cubren prolongación, inversión, transformación, pausa, ritmo y un control idéntico. La parte inicial de cada par comparte alturas, bajo, tempo y duraciones. La duración total está emparejada. Quedan pendientes la escucha con músicos, comparación con sus propias melodías y aceptación en equipos físicos. Antes de activar la abstención global se debe medir si una ruta experimentada ayuda más que la salida actual, y si quedar sin sugerencia ayuda en entradas ambiguas. La prioridad siguiente es ese contraste ciego sobre un lote adicional de casos aportados por músicos y anotados independientemente.

## 11 de diciembre de 2026 · Memoria local y ritmo escrito

Al iniciar el ciclo, `main` seguía en `80c145a` y la PR #43 estaba en borrador en `5b8f795`. Se retomaron las decisiones sobre investigación aislada de las PR #35, #36, #37 y #39 y su integración editorial en la #41. Los 48 materiales del ciclo anterior se conservaron. Se incorporaron [32 nuevos](../research/local-memory-corpus-2026-12-11.json), cuatro por cada una de las ocho familias. Se reservaron 24 para evaluación interna y se usaron ocho para desarrollo. El total llega a **80 de 500**. Se cotejaron 917 firmas de cifrados de los archivos históricos, con comparación de transposición y conservación de cualidad e inversión. Los casos fueron elaborados para este ciclo por un solo evaluador.

### Validación independiente del retorno breve

En `C Dm7 G7 C Dm7 G7 G9` se anteponía `C` porque la comparación del acorde precedente tomaba `G7` como una preparación nueva. La diferencia entre `G7` y `G9` puede modificar una voz, pero una misma fundamental, función potencial y bajo escrito permiten considerar una prolongación de la dominante para esta decisión. Ahora el motor coteja el acorde anterior a ese tramo. La fuente reproduce y conserva los dos acordes. La regla solo interviene si la preparación, el bajo de dominante y el acorde de llegada coinciden con lo ya escrito. Si cambia el bajo, como en `A Bm E7 A Bm E7/D E9`, el retorno breve sigue disponible.

Tres casos originales fallaban antes del ajuste, **36 fallos** al transponerlos. El candidato pasa los **384 controles** nuevos y las **888 comprobaciones** acumuladas de los dos ciclos anteriores. Se validó que la salida se puede volver a analizar y que el material del usuario permanece intacto. Los cambios solo afectan la promoción opcional del retorno en Crear. Las ideas de referencia siguen disponibles al abstenerse de ese retorno. Los once perfiles coincidieron con el borrador anterior en los **88 conjuntos** de la prueba de reserva.

Una comprobación manual posible en el candidato es abrir Crear, dejar la referencia musical sin seleccionar, elegir Alegría e introducir `C Dm7 G7 C Dm7 G7 G9`. Deben aparecer las ideas habituales sin la tarjeta «Prueba una llegada directa» en primer lugar. El control con `A Bm E7 A Bm E7/D E9` debe seguir ofreciendo `A` como primer paso. La cápsula temporal del laboratorio no aparece en la aplicación.

### Hipótesis en el laboratorio

| Hipótesis y recurso | Evidencia aceptada | Resultado y razón para mantenerlo experimental |
| --- | --- | --- |
| Recuperar un apoyo del tramo final | Cambio de bajo seguido de un tramo fijo con dos apoyos y una nota característica. Para la vía tonal, una llegada escrita antes del tramo y una llegada V7/9–I/i reciente a otro centro candidato. | **Cinco** retornos adicionales, tres modales y dos tonales, en 32 materiales. En `C F G7 C Bm7 E7 A E7`, el regreso `E7→A` ya aparece cerca del final. La lectura global puede seguir dando prioridad a Do. La ventana tonal de cuatro eventos es una hipótesis de diseño. Un cifrado incompleto deja abierta la preferencia del músico. |
| Variar el momento del último enlace sin rehacer la armonía | Repetición literal no solapada de dos a cuatro acordes con los mismos pulsos anotados y una subdivisión explícita. | **Cinco** comparaciones con un único ataque trasladado. `Em Bm/E C/E` pasa de `2–1–1` a `2–½–1½` en la segunda repetición. Se conserva la duración y se aplica la misma realización. El cambio puede sentirse como impulso o como más espacio para el último acorde según cómo se toque. |
| Abstenerse de un cambio temporal concreto | Célula ya variada, subdivisión desconocida, imposibilidad de acortar sin borrar un evento o intención incompatible. | Se conserva la interpretación anterior. La ausencia de una intervención exacta deja espacio para un consejo abierto cuando el fragmento ya documenta una célula. |

La lectura global, el tramo reciente y el gesto siguen separados en la salida comparativa. Una dominante terminal igual admite decisiones distintas, por ejemplo `E7→A` en el caso anterior y una espera razonable tras el desvío de `Am Bdim E7 F Dm E7`. El evaluador coteja original, rutas descartadas por el prototipo anterior, resultado del borrador anterior, salida corregida y experimento. Las cifras se refieren a observación y consistencia simbólica. Las transposiciones no se suman al corpus de autoría original.

### Evidencia y límites

- **Análisis musical.** La aceleración armónica y la repetición pueden contribuir a funciones de continuación en ciertos repertorios. La repetición de cifrados y los pulsos de estos casos permiten ensayar un cambio temporal. La melodía, la métrica y la posición formal siguen abiertas. Se cotejó el capítulo didáctico accesible con los estudios ya registrados. [Funciones temáticas](https://github.com/OpenMusicTheory/OpenMusicTheory.github.io/blob/a907aa015f7ec54b925ddb070d2d36aecd0dc705/themeFunctions.md)
- **Cognición y diseño.** Los marcos de Huron, Meyer y Margulis registrados anteriormente permiten plantear preguntas sobre repetición, anticipación y respuesta afectiva. El ensayo cambia el momento de un ataque y deja constantes los acordes, la velocidad de referencia y el instrumento. Con ello se prepara una comparación perceptiva. No se asigna al desplazamiento una emoción o una mejora garantizada. Las consultas directas a los artículos externos volvieron a quedar limitadas por el proxy. [Bibliografía del Observatorio](#fuentes-nivel-de-acceso-e-implicaciones)
- **Perfiles.** Los casos del ciclo sirven para separar conservación de un bajo y desarrollo de una célula, especialmente en las hipótesis de Zimmer, Göransson y Newman. Se mantienen los testimonios y las reducciones ya documentados. Sigue pendiente contrastar partituras de varias obras por autor y revisar si un mismo mecanismo de desarrollo es común a distintas tradiciones. [Dossier de perfiles](../research/composer-study-11-profiles-2026-11-08.md)

### Reproducción y piloto

```bash
node tests/extended-dominant-returns.cjs
node audit/evaluate-local-memory-and-pulse.cjs > comparativa.json
node audit/exportar-comparaciones-midi.cjs comparativa.json MIDI --pulso
CINEMATICO_PILOT_PAIRS=comparativa.json node research/listening-pilot/render.cjs escucha pulso-2026-12-11
```

El último comando requiere servir la aplicación de prueba y usa su piano, con disposición constante, el mismo ajuste de ganancia en A y B y duración total igualada. Genera cinco pares experimentales y un control con grabaciones idénticas. La vista del participante mezcla los pares y contrabalancea A y B. Las respuestas se guardan en local. El registro del coordinador identifica el par y su condición. Esta preparación y el análisis de MIDI son pruebas de realización, con escucha humana pendiente. La próxima comprobación prioritaria es comparar en un instrumento el pulso original y el alternativo, repetir la comparación con una melodía del músico y registrar por separado si la alternativa fue útil para retomar la composición.


## 11 de diciembre de 2026 · Detección frente a selección del ritmo

Se incorpora [la auditoría de selección temporal](../audit/rhythm-selection-trace.cjs), sin alterar el motor ni las prioridades del laboratorio. Distingue la detección de una redistribución exacta, su posición entre las propuestas, el aplazamiento por otra intervención temporal, el consejo genérico y la ausencia de propuesta rítmica.

| Estado | Materiales del último banco |
| --- | ---: |
| Redistribución exacta en primera posición | 5 |
| Redistribución exacta en posición secundaria | 0 |
| Redistribución detectada pero no seleccionada | 0 |
| Consejo rítmico genérico, sin redistribución exacta | 8 |
| Sin intervención rítmica | 19 |

Los 32 materiales se mantienen intactos. Se añaden seis controles diagnósticos (no materiales originales de corpus): una llegada repetida con Calma y con Alegría, una célula ya variada, otra sin subdivisión anotada, otra en la unidad mínima y una intención explícita de Contraste. En `C G7 C G7 C` con pulsos `2–2–2–2–2` y rejilla de medio pulso, Calma prioriza un reposo y deja la redistribución detectada sin seleccionar; Alegría selecciona el cambio temporal. Es una diferencia de hipótesis del selector, no una ley afectiva. Los tres controles de datos temporales insuficientes o ya modificados dejan solo un consejo genérico: conviene no sugerir un cambio preciso ni ignorar el gesto original.

Se ejecutaron los módulos JavaScript reales de la rama y el núcleo de la auditoría en las doce transposiciones de 38 casos (456 comparaciones), con conservación de entrada, número de eventos, duración y desplazamiento de un único ataque en las variantes exactas. Se ejecutó también el autotest del analizador CSV del piloto WAV (nueve controles sintéticos). No se ha ejecutado el CLI Node ni una nueva CI en esta sesión. El corpus permanece en 80/500; las preferencias humanas siguen sin medirse.

```bash
node audit/rhythm-selection-trace.cjs > seleccion-ritmica.json
node research/listening-pilot/analyse.cjs --self-test
node research/listening-pilot/analyse.cjs clave-coordinacion.json respuestas*.csv > resumen.json
```

**Decisión de producto:** conservar el control en manos del músico. No incorporar una encuesta permanente a Crear. Una variante temporal, de aprobarse, debe aprovechar el bloque existente «Prueba otra forma de tocarlo», preservar el original, indicar qué se cambia en una frase y no aparecer como modificación exacta si faltan duraciones o rejilla. La decisión de promover la variante o el reposo requiere comparar utilidad en el instrumento, no solo preferencia por el audio. El siguiente ensayo con melodías propias debe separar intención declarada, continuidad efectiva y conservación percibida de la identidad. No se modifican la PWA, APK, AMXD ni los perfiles.
