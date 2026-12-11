'use strict';

const {recommend} = require('./compositional-criteria.cjs');

const written = chord => [chord.root,chord.type,chord.bass].join(':');
const total = values => values.reduce((sum,value)=>sum+value,0);
const mod = n => (n%12+12)%12;
const shortReturn = (E, chords, intent) => E.composerContinuations(chords,intent,'',{allowShortContinuation:true})[0];

function finalRegion(E,chords,intent) {
 if(chords.length<5 || shortReturn(E,chords,intent)?.contextualKind) return null;
 const last=chords.at(-1);
 const gesture=E.emotionCreativeProfile(intent).creativeGesture;
 if(gesture==='continuity') {
  // The actual written bass bounds the segment. Never move or strip it.
  const start=chords.findLastIndex(chord=>chord.bass!==last.bass)+1;
  if(start>0 && chords.length-start>=4) {
   const route=shortReturn(E,chords.slice(start),intent);
   if(route?.contextualKind==='modalReturn') return {start,route,signal:'writtenBassSpan'};
  }
 }
 if(gesture==='arrival'&&chords.length>=7&&['7','9'].includes(last.type)) {
  const start=chords.length-4;
  const before=E.tonalHypotheses(chords.slice(0,start)).candidates[0];
  const ending=chords.slice(start);
  const after=E.tonalHypotheses(ending).candidates[0];
  const earlierArrival=before.cadences.some(event=>event.kind==='V–I/i');
  const laterArrival=after.cadences.some(event=>event.kind==='V–I/i'&&['7','9'].includes(ending[event.index-1].type));
  if(before.tonic!==after.tonic && after.tonic===mod(last.root+5) && earlierArrival && laterArrival) {
   const route=shortReturn(E,ending,intent);
   if(route?.contextualKind==='directReturn') return {start,route,signal:'differentWrittenArrivals'};
  }
 }
 return null;
}

function literalRecurrence(chords) {
 const keys=chords.map(written);
 for(let length=Math.floor(keys.length/2);length>=2;length--) {
  const repeat=keys.length-length;
  const final=keys.slice(repeat);
  if(new Set(final).size<=1)continue;
  for(let start=repeat-length;start>=0;start--) {
   if(final.every((key,index)=>key===keys[start+index]))return {start,repeat,length};
  }
 }
 return null;
}

function rhythmicOffset(E,chords,intent,pulses,step) {
 const gesture=E.emotionCreativeProfile(intent).creativeGesture;
 if(!['continuity','opening','expansion','arrival'].includes(gesture))return null;
 if(!Number.isFinite(step)||step<=0||!Array.isArray(pulses)||pulses.length!==chords.length)return null;
 const units=pulses.map(pulse=>pulse/step);
 if(!units.every(n=>n>0&&Number.isSafeInteger(n)))return null;
 const cell=literalRecurrence(chords);
 if(!cell)return null;
 const before=units.slice(cell.repeat);
 if(!before.every((n,index)=>n===units[cell.start+index])||before.at(-2)<=1)return null;
 const variation=before.slice();
 variation[variation.length-2]--;
 variation[variation.length-1]++;
 return {
  type:'varyRhythm',dimension:'time',operation:'redistribute',chords:[],
  phrase:'En la repetición, prueba anticipar la entrada de '+chords.at(-1).label+' y sostenerla un poco más.',
  evidence:{cell,sameWrittenTiming:true,unit:step,original:before.map(n=>n*step),variant:variation.map(n=>n*step),duration:total(before)*step},
  justification:{conserves:'Orden, bajos escritos y duración total.',changes:'Solo se desplaza el último ataque una subdivisión antes.',
   expectation:'La célula vuelve a aparecer con las mismas duraciones anotadas.',opens:'Comparar otro fraseo sin añadir armonía.',
   uncertainty:'La subdivisión se ofrece como prueba. El cifrado y los pulsos no indican acentuación.'},
  checks:{preservesSource:true,chordEventsAdded:0},
  selectionReason:'La recurrencia y la rejilla escrita permiten una comparación con un solo cambio temporal.'
 };
}

function evaluate(E,chords,intent,{pulses,pulseStep}={}) {
 const baseline=recommend(E,chords,intent,{pulses});
 if(!baseline.context)return {baseline,region:null,rhythm:null,selected:[]};
 const region=finalRegion(E,chords,intent);
 const rhythm=rhythmicOffset(E,chords,intent,pulses,pulseStep);
 let selected=baseline.selected.slice();
 if(region) {
  const local=recommend(E,chords.slice(region.start),intent).selected.find(choice=>choice.type==='return');
  if(local) {
   selected=[{...local,phrase:'En el tramo final, prueba volver a '+region.route.chords[0]+'. '+
    (region.signal==='writtenBassSpan'?'Puedes mantener el mismo bajo.':'Ese enlace ya apareció en ese tramo.'),
    evidence:{...local.evidence,regionStart:region.start,signal:region.signal},
    justification:{...local.justification,uncertainty:'El apoyo es local. El comienzo puede tener otra lectura.'},
    selectionReason:'Recupera un acorde escrito en el tramo reciente con evidencia local independiente.'},...selected.filter(c=>c.dimension!=='harmony')].slice(0,3);
  }
 }
 if(rhythm) {
  const time=selected.findIndex(choice=>choice.dimension==='time');
  if(time<0)selected=[...selected,rhythm].slice(0,3);
  else if(selected[time].type==='varyRhythm')selected[time]=rhythm;
 }
 return {baseline,region,rhythm,selected};
}

module.exports={evaluate};
