'use strict';
// Auditoría aislada: detección frente a selección de ritmo, sin modificar prioridades.
function audit(E,evaluate,corpus) {
 const assert=(condition,message)=>{if(!condition)throw Error(message);};
 const controls=[
  {id:'control-rest',input:'C G7 C G7 C',intent:'calma',pulses:[2,2,2,2,2],pulseStep:.5,expected:'deferred',reason:'rest'},
  {id:'control-arrival',input:'C G7 C G7 C',intent:'alegria',pulses:[2,2,2,2,2],pulseStep:.5,expected:'primary'},
  {id:'control-varied',input:'Em Bm/E C/E Em Bm/E C/E',intent:'esperanza',pulses:[2,1,1,2,.5,1.5],pulseStep:.5,expected:'generic'},
  {id:'control-no-grid',input:'Em Bm/E C/E Em Bm/E C/E',intent:'esperanza',pulses:[2,1,1,2,1,1],expected:'generic'},
  {id:'control-minimum',input:'Em Bm/E C/E Em Bm/E C/E',intent:'esperanza',pulses:[.5,.5,.5,.5,.5,.5],pulseStep:.5,expected:'generic'},
  {id:'control-contrast',input:'Em Bm/E C/E Em Bm/E C/E',intent:'contraste',pulses:[2,1,1,2,1,1],pulseStep:.5,expected:'absent'}
 ];
 const summarize=(item,offset)=>{
  const initial=E.parseUserProgression(item.input);assert(!initial.errors.length,item.id+' parse');
  const chords=offset?E.parseUserProgression(initial.chords.map(c=>E.spell(c.root+offset)+c.type+(c.root===c.bass?'':'/'+E.spell(c.bass+offset))).join(' ')).chords:initial.chords;
  const before=JSON.stringify(chords), r=evaluate(E,chords,item.intent,item);
  const detected=Boolean(r.rhythm);
  const position=r.selected.findIndex(x=>x.type==='varyRhythm'&&x.operation==='redistribute');
  const generic=r.selected.some(x=>x.type==='varyRhythm'&&x.operation!=='redistribute');
  const blocking=r.selected.find(x=>x.dimension==='time');
  const stage=position===0?'primary':position>0?'secondary':detected?'deferred':generic?'generic':'absent';
  assert(JSON.stringify(chords)===before,item.id+' mutated input');
  assert(position<0||detected,item.id+' selection without detection');
  if(detected){
   const {cell,original,variant,duration,unit}=r.rhythm.evidence;
   assert(original.length===variant.length&&variant.every(n=>n>0),item.id+' event count');
   assert(Math.abs(original.reduce((a,b)=>a+b,0)-duration)<1e-9&&Math.abs(variant.reduce((a,b)=>a+b,0)-duration)<1e-9,item.id+' duration');
   assert(cell.repeat+cell.length===chords.length,item.id+' suffix');
   assert(original.every((n,i)=>Math.abs(variant[i]-n-(i===original.length-2?-unit:i===original.length-1?unit:0))<1e-9),item.id+' shifted attack');
   assert(!r.rhythm.chords.length&&r.rhythm.checks.chordEventsAdded===0,item.id+' adds harmony');
  }
  return {stage,detected,position:position<0?null:position+1,temporalChoice:blocking?.type??null,selected:r.selected.map(x=>x.type)};
 };
 let transposedChecks=0;
 const run=item=>{
  const first=summarize(item,0);
  if(item.expected)assert(first.stage===item.expected,item.id+' expected '+item.expected+', got '+first.stage);
  if(item.reason)assert(first.temporalChoice===item.reason,item.id+' expected competing action');
  for(let n=0;n<12;n++){
   const next=summarize(item,n);
   assert(JSON.stringify(next)===JSON.stringify(first),item.id+' non-invariant at '+n);
   transposedChecks++;
  }
  return {id:item.id,intent:item.intent,...first};
 };
 const rows=corpus.map(run), diagnostics=controls.map(run);
 const totals={primary:0,secondary:0,deferred:0,generic:0,absent:0};
 for(const row of rows)totals[row.stage]++;
 return {corpus:rows.length,diagnosticCases:diagnostics.length,transposedChecks,totals,rows,diagnostics,limitation:'Controles de consistencia simbólica, no evaluación perceptiva. Los diagnósticos no amplían el corpus ni alteran la selección.'};
}

if(require.main===module){
 require('../engine.js');
 const {evaluate}=require('./local-memory-and-pulse.cjs');
 const corpus=require('../research/local-memory-corpus-2026-12-11.json');
 console.log(JSON.stringify(audit(globalThis.CinematicoEngine,evaluate,corpus),null,2));
}
module.exports={audit};
