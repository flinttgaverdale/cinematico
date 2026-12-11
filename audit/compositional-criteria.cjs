'use strict';

const {memory} = require('./contextual-compositional-memory.cjs');

const harmony = c => `${c.root}:${c.type}`;
const written = c => `${harmony(c)}:${c.bass}`;
const pitches = c => [...new Set([...c.notes,c.bass])];
const isTriad = c => c.type === '' || c.type === 'm';
const isSuspended = c => ['sus2','sus4','7sus4'].includes(c.type);

function observe(E, chords, pulses) {
 const facts = memory(E,chords);
 if (!facts) return null;
 const last = chords.at(-1);
 const past = chords.slice(0,-1);
 const best = facts.tonal.candidates[0];
 const stableArrival = facts.tonal.status === 'suggestive' && last.bass === last.root &&
  best.cadences.some(event => event.kind === 'V–I/i' && event.index === past.length);
 const bass = facts.bassSpans.find(span => span.end === past.length && span.end-span.start >= 2);
 const recentCell = facts.repeatedCells.filter(cell => cell.kind === 'literal' && cell.repeat+cell.length >= past.length)
  .sort((a,b) => b.length-a.length || b.repeat-a.repeat)[0];
 const suppliedRhythm = Array.isArray(pulses) && pulses.length === chords.length && pulses.every(x => Number.isFinite(x) && x > 0);
 const lastAnswer = best.cadences.findLast(event => ['V–I/i','V–vi','V–VI'].includes(event.kind));
 const earlierInversion = past.findLast(c => harmony(c) === harmony(last) && c.bass !== last.bass &&
  c.bassKind !== 'independent' && last.bassKind !== 'independent');
 return {
  original:facts.original,
  observable:{bassMotion:facts.bassSteps, pedalCandidate:bass||null, repeatsLast:Boolean(past.length && written(past.at(-1)) === written(last)),
   repeatedCell:recentCell||null, commonChordTones:pitches(last).filter(note => chords.every(c => c.notes.includes(note))),
   vocabulary:facts.harmonies, writtenBass:last.bass, suppliedPulses:suppliedRhythm ? pulses.slice() : null},
  interpretations:{tonalStatus:facts.tonal.status, tonal:facts.tonal.candidates.map(c => ({tonic:c.tonic,label:c.displayLabel,events:c.cadences})),
   modal:facts.modal, stableArrival, recentDeception:Boolean(['7','9'].includes(last.type) && lastAnswer && lastAnswer.kind !== 'V–I/i'),
   recency:chords.length>=5 ? E.tonalHypotheses(chords.slice(-3)).candidates.map(c => c.displayLabel) : []},
  use:{conserve:facts.original, transform:earlierInversion ? {bassEarlier:earlierInversion.label} : null,
   contrast:isTriad(last) ? {triad:last.label} : null,
   uncertain:['Melodía y agrupación','Duración e intensidad del bajo','Función temática y cierre formal',...(!suppliedRhythm ? ['Ritmo armónico'] : [])]}
 };
}

function makeCandidate(E, chords, type, dimension, phrase, evidence, change = {}) {
 const last = chords.at(-1);
 const changedChord = change.chord;
 const motion = changedChord ? E.pitchClassMotionEstimate(last,changedChord) : null;
 const established = new Set(chords.flatMap(pitches));
 return {
  type, dimension, phrase, evidence,
  operation:change.operation||'interpret', chords:changedChord ? [changedChord.label] : [],
  justification:{conserves:change.conserves||'Cifrado y orden originales.', changes:change.changes,
   expectation:change.expectation, opens:change.opens, uncertainty:change.uncertainty},
  checks:{preservesSource:true, retainsWrittenBass:changedChord ? changedChord.bass === last.bass : null,
   newlyIntroduced:changedChord ? pitches(changedChord).filter(n => !established.has(n)) : [],
   sharedChordTones:changedChord ? last.notes.filter(n => changedChord.notes.includes(n)) : null,
   chordEventsAdded:change.operation === 'append' ? 1 : 0,
   estimatedMotion:motion?.distance??null, unmatched:motion?.unmatched??null,
   playableLayout:changedChord ? E.voicingCandidates(changedChord,'cinematic').length > 0 : null}
 };
}

const priorities = {
 continuity:['return','invert','rest','varyRhythm','hold','varyTone'],
 arrival:['return','varyRhythm','hold','rest'],
 opening:['varyRhythm','varyTone','invert','hold'],
 delay:['hold','varyRhythm'],
 uncertainty:['hold','varyRhythm','varyTone'],
 contrast:['transform'],
 expansion:['varyRhythm','transform'],
 darkening:['varyTone','hold','varyRhythm']
};

