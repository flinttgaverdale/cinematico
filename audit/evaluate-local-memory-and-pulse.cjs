'use strict';

const assert = require('node:assert/strict');
const {execFileSync} = require('node:child_process');
const path = require('node:path');
const vm = require('node:vm');
const {evaluate} = require('./local-memory-and-pulse.cjs');
const {signature,existingSignatures} = require('./corpus-signatures.cjs');
const file='local-memory-corpus-2026-12-11.json';
const corpus=require('../research/'+file);
const original=require('../research/compositional-criteria-corpus.json');
require('../engine.js');
const E=globalThis.CinematicoEngine;

const previous='5b8f795950929df20588816e5b194c0ed9aeed63';
const published='80c145af5ff3cc326960189a13c522ac5df7ac53';
function engineAt(revision) {
 const code=execFileSync('git',['show',revision+':engine.js'],{cwd:path.join(__dirname,'..'),encoding:'utf8'});
 const context=vm.createContext({});
 vm.runInContext(code,context);
 return context.CinematicoEngine;
}
const draft=engineAt(previous);
const publicEngine=engineAt(published);
const known=existingSignatures(E,[file]);
const earlierSignatures=known.size;
function parse(engine, input) {
 const result=engine.parseUserProgression(input);
 assert.deepEqual(Array.from(result.errors),[],input);
 return result.chords;
}
const routes=(engine,chords,intent)=>engine.composerContinuations(chords,intent,'',{allowShortContinuation:true});
const viewPaths=paths=>paths.map(({title,chords,contextualKind})=>({title,chords,contextualKind:contextualKind||null}));
const transpose=(c,n)=>E.spell(c.root+n)+c.type+(c.root===c.bass?'':'/'+E.spell(c.bass+n));
const stats={};
const records=[];
const rows=corpus.map(item=>{
 const {id,input,intent,split}=item;
 const chords=parse(E,input);
 const key=signature(E,chords);
 assert.ok(!known.has(key),'Repeated or transposed case '+id);
 known.add(key);
 const metric=stats[split]??={contexts:0,tests:0,priorMismatch:0,correctedMismatch:0,localReturns:0,timedTrials:0};
 metric.contexts++;
 const result=evaluate(E,chords,intent,item);
 const choices=result.selected.map(option=>option.operation);
 for(let n=0;n<12;n++) {
  const text=n?chords.map(c=>transpose(c,n)).join(' '):input;
  const written=parse(E,text);
  const before=JSON.stringify(written);
  const old=routes(draft,parse(draft,text),intent)[0]?.contextualKind||null;
  const current=routes(E,written,intent)[0]?.contextualKind||null;
  if(old!==item.short)metric.priorMismatch++;
  if(current!==item.short)metric.correctedMismatch++;
  const next=evaluate(E,written,intent,item);
  metric.tests++;
  assert.equal(next.region?.route.contextualKind,item.local,id);
  assert.equal(Boolean(next.rhythm),item.rhythm??false,id);
  assert.deepEqual(next.selected.map(option=>option.operation),choices,id);
  assert.equal(JSON.stringify(written),before);
  assert.ok(next.selected.length<=3);
  assert.equal(new Set(next.selected.map(choice=>choice.dimension)).size,next.selected.length);
  if(next.region) {
   const [target]=parse(E,next.region.route.chords[0]);
   assert.ok(written.slice(next.region.start).some(chord=>chord.label===target.label));
   if(item.local==='modalReturn')assert.ok(written.slice(next.region.start).every(c=>c.bass===target.bass));
  }
  if(next.rhythm)assert.deepEqual(next.rhythm.evidence,result.rhythm.evidence,id+' has invariant rhythmic evidence');
 }
 if(result.region)metric.localReturns++;
 if(result.rhythm){
  metric.timedTrials++;
  const {cell,variant}=result.rhythm.evidence;
  const labels=chords.map(c=>c.label);
  records.push({id,procedure:'ritmo con los mismos acordes',prefixLength:cell.repeat,before:labels,after:labels,
   beforePulses:item.pulses,afterPulses:[...item.pulses.slice(0,cell.repeat),...variant]});
 }
 return {...item,context:result.baseline.context,
  previousSelector:{selected:result.baseline.selected,alternatives:result.baseline.alternatives,discarded:result.baseline.discarded},
  region:result.region,rhythm:result.rhythm,selected:result.selected,
  published:viewPaths(routes(publicEngine,parse(publicEngine,input),intent)),
  prior:viewPaths(routes(draft,parse(draft,input),intent)),corrected:viewPaths(routes(E,chords,intent))};
});

const control=records[0];
records.push({...control,id:'control',procedure:'par idéntico',afterPulses:control.beforePulses});
const profiles=Object.keys(E.COMPOSER_CREATIVE_LENSES);
const examples=Object.values(Object.groupBy(corpus.filter(item=>item.split==='reserva'),item=>item.family)).map(group=>group[0]);
for(const example of examples)for(const id of profiles){
 const old=draft.composerContinuations(parse(draft,example.input),example.intent,id);
 const current=E.composerContinuations(parse(E,example.input),example.intent,id);
 assert.equal(JSON.stringify(current),JSON.stringify(old),example.id+' '+id);
}
assert.ok(Object.values(stats).every(group=>group.correctedMismatch===0));
console.log(JSON.stringify({published,previous,earlierSignatures,corpusSize:corpus.length+original.length,profileChecks:examples.length*profiles.length,stats,rows,records},null,2));
