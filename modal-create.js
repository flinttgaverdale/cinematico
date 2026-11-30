(function(root){
"use strict";
// Derived from the validated isolated v94 modal laboratory. This optional
// web/Android assistant leaves CinematicoEngine and the three usual routes intact.
const E=root.CinematicoEngine;

// Isolated modal laboratory. The published engine is not modified.
// Modal compatibility is pitch-class evidence, not perceived tonal center.
const MODES=Object.freeze({
 ionian:[0,2,4,5,7,9,11],dorian:[0,2,3,5,7,9,10],
 phrygian:[0,1,3,5,7,8,10],lydian:[0,2,4,6,7,9,11],
 mixolydian:[0,2,4,5,7,9,10],aeolian:[0,2,3,5,7,8,10]
});
const NAMES={ionian:'jónico',dorian:'dórico',phrygian:'frigio',lydian:'lidio',mixolydian:'mixolidio',aeolian:'eólico'};
const COLOR={ionian:[5,11],dorian:[9],phrygian:[1],lydian:[6],mixolydian:[10],aeolian:[2,8]};
const mod=n=>(n%12+12)%12;
const unique=a=>[...new Set(a)];
const pcs=c=>unique([...c.notes,c.bass].map(mod));
const identity=c=>[c.root,c.type,c.bass].join('/');
const signature=p=>p.map(identity).join('|');
const compatible=(ch,scale)=>pcs(ch).every(n=>scale.includes(n));
const quality=mode=>MODES[mode].includes(3)?'m':'';
const collection=(tonic,mode)=>MODES[mode].map(x=>mod(tonic+x));
const isTonic=(c,tonic,mode)=>c.root===tonic&&c.notes.includes(mod(tonic+(quality(mode)?3:4)))&&c.notes.includes(mod(tonic+7));
function parse(E,label){const p=E.parseUserProgression(label);return p.errors.length||p.chords.length!==1?null:p.chords[0]}
function spelledRoot(E,chords,tonic){
 const anchor=chords.find(c=>c.root===tonic);
 const name=anchor?.label.match(/^[A-Ga-g][#♯b♭]?/)?.[0];
 return name?name[0].toUpperCase()+name.slice(1).replace('♯','#').replace('♭','b'):E.spell(tonic);
}
function makePool(E,chords,tonic,mode){
 const scale=collection(tonic,mode),key=spelledRoot(E,chords,tonic);
 const types=['','m','dim','aug','7','maj7','m7','m7b5','dim7','mMaj7'];
 const out=[];
 for(let degree=0;degree<7;degree++)for(const size of [3,4]){
  const root=scale[degree],intervals=Array.from({length:size},(_,i)=>mod(scale[(degree+i*2)%7]-root)).sort((a,b)=>a-b);
  const type=types.find(t=>E.extensionIntervals(t).slice().sort((a,b)=>a-b).join(',')===intervals.join(','));
  if(type===undefined)continue;
  const written=E.spellDegree(tonic,degree,{int:MODES[mode]},key);
  const ch=parse(E,written+type)||parse(E,E.spell(root,!/b|♭/.test(key))+type);
  if(!ch||ch.root!==root||!compatible(ch,scale))continue;
  out.push({...ch,degree:degree+1});
 }
 return out;
}
function withPedal(E,c,tonic,key){
 if(c.bass===tonic)return c;
 return parse(E,c.label.split('/')[0]+'/'+(key||E.spell(tonic)));
}
function evidence(E,original,path,tonic,mode){
 const scale=collection(tonic,mode),characteristic=COLOR[mode].map(n=>mod(n+tonic));
 const links=[original.at(-1),...path];
 const motion=path.map((c,i)=>E.pitchClassMotionEstimate(links[i],c));
 const retained=path.map((c,i)=>c.notes.filter(n=>links[i].notes.includes(n)).length/Math.max(c.notes.length,links[i].notes.length));
 const final=path.at(-1),prior=links.at(-2);
 const dominantArrival=prior.root===mod(tonic+7)&&prior.notes.includes(mod(tonic+11))&&isTonic(final,tonic,mode);
 const witnessed=unique(path.flatMap(pcs)).filter(n=>characteristic.includes(n));
 const bassHeld=links.every(c=>c.bass===links[0].bass)&&unique(links.map(c=>c.root)).length>1;
 return {compatible:path.every(c=>compatible(c,scale)),characteristicPitches:witnessed,characteristicRequired:characteristic,
  anchorReturn:isTonic(final,tonic,mode),finalRootBass:final.bass===tonic,
  dominantArrival,meanRetention:retained.reduce((a,b)=>a+b,0)/path.length,
  motion:motion.reduce((a,b)=>a+b.distance,0),unmatched:motion.reduce((a,b)=>a+b.unmatched,0),
  bassMotion:path.reduce((a,c,i)=>a+Math.min(mod(c.bass-links[i].bass),mod(links[i].bass-c.bass)),0),
  bassHeld,foreign:unique(path.flatMap(pcs)).filter(n=>!scale.includes(n)),scope:'Indicios de cifrado y movimiento mínimo; no confirma voces, pedal sostenido, modo percibido ni cadencia.'};
}
function distinct(path,last){return path.every((c,i)=>identity(c)!==identity(i?path[i-1]:last))}
function score(E,original,path,tonic,mode,intent){
 const ev=evidence(E,original,path,tonic,mode);
 let s=ev.meanRetention*4-ev.motion*.22-ev.unmatched*.35-ev.bassMotion*.09;
 s+=ev.characteristicPitches.length*1.4+Number(ev.anchorReturn)*1.3;
 if(ev.anchorReturn&&path.at(-1).notes.length===3)s+=1.2;
 if(mode!=='ionian'&&ev.dominantArrival)s-=3;
 const past=new Set(original.map(identity));s+=path.filter(c=>past.has(identity(c))).length*.2;
 s+=unique(path.map(c=>c.root)).length*.65;
 // Prefer clear modal syntax over incidental diatonic diminished/secondary-dominant chains.
 const modalRoots={ionian:[5,7],dorian:[5],phrygian:[1],lydian:[2],mixolydian:[10],aeolian:[8]}[mode];
 s+=Number(path.some(c=>modalRoots.includes(mod(c.root-tonic))&&c.notes.includes(mod(c.root+4))))*2.1;
 s-=path.filter(c=>c.type==='dim'||c.type==='m7b5').length*1.8;
 s-=Math.max(0,path.filter(c=>c.notes.length>3).length-1)*.85;
 const chain=[original.at(-1),...path];
 for(let i=1;i<chain.length;i++){
  const a=chain[i-1],b=chain[i];
  if(a.root===b.root)s-=1.35;
  if(b.root!==tonic&&mod(a.root-b.root)===7&&a.notes.includes(mod(b.root-1))&&a.type==='7')s-=2.4;
 }
 const gesture=E.emotionCreativeProfile(intent).creativeGesture;
 if(gesture==='continuity')s+=ev.meanRetention*1.7-ev.motion*.12;
 if(gesture==='opening')s+=Number(path.some(c=>c.type==='maj7'||c.type==='m7'))*.45;
 if(gesture==='expansion')s+=unique(path.map(c=>c.root)).length*.45;
 if(gesture==='delay'||gesture==='uncertainty')s+=Number(!ev.anchorReturn)*1.5;
 return {score:s,evidence:ev};
}
function modalContinuations(E,chords,{tonic,mode,intent='calma',ending='auto',pedal=false}={}){
 if(!Array.isArray(chords)||!chords.length||!chords.every(c=>c&&Array.isArray(c.notes)&&Number.isInteger(c.bass)))return {status:'empty',routes:[]};
 if(tonic===undefined&&mode===undefined){
  const h=E.modalHypotheses(chords);
  // Never resolve competing modal readings automatically.
  if(h.length!==1)return {status:h.length?'ambiguous':'insufficient',hypotheses:h,routes:[]};
  ({tonic,mode}=h[0]);
 }else if(!Number.isInteger(tonic)||tonic<0||tonic>11||!Object.hasOwn(MODES,mode))return {status:'invalid',routes:[]};
 const scale=collection(tonic,mode),sourceCompatible=chords.every(c=>compatible(c,scale));
 // If already mixed or chromatic, a strict modal continuation is an explicit exercise,
 // not a diagnosis. Never silently re-anchor.
 const key=spelledRoot(E,chords,tonic);
 const raw=makePool(E,chords,tonic,mode);
 const pool=pedal?raw.map(c=>withPedal(E,c,tonic,key)).filter(Boolean):raw;
 const last=chords.at(-1),candidates=[];
 const expected=COLOR[mode].map(n=>mod(n+tonic));
 const closed=ending==='closed',open=ending==='open';
 for(const a of pool)for(const b of pool)for(const c of pool){
  const path=[a,b,c];if(!distinct(path,last)||unique(path.map(x=>x.root)).length<2)continue;
  // A contrasting characteristic degree must occur in a non-tonic harmony;
  // for Ionian/Aeolian, require at least one color note, not all seven scale notes.
  if(!path.some(x=>x.root!==tonic&&x.notes.some(n=>expected.includes(n))))continue;
  const ev=evidence(E,chords,path,tonic,mode);
  if(!ev.compatible||closed&&!ev.anchorReturn||open&&ev.anchorReturn)continue;
  const rank=score(E,chords,path,tonic,mode,intent);
  candidates.push({path,...rank});
 }
 candidates.sort((a,b)=>b.score-a.score);
 const selected=[];
 // Ensure real route diversity, not just a changed extension on the same roots.
 for(const item of candidates){
  if(selected.length===3)break;
  if(selected.some(x=>x.path.map(c=>c.root).join(',')===item.path.map(c=>c.root).join(',')))continue;
  if(selected.length<2&&selected.some(x=>x.path[0].root===item.path[0].root)&&candidates.some(x=>x.path[0].root!==selected[0].path[0].root&&((closed||open)||x.evidence.anchorReturn!==selected[0].evidence.anchorReturn)))continue;
  if(selected.length===1&&selected[0].evidence.anchorReturn===item.evidence.anchorReturn&&!closed&&!open&&candidates.some(x=>x.evidence.anchorReturn!==selected[0].evidence.anchorReturn))continue;
  selected.push(item);
 }
 const lastThree=chords.slice(-3);
 return {status:'ready',tonic,mode,sourceCompatible,
  writtenBassPattern:lastThree.length===3&&lastThree.every(c=>c.bass===lastThree[0].bass)&&unique(lastThree.map(c=>c.root)).length>1?lastThree[0].bass:null,
  pedalRequested:pedal,routes:selected.map((x,i)=>({id:'modal-'+(i+1),chords:x.path.map(c=>c.label),...x.evidence,
   original:chords.map(c=>c.label),intent,ending,score:x.score,mode,tonic})),
  scope:'Ejercicio modal no destructivo. La intención cambia prioridades musicales, no predice emoción.'};
}
function parallelModalStudy(E,chords,{tonic,mode,targetMode,ending='closed',pedal=false,intent='calma'}={}){
 if(!chords?.length||!Number.isInteger(tonic)||tonic<0||tonic>11||!Object.hasOwn(MODES,mode)||!Object.hasOwn(MODES,targetMode)||mode===targetMode)return {status:'invalid',routes:[]};
 const sourceScale=collection(tonic,mode),targetScale=collection(tonic,targetMode);
 const changed=targetScale.filter(n=>!sourceScale.includes(n)),removed=sourceScale.filter(n=>!targetScale.includes(n));
 const key=spelledRoot(E,chords,tonic);
 const sourcePool=makePool(E,chords,tonic,mode),targetPool=makePool(E,chords,tonic,targetMode);
 const last=chords.at(-1);
 const apply=p=>pedal?p.map(c=>withPedal(E,c,tonic,key)):p;
 const rank=(path,m)=>score(E,chords,path,tonic,m,intent);
 const shared=targetPool.filter(c=>compatible(c,sourceScale));
 const borrowed=targetPool.filter(c=>!compatible(c,sourceScale)&&c.notes.some(n=>changed.includes(n)));
 const tonicSource=sourcePool.filter(c=>isTonic(c,tonic,mode)&&c.notes.length===3);
 const tonicTarget=targetPool.filter(c=>isTonic(c,tonic,targetMode)&&c.notes.length===3);
 const changedLinks=path=>path.filter(c=>c.notes.some(n=>changed.includes(n))).length;
 const groups={borrow:[],transition:[]};
 for(const a of shared)for(const b of borrowed)for(const c of (ending==='open'?sourcePool.filter(c=>c.root!==tonic):tonicSource)){
  const p=apply([a,b,c]);if(p.some(c=>!c)||!distinct(p,last)||unique(p.map(c=>c.root)).length<2||changedLinks(p)!==1)continue;
  groups.borrow.push({path:p,...rank(p,mode)});
 }
 for(const a of targetPool)for(const b of borrowed)for(const c of (ending==='open'?targetPool.filter(c=>c.root!==tonic):tonicTarget)){
  const p=apply([a,b,c]);if(p.some(c=>!c)||!distinct(p,last)||unique(p.map(c=>c.root)).length<2||changedLinks(p)<2||!p.every(c=>compatible(c,targetScale)))continue;
  groups.transition.push({path:p,...rank(p,targetMode)});
 }
 const routes=Object.entries(groups).flatMap(([kind,items])=>{
  items.sort((a,b)=>b.score-a.score);const top=items[0];if(!top)return [];
  return [{kind,chords:top.path.map(c=>c.label),original:chords.map(c=>c.label),tonic,sourceMode:mode,targetMode,
   evidence:top.evidence,alteredPitchClasses:unique(top.path.flatMap(pcs)).filter(n=>changed.includes(n)),
   sourceCompatible:chords.every(c=>compatible(c,sourceScale)),targetCompatible:top.path.every(c=>compatible(c,targetScale)),
   scope:kind==='borrow'?'Un acorde aporta alturas del modo paralelo; regreso al material de referencia, no modulación confirmada.':'Tramo compatible con el modo paralelo y al menos dos acordes con alturas nuevas; el cambio de modo es una hipótesis creativa.'}];
 });
 return {status:routes.length?'ready':'insufficient',tonic,mode,targetMode,added:changed,removed,routes};
}


const MODAL_INTERVALS=MODES;
function modalHypotheses(chords){
 if(!Array.isArray(chords)||chords.length<3)return [];
 const pcs=new Set(chords.flatMap(c=>[...c.notes,c.bass]).map(mod));
 const characteristic={dorian:9,phrygian:1,lydian:6,mixolydian:10};
 const out=[];
 for(const tonic of new Set(chords.map(c=>c.root))){
  const matches=chords.filter(c=>c.root===tonic);
  // A repeated root with tonic quality, not just a pitch collection or last chord.
  if(matches.length<2)continue;
  for(const [mode,degree] of Object.entries(characteristic)){
   const quality=["dorian","phrygian"].includes(mode)?[3,7]:[4,7];
   if(!matches.some(c=>quality.every(n=>c.notes.includes(mod(tonic+n)))))continue;
   const collection=MODAL_INTERVALS[mode].map(n=>mod(tonic+n));
   const note=mod(tonic+degree);
   if(!pcs.has(note)||![...pcs].every(pc=>collection.includes(pc)))continue;
   const outsideTonic=chords.some(c=>c.root!==tonic&&[...c.notes,c.bass].includes(note));
   if(!outsideTonic)continue; // Locrian deliberately deferred: diminished-tonic ambiguity.
   out.push({tonic,mode,characteristicPitch:note,rootOccurrences:matches.length,
    startsAtAnchor:chords[0].root===tonic,endsAtAnchor:chords.at(-1).root===tonic,
    collectionCoverage:pcs.size,scope:"Colección compatible y ancla escrita recurrente; no confirma un centro modal."});
  }
 }
 return out;
}
const displayNote=pc=>["Do","Re♭","Re","Mi♭","Mi","Fa","Fa♯","Sol","La♭","La","Si"][pc];
function opportunities(chords){
 if(!Array.isArray(chords)||chords.length<3)return [];
 return modalHypotheses(chords).map(h=>{
  const root=spelledRoot(E,chords,h.tonic), minor=quality(h.mode)==="m";
  const label=root+(minor?"m":"");
  return {...h,anchorLabel:label,modeLabel:NAMES[h.mode],noteLabel:displayNote(h.characteristicPitch),
   anchorSupport:Number(h.startsAtAnchor)+Number(h.endsAtAnchor),bassSupport:chords.filter(c=>c.bass===h.tonic).length};
 }).sort((a,b)=>b.anchorSupport-a.anchorSupport||b.bassSupport-a.bassSupport||b.rootOccurrences-a.rootOccurrences);
}
function suggest(chords,reading,intent,ending){
 const h=opportunities(chords).find(x=>x.tonic===reading?.tonic&&x.mode===reading?.mode);
 if(!h)return null;
 // Fixed bass only when actually written across three differing chords.
 const tail=chords.slice(-3);
 const pedal=tail.length===3&&tail.every(c=>c.bass===h.tonic)&&new Set(tail.map(c=>c.root)).size>1;
 const result=modalContinuations(E,chords,{tonic:h.tonic,mode:h.mode,intent,ending,pedal});
 const route=result.routes[0];if(!route)return null;
 return {chords:route.chords,original:route.original,anchor:h.anchorLabel,mode:h.modeLabel,characteristic:h.noteLabel,
  title:"Conservar el color de "+h.anchorLabel,
  action:(route.anchorReturn?"Prueba volver a "+h.anchorLabel:"Prueba continuar sin volver todavía a "+h.anchorLabel)+" manteniendo la nota "+h.noteLabel+".",
  explanation:"Una lectura posible es "+h.anchorLabel+" "+h.modeLabel+". Las notas de esta propuesta encajan en esa colección. Comprueba con tu melodía si ese acorde se siente como punto de apoyo.",
  pedal,anchorReturn:route.anchorReturn,compatible:route.compatible};
}
root.CinematicoModalCreate=Object.freeze({opportunities,suggest});
})(typeof window!=="undefined"?window:globalThis);