function recommend(E, chords, intent, {pulses} = {}) {
 const context = observe(E,chords,pulses);
 if (!context) return {context:null, alternatives:[], discarded:[], selected:[]};
 const {observable:facts,interpretations, use} = context;
 const last = chords.at(-1);
 const choice = E.emotionCreativeProfile(intent).creativeGesture;
 const candidates = [];
 const add = (...args) => candidates.push(makeCandidate(E,chords,...args));
 const decode = label => E.parseUserProgression(label).chords[0];
 const short = E.composerContinuations(chords,intent,'',{allowShortContinuation:true})[0];
 if (short?.contextualKind) {
  const target = decode(short.chords[0]);
  add('return','harmony',short.explanation,short.grounding,{chord:target,operation:'append',
   conserves:'Recupera '+target.label+' del material original.', changes:'Un acorde en el enlace siguiente.',
   expectation:short.contextualKind === 'modalReturn' ? 'El bajo sigue en el apoyo escrito.' : 'La dominante puede llegar al acorde recuperado.',
   opens:'Comparar un regreso breve con un desarrollo largo.',uncertainty:'El cifrado no confirma el centro ni la cadencia formal.'});
 }
 if (facts.repeatedCell) {
  const {labels} = facts.repeatedCell;
  add('varyRhythm','time','Vuelve a tocar '+labels.join(' → ')+' cambiando dónde das más tiempo.',facts.repeatedCell,
   {changes:'Redistribución de duraciones.',expectation:'Reaparece el mismo orden armónico.',opens:'Probar otro impulso con la misma célula.',
    uncertainty:facts.suppliedPulses ? 'Los pulsos escritos no indican acentos.' : 'El cifrado no establece las duraciones.'});
 }
 if (facts.repeatsLast || facts.pedalCandidate || interpretations.recentDeception || (choice === 'delay' && isSuspended(last))) {
  const pedal = facts.pedalCandidate && E.spell(facts.pedalCandidate.pc);
  add('hold','time','Prueba sostener '+last.label+(pedal ? ' sobre el bajo de '+pedal : '')+' y escucha antes de cambiar.',
   {repeated:facts.repeatsLast,pedal:facts.pedalCandidate,deception:interpretations.recentDeception,suspension:isSuspended(last)},
   {changes:'Dejar más espacio al acorde actual.',expectation:interpretations.recentDeception ? 'La dominante conserva más de una salida.' : 'Permanece el último apoyo.',
    opens:'Probar una entrada posterior de la melodía o decidir otra salida.',uncertainty:'La duración y la interpretación quedan en manos del músico.'});
 }
 if (interpretations.stableArrival) {
  add('rest','time','Después de '+last.label+', prueba dejar un pequeño silencio antes de seguir.',{arrival:last.label},
   {changes:'Abrir espacio tras el enlace.',expectation:'Hay una llegada armónica escrita.',opens:'Escuchar si el material pide regresar o continuar.',
    uncertainty:'El silencio es un ensayo. La articulación formal aún depende de cómo se toque.'});
 }
 if (use.transform && !facts.pedalCandidate) {
  const target = decode(use.transform.bassEarlier);
  add('invert','bass','Prueba '+target.label+' en lugar del último '+last.label+' para recuperar el bajo anterior.',{previous:target.label},
   {chord:target,operation:'replaceLast',conserves:'Las notas del acorde superior.',changes:'Solo cambia el bajo escrito.',
    expectation:'Recupera una disposición del propio fragmento.',opens:'Escuchar una dirección distinta del bajo.',uncertainty:'Pueden cambiar las voces y el registro en la interpretación.'});
 }
 // Reuse a one-note alteration already present on the same root and bass.
 const color = chords.slice(0,-1).findLast(c => c.root === last.root && c.bass === last.bass && c.notes.length === last.notes.length &&
  c.notes.filter(n => !last.notes.includes(n)).length === 1);
 if (color) {
  add('varyTone','color','Recupera el color de '+color.label+' sobre el mismo bajo.',{previous:color.label},
   {chord:color,operation:'replaceLast',conserves:'Fundamental, bajo y el resto de notas del acorde.',changes:'Una clase de altura se sustituye.',
    expectation:'Vuelve a un color escrito anteriormente.',opens:'Cambiar una sola voz al tocarlo.',uncertainty:'El cifrado no identifica qué voz tocaba la nota.'});
 }
 if (chords.length >= 3 && isTriad(last) && ['contrast','expansion'].includes(choice)) {
  const offset = last.type === 'm' ? '' : 'm';
  const label = last.label.replace(/^[A-G][#♯b♭]?m?/,root => root.replace(/m$/,'')+offset);
  const target = decode(label);
  const changesWrittenBassTone = last.bassKind === 'inversion' && !target?.notes.includes(last.bass);
  if (target && !changesWrittenBassTone && !chords.slice(0,-1).some(c => written(c) === written(target))) {
   add('transform','color','Prueba '+target.label+' en el último lugar y compara el cambio de tercera.',{from:last.label,to:target.label},
    {chord:target,operation:'replaceLast',conserves:'Fundamental, quinta y bajo escrito cuando pertenecen al nuevo acorde o están indicados con barra.',
     changes:'La tercera cambia de color.',expectation:'El contraste aparece dentro del mismo apoyo.',opens:'Probar otra dirección con dos notas en común.',
     uncertainty:'La melodía original podría explicar si el giro sirve.'});
  }
 }
 const order = priorities[choice] || [];
 const selected = [];
 const discarded = [];
 for (const candidate of candidates) {
  if (!order.includes(candidate.type)) discarded.push({type:candidate.type,reason:'La intervención no responde al gesto elegido.'});
  else if (candidate.checks.playableLayout === false) discarded.push({type:candidate.type,reason:'No hay una disposición de piano que conserve el bajo y las notas necesarias.'});
 }
 for (const type of order) {
  const candidate = candidates.find(c => c.type === type && c.checks.playableLayout !== false);
  if (!candidate) continue;
  if (selected.length === 3 || selected.some(c => c.dimension === candidate.dimension)) {
   discarded.push({type,reason:'Ya hay una intervención sobre la misma dimensión o suficientes opciones.'});
  } else {
   selected.push({...candidate, selectionReason:'Intervención de '+candidate.dimension+' fundamentada en el material y compatible con el gesto elegido.'});
  }
 }
 return {context, alternatives:candidates, discarded, selected};
}

module.exports = {observe,recommend};
