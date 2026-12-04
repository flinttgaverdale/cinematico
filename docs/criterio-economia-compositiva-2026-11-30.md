# Criterio y economía compositiva — 30-11-2026
Extensión de PR #37, base v94. Motor de producción, PR #36, APK y Max no modificados.
## Implementación
audit/compositional-economy.cjs introduce operaciones explícitas append (añadir), hold (prolongar sin acorde nuevo), replayVariant (repetir con variación), replayReduced (repetir reduciendo eventos iguales). El análisis utiliza memoria contextual, sin inferir ritmo, intención no expresada, melodía o preferencias personales.
- Llegada: si el último acorde de séptima dominante prepara un centro candidato con evidencia contextual, propone una sola tríada; no fuerza cierre si falta evidencia.
- Mantener: instrucción de interpretación, sin escribir duración ni generar silencio automáticamente.
- Variar: novena añadida a la última tríada, manteniendo notas, bajo y compatibilidad modal cuando procede.
- Recuperar: retoma material exacto, incluidos bajos slash.
- Simplificar: solo elimina repeticiones consecutivas exactas en una variante explícita; no elimina funciones ni extensiones. La duración total debe decidirla el músico.
- Pedal: conserva bajo escrito comprobado, no deduce duración.
- Desarrollar: recupera células observadas, invita a cambiar su duración.
- Contraste: una relación de tercera con nota común y altura nueva, seguida de material previo; no afirma que el giro sea perceptivamente sorprendente o no funcional.
threeWays adapta estas operaciones a continuidad, transformación, contraste, con reserva de la PR #37 cuando no existe alternativa simple. No garantiza tres alternativas en todos los casos; la ausencia de evidencia no debe rellenarse con sugerencias arbitrarias. UI futura distinguirá repetir de añadir, sin controles adicionales; hold no es una progresión vacía que se deba enviar a audio/MIDI.
## Evaluación
node audit/compositional-economy-evaluation.cjs: 240 casos = 20 familias de prueba x 12 transposiciones; 180 acciones y 60 abstenciones esperadas, cero fallos. 36 llegadas directas: 36 eventos frente a 108 de la primera ruta emocional original (objetivos distintos, no comparación estética). 96 append, 36 hold, 36 replayVariant, 12 replayReduced.
node audit/compositional-economy-adapter-evaluation.cjs: 40 contextos (10 x 4 intenciones), 120 propuestas, 85 append/28 replayVariant/7 hold; 24 reserva, cero errores. Ambas evaluaciones ejecutadas en JS aislado, no CI Node/Playwright. Los datos se guardaron en research/compositional-economy-results-2026-11-30.json y research/compositional-economy-adapter-results-2026-11-30.json.
## Decisión
Conservar como prototipo separado. No afirmar que 240 transposiciones constituyan repertorio independiente, ni utilidad perceptiva. Coste heurístico solo compara candidatos de la misma tarea; no puntuación científica. El criterio aún no optimiza los once perfiles, silencios reales, duración, preferencias de final abierto/cerrado general ni adaptación emocional fina. Algunas terceras cromáticas pueden actuar como preparación funcional (ej. G-E-Am). No añadir automáticamente resultados de replay a la progresión ni enviar hold vacío a MIDI. Próximos pasos: corpus de casos musicales independientes, A/B de acciones, evaluar reserva y sencillez, integrar detrás de la interfaz existente con controles de audio/entrada/Max, CI y prueba física. Sin publicación ni ejecución de Codex.
