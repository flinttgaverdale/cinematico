'use strict';

const assert = require('node:assert/strict');
const cases = require('../research/cognition-cases-2026-12-11.json');
require(process.env.CINEMATICO_ENGINE || '../engine.js');
const E = globalThis.CinematicoEngine;

function parse(input) {
 const result = E.parseUserProgression(input);
 assert.deepEqual(result.errors, [], input);
 return result.chords;
}

function transpose(chord, semitones) {
 return E.spell(chord.root + semitones) + chord.type +
  (chord.bass === chord.root ? '' : '/' + E.spell(chord.bass + semitones));
}

const options = {allowShortContinuation: true};
let shortCount = 0;
for (const example of cases) {
 const input = parse(example.input);
 const target = example.chord ? parse(example.chord)[0] : null;
 for (let semitones = 0; semitones < 12; semitones++) {
  const chords = semitones ? input.flatMap(chord => parse(transpose(chord, semitones))) : input;
  const snapshot = JSON.stringify(chords);
  const established = E.composerContinuations(chords, example.intent);
  const paths = E.composerContinuations(chords, example.intent, '', options);
  const idea = paths[0];
  assert.equal(idea?.contextualKind, example.kind, `${example.id} +${semitones}`);
  assert.deepEqual(E.composerContinuations(chords, example.intent, '', {...options, ending:'open'}), established);
  if (target) {
   shortCount++;
   const label = semitones ? transpose(target, semitones) : target.label;
   assert.deepEqual(idea.chords, [label]);
   const anchor = chords.find(chord => chord.label === label);
   assert.ok(anchor, 'The return must recover an exact written chord');
   assert.equal(idea.grounding.tonic, anchor.root);
   assert.equal(idea.grounding.mode, example.mode);
   assert.deepEqual(paths.slice(1), established.slice(0, 2));
   if (example.kind === 'modalReturn') {
    assert.ok(chords.every(chord => chord.bass === anchor.bass));
    assert.ok(chords.some(chord => chord.label === idea.grounding.characteristicChord && chord.notes.includes(idea.grounding.character)));
   } else {
    assert.equal(idea.grounding.dominant, chords.at(-1).label);
    assert.equal(E.continuationExpectation(chords.at(-1), anchor).kind, 'resolution');
   }
   const prepared = E.prepareContinuationForAnalysis(chords, idea.chords);
   assert.deepEqual(prepared.chords, [...chords, anchor]);
   const plan = E.composerListeningPlan(prepared.chords, {fullPreview:true, equalChordDuration:true});
   assert.equal(plan.status, 'ready');
   assert.equal(plan.steps.at(-1).pitches[0] % 12, anchor.bass);
  } else {
   assert.deepEqual(paths, established);
  }
  assert.equal(JSON.stringify(chords), snapshot);
 }
}

for (const id of Object.keys(E.COMPOSER_CREATIVE_LENSES)) {
 const chords = parse('Dm7 G/D Dm7 G/D');
 assert.deepEqual(E.composerContinuations(chords, 'calma', id, options), E.composerContinuations(chords, 'calma', id));
}
console.log(`PASS ${cases.length * 12} cases including transpositions, ${shortCount} supported returns, written source and 11 reference profiles preserved`);
