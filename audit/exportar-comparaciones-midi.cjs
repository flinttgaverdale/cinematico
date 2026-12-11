'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
require('../engine.js');
const E = globalThis.CinematicoEngine;

const [, , resultsFile, out, mode] = process.argv;
if (!resultsFile || !out) throw Error('Uso: node audit/exportar-comparaciones-midi.cjs COMPARATIVA.json DESTINO [--criterio|--pulso]');
const ids = ['pedal-dorico','vecina-frigia','notas-de-color','llegada-menor','dominante-invertida','ambiguedad-relativa'];
const results = JSON.parse(fs.readFileSync(resultsFile,'utf8'));
const quarter = 480;

function variableLength(value) {
 const bytes = [value & 127];
 while ((value >>= 7) > 0) bytes.unshift((value & 127) | 128);
 return bytes;
}

function midi(original, ending, {beforePulses, endingPulses, silence=0}={}) {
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
  const pulse = index < prefixLength ? beforePulses?.[index]??2 : endingPulses?.[index-prefixLength]??6/ending.length;
  const duration = pulse * quarter;
  assert.ok(Number.isInteger(duration) && duration > 0);
  assert.equal(step.pitches[0] % 12,written[index].bass);
  const pitches = [...new Set(step.pitches)];
  for (const pitch of pitches) body.push(0,0x90,pitch,72);
  for (const [note,pitch] of pitches.entries()) body.push(...variableLength(note === 0 ? duration : 0),0x80,pitch,0);
 }
 body.push(...variableLength(silence*quarter),0xff,0x2f,0);
 const header = Buffer.from([0x4d,0x54,0x68,0x64,0,0,0,6,0,0,0,1,1,0xe0,0x4d,0x54,0x72,0x6b,0,0,0,0]);
 header.writeUInt32BE(body.length,18);
 return Buffer.concat([header,Buffer.from(body)]);
}

const byId=id=>results.rows.find(item=>item.id===id);
function previousTrials() {
 return ids.map(id=>{
  const {input,intent,before,after}=byId(id);
  return {id,input,intent,test:'retorno',original:input,ending:[before[0],after[0]],control:id==='ambiguedad-relativa'};
 });
}
function criteriaTrials() {
 const sections=[
  ['eco-01','prolongación',(c)=>[{chords:Array(3).fill(c.at(-1))},{chords:[c.at(-1)]}]],
  ['eco-04','inversión',(c,idea)=>[{chords:c.slice(-1)},idea]],
  ['dif-05','transformación',(c,idea)=>[{chords:c.slice(-1)},idea]],
  ['ton-05','pausa',(c)=>[{chords:c.slice(-1)},{chords:c.slice(-1),endingPulses:[4],silence:2}]],
  ['amb-01','control',(c)=>[{chords:c.slice(-1)},{chords:c.slice(-1)}]]
 ].map(([id,test,variant])=>{
  const {input,intent,experimental}=byId(id);
  const chords=input.split(' ');
  return {id,input,intent,test,original:chords.slice(0,-1).join(' '),ending:variant(chords,experimental[0]),control:test==='control'};
 });
 const {id,input,intent,pulses}=byId('ton-02');
 const chords=input.split(' ');
 sections.push({id,input,intent,test:'ritmo',original:chords.slice(0,3).join(' '),beforePulses:pulses.slice(0,3),
  ending:[{chords:chords.slice(3),endingPulses:pulses.slice(3)},{chords:chords.slice(3),endingPulses:[1,1,2]}]});
 return sections;
}

function pulseTrials() {
 return results.records.map(({id,procedure,prefixLength,before,after,beforePulses,afterPulses})=>({
  id,input:before.join(' '),test:procedure,original:before.slice(0,prefixLength).join(' '),
  beforePulses:beforePulses.slice(0,prefixLength),control:id==='control',
  ending:[{chords:before.slice(prefixLength),endingPulses:beforePulses.slice(prefixLength)},
   {chords:after.slice(prefixLength),endingPulses:afterPulses.slice(prefixLength)}]
 }));
}

fs.mkdirSync(out,{recursive:true});
const trials=mode==='--pulso'?pulseTrials():mode==='--criterio'?criteriaTrials():previousTrials();
const key = trials.map((trial,index) => {
 const {id,input,intent,test,original,beforePulses,ending}=trial;
 const sounds = ending.map(choice=>midi(original,choice.chords,{beforePulses,...choice}));
 assert.equal(sounds[0].equals(sounds[1]),Boolean(trial.control),'The unchanged comparison is a listening control');
 const sides = index % 2 ? ['after','before'] : ['before','after'];
 const tracks = sides.map((variant,i) => {
  const file = `${String(index+1).padStart(2,'0')}-${i ? 'B' : 'A'}.mid`;
  fs.writeFileSync(path.join(out,file),sounds[variant === 'before' ? 0 : 1]);
  const {chords,endingPulses,silence}=ending[variant === 'before' ? 0 : 1];
  return {file,variant,chords,pulses:endingPulses ?? chords.map(()=>6/chords.length),silence:silence??0};
 });
 return {id,input,intent,test,original,beforePulses,tracks};
});
fs.writeFileSync(path.join(out,'clave-coordinacion.json'),JSON.stringify(key,null,2)+'\n');
console.log(`PASS ${key.length} MIDI pairs, including one identical comparison`);
