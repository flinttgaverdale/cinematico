'use strict';
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
require(path.join(root, 'engine.js'));
const engine = global.CinematicoEngine;
const html = readFileSync(path.join(root, 'index.html'), 'utf8');
const clueSource = html.slice(html.indexOf('function continuationClues('), html.indexOf('const routeMarks='));
const clues = new Function('CinematicoEngine', `${clueSource}\nreturn continuationClues;`)(engine);
const parse = source => {
 const result = engine.parseUserProgression(source);
 assert.deepEqual(result.errors, [], source);
 return result.chords;
};

let chordMemory = clues(parse('Dm G Dm F'), {chords:['Dm','Em','G']});
assert.equal(chordMemory.memory, 'Recupera Dm con el mismo bajo.');
assert.equal(chordMemory.firstStep, true);
assert.equal(chordMemory.modal, 'Mantiene el color compatible con D dórico.');
chordMemory = clues(parse('Dm/A G Dm/A F'), {chords:['Dm','Em','F']});
assert.equal(chordMemory.memory, '', 'A written inversion is different');
assert.equal(chordMemory.firstStep, false);
assert.equal(chordMemory.modal, '', 'An inverted repeated chord does not establish a modal anchor');
assert.equal(clues(parse('Dm G Dm F'), {chords:['Dm','Em','F#']}).modal, '', 'Out-of-collection notes suppress the modal hint');
assert.equal(clues(parse('Dm G Dm F'), {chords:['Dm','Am']}).modal, '', 'The characteristic degree must actually be heard');
assert.equal(clues(parse('C F G7'), {chords:['C']}).firstStep, false, 'A complete one-chord route needs no shorter duplicate');
assert.deepEqual(clues(parse('C G'), {chords:['no-es-un-acorde']}), {memory:'',modal:'',firstStep:false});

const samples = require('../research/consolidation-corpus-2026-11-30.json').rows;
assert.equal(samples.length, 200);
let memory = 0, modal = 0, short = 0;
for(const {input} of samples){
 const chords = parse(input), before = JSON.stringify(chords);
 for(const reference of ['', 'williams']){
  const routes = engine.composerContinuations(chords, 'calma', reference);
  const snapshot = JSON.stringify(routes);
  for(const route of routes){
   const hint = clues(chords, route);
   parse(route.chords.join(' '));
   if(hint.memory)memory++;
   if(hint.modal)modal++;
   if(hint.firstStep){
    short++;
    assert.ok(route.chords.length>1, input);
    const audition = [...chords.map(chord=>chord.label),route.chords[0]];
    const plan = engine.composerListeningPlan(audition.flatMap(parse), {fullPreview:true,equalChordDuration:true});
    assert.equal(plan.status, 'ready', input);
    assert.deepEqual(plan.steps.map(step=>step.chord), audition, 'The short audition preserves the original and the first proposed chord');
   }
  }
  assert.equal(JSON.stringify(routes), snapshot, 'The presentation must not change any route');
 }
 assert.equal(JSON.stringify(chords), before, 'The original is never changed');
}
assert.ok(memory>0&&modal>0&&short>0, 'Corpus covers all three clues');
console.log(`PASS ${samples.length} sources, 400 route sets, ${memory} exact returns, ${modal} supported modal continuities, ${short} validated short auditions`);
