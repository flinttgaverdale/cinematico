'use strict';

const assert = require('node:assert/strict');
const corpus = require('../research/compositional-criteria-corpus.json');
require(process.env.CINEMATICO_ENGINE || '../engine.js');
const E = globalThis.CinematicoEngine;

function parse(input) {
 const result = E.parseUserProgression(input);
 assert.deepEqual(result.errors, [], input);
 return result.chords;
}

const transpose = (c, n) => E.spell(c.root+n) + c.type + (c.root === c.bass ? '' : '/' + E.spell(c.bass+n));
const failures = new Map();
let supported = 0;
for (const example of corpus) {
 const source = parse(example.input);
 for (let n = 0; n < 12; n++) {
  const chords = n ? parse(source.map(c => transpose(c,n)).join(' ')) : source;
  const snapshot = JSON.stringify(chords);
  const paths = E.composerContinuations(chords,example.intent,'',{allowShortContinuation:true});
  for (const route of paths) parse(route.chords.join(' '));
  assert.equal(JSON.stringify(chords),snapshot,example.id);
  if (paths[0]?.contextualKind !== example.short) {
   failures.set(example.id,(failures.get(example.id)||0)+1);
  } else if (example.short) {
   supported++;
   assert.equal(paths[0].chords.length,1);
   const target = parse(paths[0].chords[0])[0];
   assert.ok(chords.some(c => c.label === target.label));
   assert.equal(E.composerListeningPlan([...chords,target],{fullPreview:true}).steps.at(-1).pitches[0]%12,target.bass);
  } else {
   assert.deepEqual(paths,E.composerContinuations(chords,example.intent),'Without a grounded return the existing routes remain available');
  }
 }
}
assert.deepEqual([...failures],[],'Unexpected return decisions, with count of failing transpositions per case');
console.log(`PASS ${corpus.length * 12} independent-corpus checks across 12 keys, ${supported} grounded returns`);
