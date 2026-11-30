'use strict';
// Research only. A task is selected explicitly for this laboratory, not inferred
// as the user's creative problem. No storage, duration edits, or MIDI insertion.
const mod=n=>(n%12+12)%12,uniq=a=>[...new Set(a)],pc=c=>uniq([...c.notes,c.bass]);
const exact=c=>[c.root,c.type,c.bass].join(':');
const pitchKey=c=>[c.bass,...uniq(c.notes).sort((a,b)=>a-b)].join(':');
const parse=(E,s)=>{const p=E.parseUserProgression(s);return p.errors.length?[]:p.chords};
const one=(E,s)=>{const p=parse(E,s);return p.length===1?p[0]:null};
const noteRoot=c=>c.label.match(/^[A-Ga-g][#♯b♭]?/)?.[0];
function names(E,chords){
 const known=new Map();for(const c of chords){const n=noteRoot(c);if(n&&!known.has(c.root))known.set(c.root,n)}
 const sharp=chords.some(c=>/[#♯]/.test(c.label))&&!chords.some(c=>/[b♭]/.test(c.label));
 return n=>known.get(n)||E.spell(n,sharp);
}
function directedTarget(E,chords,m){
 const last=chords.at(-1),name=names(E,chords);
 if(!['7','9'].includes(last.type))return null;
 const h=m.centers.find(h=>h.tonic===mod(last.root+5));if(!h)return null;
 const target=one(E,name(h.tonic)+(h.mode==='menor natural'?'m':''));
 const ex=target&&E.continuationExpectation(last,target,m.centers);
 return ex?.kind==='resolution'&&ex.contextual&&ex.rootBass?target:null;
}
function makeResult(chords,task,operation,proposed,action,facts={}){
 return {task,operation,original:chords.map(c=>c.label),chords:proposed.map(c=>c.label),action,facts,
  scope:'Ejercicio opcional de composición a partir del cifrado. No se altera el original ni se infiere duración, emoción o melodía.'};
}
function cost(E,M,chords,path,m){
 const f=M.assess(E,chords,path,m);
 const extra=path.reduce((n,c)=>n+Math.max(0,c.notes.length-3)+Number(c.bass!==c.root&&!c.notes.includes(c.bass)),0);
 return {addedEvents:path.length,novel:f.novel.length,extra,retention:f.retention,motion:f.motion,heldBass:f.heldBass,modal:f.modal,recalls:f.recalls,
  value:path.length*1.1+f.novel.length*.65+extra*.45+f.motion*.12-f.retention*.6};
}
function suggest(E,M,chords,{task='continue',intent='calma'}={}){
 const m=M.memory(E,chords);if(!m)return null;
 const last=chords.at(-1),name=names(E,chords),target=directedTarget(E,chords,m);
 const result=(op,p,action,facts={})=>makeResult(chords,task,op,p,action,facts);
 if(task==='arrival'){
  if(target)return result('append',[target],'Prueba terminar en '+target.label+'. El acorde anterior ya prepara esa llegada.',{directed:true,added:1});
  return null; // No forced tonal center or fictional closure.
 }
 if(task==='open'){
  if(['7','9','sus4','7sus4','dim','dim7','mMaj7'].includes(last.type))
   return result('hold',[],'Prueba mantener '+last.label+' un poco más antes de decidir el siguiente acorde.',{held:last.label,notACadence:true});
  return result('hold',[],'Prueba alargar '+last.label+' antes de decidir si quieres seguir.',{held:last.label,notACadence:true,openUnconfirmed:true});
 }
 if(task==='simplify'){
  const reduced=chords.filter((c,i)=>!i||exact(c)!==exact(chords[i-1]));
  if(reduced.length<chords.length)return result('replayReduced',reduced,'Prueba unir los acordes iguales en una sola armonía, conservando su duración total.',{removed:chords.length-reduced.length});
  return null; // No deletion of distinct harmonic events or defining extensions.
 }
 if(task==='recover'){
  if(chords.length<3||exact(last)===exact(chords[0]))return null;
  const anchor=chords[0];return result('append',[anchor],'Recupera '+anchor.label+', el primer acorde de tu idea.',{recall:true,cost:cost(E,M,chords,[anchor],m)});
 }
 if(task==='vary'){
  // Change only a single written chord in a new replay, never its original.
  // Added color must preserve all existing pitches and the written bass.
  const allowed={'':'add9','m':'madd9'};
  const type=allowed[last.type];if(!type)return null;
  const altered=one(E,noteRoot(last)+type+(last.bass!==last.root?'/'+(last.label.split('/')[1]||name(last.bass)):''));
  if(!altered||altered.bass!==last.bass||!last.notes.every(n=>altered.notes.includes(n)))return null;
  if(m.modal.length&&!m.modal.some(h=>pc(altered).every(n=>h.scale.includes(n))))return null;
  return result('replayVariant',[...chords.slice(0,-1),altered],'Repite tu idea y cambia solo '+last.label+' por '+altered.label+'.',{changedIndex:chords.length-1,originalChord:last.label,addedPitches:pc(altered).filter(n=>!pc(last).includes(n))});
 }
 if(task==='pedal'){
  if(m.tailBass===null)return null;
  const pool=chords.filter(c=>c.bass===m.tailBass&&c.root!==last.root);
  const a=pool.find(c=>exact(c)!==exact(last));if(!a)return null;
  return result('append',[a],'Mantén el bajo de '+name(m.tailBass)+' y recupera '+a.label+' encima.',{bass:m.tailBass,cost:cost(E,M,chords,[a],m)});
 }
 if(task==='develop'){
  const cell=m.repeatedCells.slice().sort((a,b)=>b.length-a.length||a.start-b.start)[0];if(!cell)return null;
  // Recall a previously observed cell, with its exact written basses.
  let p=chords.slice(cell.start,cell.start+cell.length);
  if(exact(p[0])===exact(last))p=p.slice(1);
  if(!p.length)return null;
  return result('append',p,'Recupera este pequeño grupo de acordes. Prueba variar cuánto dura cada uno.',{cell:cell.labels,offset:cell.offset,cost:cost(E,M,chords,p,m)});
 }
 if(task==='contrast'){
  // A single same-quality third relation with a common tone and actual novelty.
  // Avoid a chain of transformations; the second event recalls written material.
  if(!['','m'].includes(last.type))return null;
  const candidates=[3,4,8,9].map(d=>one(E,name(mod(last.root+d))+last.type+(m.tailBass!==null&&mod(last.root+d)!==m.tailBass?'/'+name(m.tailBass):''))).filter(Boolean)
   .filter(c=>c.notes.filter(n=>last.notes.includes(n)).length===1&&pc(c).some(n=>!m.notes.includes(n)));
  const anchor=chords.find(c=>c.root!==last.root&&(m.tailBass===null||c.bass===m.tailBass))||last;
  const paths=candidates.map(c=>[c,anchor]).filter(p=>pitchKey(p[0])!==pitchKey(p[1])).map(p=>({p,c:cost(E,M,chords,p,m)})).sort((a,b)=>a.c.value-b.c.value);
  const best=paths[0];if(!best)return null;
  return result('append',best.p,'Prueba el giro a '+best.p[0].label+' y recupera después '+anchor.label+'.',{cost:best.c,common:last.notes.filter(n=>best.p[0].notes.includes(n))});
 }
 if(task==='continue'){
  const gesture=E.emotionCreativeProfile(intent).creativeGesture;
  if(target&&!['delay','uncertainty','contrast'].includes(gesture))return result('append',[target],'Prueba llegar a '+target.label+' antes de añadir más acordes.',{directed:true,added:1});
  if(target&&['delay','uncertainty'].includes(gesture))return result('hold',[],'Prueba mantener '+last.label+' antes de resolver.',{held:last.label,notACadence:true});
  if(m.tailBass!==null){const p=suggest(E,M,chords,{task:'pedal',intent});return p?{...p,task:'continue'}:null;}
  if(chords.length<2||m.roots.length<2)return result('hold',[],'Prueba cambiar la duración o el registro de '+last.label+' sin añadir otra armonía.',{held:last.label});
  const candidates=chords.slice(0,-1).filter(c=>pitchKey(c)!==pitchKey(last)).map(c=>({p:[c],c:cost(E,M,chords,[c],m)})).sort((a,b)=>a.c.value-b.c.value);
  const best=candidates[0];return best?result('append',best.p,'Prueba volver a '+best.p[0].label+' antes de buscar más acordes.',{cost:best.c}):null;
 }
 return null;
}
// Optional task adapter: keep the previous candidate search as a reserve.
// "hold" and replay operations must not be interpreted as append by a UI.
function threeWays(E,M,chords,intent='calma'){
 const m=M.memory(E,chords);if(!m)return [];
 const planned=[['continuity','continue'],['transformation','vary'],['contrast','contrast']];
 const used=new Set(),out=[];
 let reserve=null;
 const signature=r=>{
  if(r.operation==='hold')return 'hold';
  // A replay differs operationally from an appended path; compare the actual
  // written pitches and basses within the same operation.
  return r.operation+'|'+parse(E,r.chords.join(' ')).map(pitchKey).join('|');
 };
 for(const [id,task] of planned){
  let r=suggest(E,M,chords,{task,intent});
  if(!r||used.has(signature(r))){
   reserve??=M.propose(E,chords,intent);
   const p=reserve.find(x=>x.id===id);
   if(p){
    r=makeResult(chords,task,'append',parse(E,p.chords.join(' ')),p.action,{reserve:true});
    if(used.has(signature(r)))r=null;
   }
  }
  if(r&&!used.has(signature(r))){used.add(signature(r));out.push({...r,id});}
 }
 return out;
}
module.exports={suggest,directedTarget,cost,threeWays};
