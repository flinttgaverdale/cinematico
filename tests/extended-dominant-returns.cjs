'use strict';

const assert = require('node:assert/strict');
const cases = require('../research/local-memory-corpus-2026-12-11.json');
require(process.env.CINEMATICO_ENGINE || '../engine.js');
const E = globalThis.CinematicoEngine;

function parse(input) {
 const result = E.parseUserProgression(input);
 assert.deepEqual(result.errors,[],input);
 return result.chords;
}
const transpose = (c,n) => E.spell(c.root+n)+c.type+(c.root===c.bass?'':'/'+E.spell(c.bass+n));
const unexpected = new Map();
for (const item of cases) {
 const input = parse(item.input);
 for(let pc=0;pc<12;pc++) {
  const chords = pc ? parse(input.map(chord=>transpose(chord,pc)).join(' ')) : input;
  const before = JSON.stringify(chords);
  const paths = E.composerContinuations(chords,item.intent,'',{allowShortContinuation:true});
  const kind = paths[0]?.contextualKind||null;
  if(kind!==item.short) unexpected.set(item.id,(unexpected.get(item.id)||0)+1);
  if(kind) assert.ok(chords.some(chord=>chord.label===paths[0].chords[0]));
  paths.forEach(route=>parse(route.chords.join(' ')));
  assert.equal(JSON.stringify(chords),before);
 }
}
assert.deepEqual([...unexpected],[],'Unexpected return decisions and failing transpositions');
console.log(`PASS ${cases.length*12} extended-dominant and local-memory controls across 12 keys`);
