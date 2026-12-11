'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
require('../engine.js');
const E = globalThis.CinematicoEngine;

const [, , resultsFile, out] = process.argv;
if (!resultsFile || !out) throw Error('Uso: node audit/exportar-comparaciones-midi.cjs COMPARATIVA.json DESTINO');
const ids = ['pedal-dorico','vecina-frigia','notas-de-color','llegada-menor','dominante-invertida','ambiguedad-relativa'];
const results = JSON.parse(fs.readFileSync(resultsFile,'utf8'));
const quarter = 480;

function variableLength(value) {
 const bytes = [value & 127];
 while ((value >>= 7) > 0) bytes.unshift((value & 127) | 128);
 return bytes;
}

function midi(original, ending) {
 const source = E.parseUserProgression(original);
 const continuation = E.parseUserProgression(ending.join(' '));
 assert.deepEqual([...source.errors,...continuation.errors], []);
 const written = [...source.chords,...continuation.chords];
 const plan = E.composerListeningPlan(written,{fullPreview:true,equalChordDuration:true});
 assert.equal(plan.status,'ready');
 const prefixLength = source.chords.length;
 const prefix = E.composerListeningPlan(source.chords,{fullPreview:true,equalChordDuration:true});
 assert.equal(prefix.status,'ready');
 const steps = [...prefix.steps,...plan.steps.slice(prefixLength)];
 const body = [0,0xff,0x51,3,0x0f,0x42,0x40,0,0xc0,0];  // 60 BPM, General MIDI acoustic grand
 for (const [index,step] of steps.entries()) {
  const duration = (index < prefixLength ? 2 : 6 / ending.length) * quarter;
  assert.equal(step.pitches[0] % 12,written[index].bass);
  const pitches = [...new Set(step.pitches)];
  for (const pitch of pitches) body.push(0,0x90,pitch,72);
  for (const [note,pitch] of pitches.entries()) body.push(...variableLength(note === 0 ? duration : 0),0x80,pitch,0);
 }
 body.push(0,0xff,0x2f,0);
 const header = Buffer.from([0x4d,0x54,0x68,0x64,0,0,0,6,0,0,0,1,1,0xe0,0x4d,0x54,0x72,0x6b,0,0,0,0]);
 header.writeUInt32BE(body.length,18);
 return Buffer.concat([header,Buffer.from(body)]);
}

fs.mkdirSync(out,{recursive:true});
const key = ids.map((id,index) => {
 const {input,intent,before,after} = results.rows.find(item => item.id === id);
 const sounds = [midi(input,before[0].chords),midi(input,after[0].chords)];
 assert.equal(sounds[0].equals(sounds[1]),id === 'ambiguedad-relativa','The unchanged comparison is a listening control');
 const sides = index % 2 ? ['after','before'] : ['before','after'];
 const tracks = sides.map((variant,i) => {
  const file = `${String(index+1).padStart(2,'0')}-${i ? 'B' : 'A'}.mid`;
  fs.writeFileSync(path.join(out,file),sounds[variant === 'before' ? 0 : 1]);
  return {file,variant,chords:variant === 'before' ? before[0].chords : after[0].chords};
 });
 return {id,input,intent,tracks};
});
fs.writeFileSync(path.join(out,'clave-coordinacion.json'),JSON.stringify(key,null,2)+'\n');
console.log(`PASS ${key.length} MIDI pairs, including one identical comparison`);
