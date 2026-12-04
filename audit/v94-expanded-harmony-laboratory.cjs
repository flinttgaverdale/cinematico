'use strict';
// Experimental pitch collection and voice-leading laboratory; no production changes.
const mod=n=>(n%12+12)%12, uniq=a=>[...new Set(a)], key=a=>uniq(a.map(mod)).sort((a,b)=>a-b).join(',');
const COLLECTIONS=Object.freeze({
 harmonicMinor:[0,2,3,5,7,8,11], melodicMinor:[0,2,3,5,7,9,11],
 octatonic:[0,1,3,4,6,7,9,10], wholeTone:[0,2,4,6,8,10],
 hexatonic:[0,1,4,5,8,9], acoustic:[0,2,4,6,7,9,10]
});
const TYPES=['','m','dim','aug','7','maj7','m7','m7b5','dim7','mMaj7','m6','6','add9','madd9','maj9','m9','9','maj7#11','sus2','sus4','7sus4'];
const pcs=c=>uniq([...c.notes,c.bass].map(mod));
const compatible=(c,s)=>pcs(c).every(n=>s.includes(n));
const identity=c=>[c.root,c.type,c.bass].join('/');
const parse=(E,s)=>{const p=E.parseUserProgression(s);return !p.errors.length&&p.chords.length===1?p.chords[0]:null};
function collection(tonic,id){return COLLECTIONS[id]?.map(n=>mod(tonic+n));}
function symmetricCollections(id){
 if(!['octatonic','wholeTone','hexatonic'].includes(id))return [];
 const map=new Map();for(let t=0;t<12;t++){const s=collection(t,id),k=key(s);if(!map.has(k))map.set(k,uniq(s).sort((a,b)=>a-b))}
 return [...map.values()];
}
function catalog(E,scale,tonic=null){
 const out=[];
 for(const r of scale)for(const type of TYPES){
  const notes=E.extensionIntervals(type).map(n=>mod(r+n));
  if(!notes.every(n=>scale.includes(n)))continue;
  const degree=scale.indexOf(r);
  const name=tonic!==null&&scale.length===7?E.spellDegree(tonic,degree,{int:scale.map(n=>mod(n-tonic))},E.spell(tonic,false)):E.spell(r,false);
  const c=parse(E,name+type)||parse(E,E.spell(r,false)+type);
  if(c&&c.root===r&&key(c.notes)===key(notes))out.push(c);
 }
 return out;
}
function hypotheses(chords){
 if(!chords?.length)return [];
 const notes=uniq(chords.flatMap(pcs)),result=[];
 for(const id of ['octatonic','wholeTone','hexatonic'])for(const s of symmetricCollections(id)){
  if(notes.every(n=>s.includes(n)))result.push({id,collection:s,observed:notes.length,complete:notes.length===s.length,
   scope:'Compatibilidad de alturas; no demuestra una organización simétrica ni tónica.'});
 }
 return result;
}
function describe(E,source,path,scale,tonic){
 const joined=[source.at(-1),...path],links=path.map((b,i)=>{
  const a=joined[i],motion=E.pitchClassMotionEstimate(a,b);
  return {common:a.notes.filter(n=>b.notes.includes(n)),motion:motion.distance,unmatched:motion.unmatched,
   rootInterval:mod(b.root-a.root),sameBass:a.bass===b.bass};
 });
 const last=path.at(-1);
 return {compatible:path.every(c=>compatible(c,scale)),foreign:uniq(path.flatMap(pcs)).filter(n=>!scale.includes(n)),
  links,motion:links.reduce((a,b)=>a+b.motion,0),unmatched:links.reduce((a,b)=>a+b.unmatched,0),
  anchorReturn:Number.isInteger(tonic)&&last.root===tonic&&last.notes.includes(mod(tonic+3))&&last.notes.includes(mod(tonic+7)),
  raisedSixth:Number.isInteger(tonic)&&path.some(c=>c.notes.includes(mod(tonic+9))),
  raisedSeventh:Number.isInteger(tonic)&&path.some(c=>c.notes.includes(mod(tonic+11)))};
}
function collectionRoutes(E,source,{id,tonic,collectionIndex=0,ending='auto',intent='calma'}={}){
 if(!source?.length||!Object.hasOwn(COLLECTIONS,id))return {status:'invalid',routes:[]};
 const symmetric=['octatonic','wholeTone','hexatonic'].includes(id);
 if(!symmetric&&(!Number.isInteger(tonic)||tonic<0||tonic>11))return {status:'invalid',routes:[]};
 const scale=symmetric?symmetricCollections(id)[collectionIndex]:collection(tonic,id);
 if(!scale)return {status:'invalid',routes:[]};
 const minor=['harmonicMinor','melodicMinor'].includes(id);
 // Symmetric collections do not inherit a tonal center or closure.
 if(!minor&&ending!=='auto')return {status:'unsupportedEnding',routes:[]};
 // Bound cost: use triads and sevenths; extension catalogue is still available.
 let pool=catalog(E,scale,symmetric?null:tonic).filter(c=>c.notes.length<=4&&!['sus2','sus4','7sus4','6','m6','add9','madd9'].includes(c.type));
 // Cache pitch-class matching for the bounded search.
 const cache=new Map(),link=(a,b)=>{const k=identity(a)+'>'+identity(b);if(!cache.has(k))cache.set(k,E.pitchClassMotionEstimate(a,b));return cache.get(k)};
 const last=source.at(-1),candidates=[];
 if(symmetric){const sets=new Map();for(const c of pool){const k=key(c.notes);if(!sets.has(k)||source.some(x=>identity(x)===identity(c)))sets.set(k,c)}pool=[...sets.values()];}
 const gesture=E.emotionCreativeProfile(intent).creativeGesture;
 for(const a of pool)for(const b of pool)for(const c of pool){
  const path=[a,b,c],joined=[last,...path];
  if(path.some((x,i)=>key(x.notes)===key(joined[i].notes))||uniq(path.map(x=>key(x.notes))).length<2)continue;
  // Don't offer three transpositions of the very same augmented/diminished set.
  if(new Set(path.map(x=>key(x.notes))).size<2)continue;
  const returnMinor=minor&&c.root===tonic&&c.notes.includes(mod(tonic+3))&&c.notes.includes(mod(tonic+7));
  if(ending==='closed'&&!returnMinor||ending==='open'&&returnMinor)continue;
  const observed=uniq(path.flatMap(pcs));
  if(minor&&(!observed.includes(mod(tonic+11))||(id==='melodicMinor'&&!observed.includes(mod(tonic+9)))))continue;
  const motion=path.reduce((n,x,i)=>n+link(joined[i],x).distance,0),unmatched=path.reduce((n,x,i)=>n+link(joined[i],x).unmatched,0);
  const shared=path.reduce((n,x,i)=>n+x.notes.filter(y=>joined[i].notes.includes(y)).length/Math.max(x.notes.length,joined[i].notes.length),0);
  let score=shared*2-motion*.25-unmatched*.5+observed.length*.35;
  score-=Math.max(0,path.filter(x=>x.notes.length>3).length-1)*.7;
  score-=Math.max(0,path.filter(x=>['dim','dim7','aug'].includes(x.type)).length-1)*.7;
  if(minor){score-=path.filter(x=>x.type==='aug').length*2.1;score-=path.filter((x,i)=>x.root===joined[i].root).length*1.1;score-=path.filter(x=>['dim','dim7'].includes(x.type)).length*1.5;}
  score-=path.filter((x,i)=>x.root===joined[i].root).length*.75;
  if(minor&&returnMinor){score+=1;if(c.type==='m')score+=1;if(b.root===mod(tonic+7)&&b.notes.includes(mod(tonic+11))&&['','7'].includes(b.type)){score+=3;if(a.root===mod(tonic+5)||a.root===mod(tonic+2))score+=2.4;if(a.root===mod(tonic+5)&&a.type==='m')score+=1;}}
  if(gesture==='continuity')score+=shared*.7-motion*.12;
  if(gesture==='contrast')score+=observed.filter(n=>!last.notes.includes(n)).length*.5;
  if(gesture==='delay')score+=Number(!returnMinor)*1.1;
  candidates.push({path,score});
 }
 candidates.sort((a,b)=>b.score-a.score);
 const routes=[],seen=new Set(),seenSets=new Set(),firstSets=new Set();
 for(const x of candidates){
  const k=x.path.map(c=>symmetric?key(c.notes):c.root).join('|'),sets=x.path.map(c=>key(c.notes)).join('|');if(seen.has(k)||seenSets.has(sets)||firstSets.has(key(x.path[0].notes)))continue;seen.add(k);seenSets.add(sets);firstSets.add(key(x.path[0].notes));
  routes.push({chords:x.path.map(c=>c.label),original:source.map(c=>c.label),...describe(E,source,x.path,scale,minor?tonic:null),score:x.score});
  if(routes.length===3)break;
 }
 return {status:routes.length?'ready':'insufficient',id,tonic:minor?tonic:null,reference:symmetric?null:tonic,collection:scale,sourceCompatible:source.every(c=>compatible(c,scale)),routes,
 scope:'Ejercicio sobre colección elegida; menor melódica ascendente como colección fija, no regla melódica clásica. No se atribuye tónica a simetrías.'};
}
// One chromatic alteration per parallel-modal color event, with explicit degree provenance.
function mixtureEvidence(chords,tonic,baseMode,modes){
 if(!chords?.length||!Number.isInteger(tonic)||tonic<0||tonic>11||!modes[baseMode])return null;
 const base=modes[baseMode].map(n=>mod(n+tonic));
 const events=chords.map((ch,i)=>{
  const foreign=pcs(ch).filter(n=>!base.includes(n));
  const parallel=foreign.length?Object.entries(modes).filter(([id,scale])=>id!==baseMode&&compatible(ch,scale.map(n=>mod(n+tonic)))).map(([id])=>id):[];
  const next=chords[i+1];
  const applied=!!next&&mod(ch.root-next.root)===7&&ch.notes.includes(mod(next.root-1))&&['','7','9'].includes(ch.type);
  return {index:i,label:ch.label,foreign,parallel,appliedDominantPossible:applied&&foreign.length>0,
   classification:!foreign.length?'inCollection':applied?'directedChromaticLink':parallel.length?'parallelCompatible':'unclassifiedChromatic'};
 });
 return {tonic,baseMode,events,scope:'Préstamos posibles, no fuentes únicas; se conserva la alternativa funcional cuando existe.'};
}
// Same-quality triads a third apart with common tone. No claim of functional mediant.
function chromaticThirdLinks(E,chord){
 if(!chord||!['','m'].includes(chord.type))return [];
 return [3,4,8,9].map(d=>{const b=parse(E,E.spell(mod(chord.root+d),false)+chord.type);
  const common=chord.notes.filter(n=>b.notes.includes(n));
  return {from:chord.label,to:b.label,interval:d,common,motion:E.pitchClassMotionEstimate(chord,b).distance};
 }).filter(x=>x.common.length===1);
}
// Registered quartal structures: keep actual pitches, do not invent chord labels.
function quartalVoicings(scale,{low=48,high=76,count=4,bass=null}={}){
 if(!Array.isArray(scale)||count<3||count>5||!Number.isInteger(low)||!Number.isInteger(high)||low<0||high>127||low>high||bass!==null&&(!Number.isInteger(bass)||bass<0||bass>=low||!scale.includes(mod(bass))))return [];
 const out=[];
 for(let n=low;n<=high;n++){
  const notes=Array.from({length:count},(_,i)=>n+5*i);
  if(notes.at(-1)>high||!notes.every(p=>scale.includes(mod(p))))continue;
  out.push({notes:bass===null?notes:[bass,...notes],upper:notes,intervals:notes.slice(1).map((p,i)=>p-notes[i]),bass,
   pitchClasses:uniq((bass===null?notes:[bass,...notes]).map(mod)),scope:'Disposición registrada por cuartas justas, sin cifrado ni raíz inferida.'});
 }
 return out;
}
module.exports={COLLECTIONS,collection,symmetricCollections,catalog,hypotheses,collectionRoutes,mixtureEvidence,chromaticThirdLinks,quartalVoicings};
