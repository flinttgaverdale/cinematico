'use strict';
function run(E,L,M){
 const assert=(v,m)=>{if(!v)throw Error(m)},mod=n=>(n%12+12)%12,key=a=>[...new Set(a)].sort((a,b)=>a-b).join(',');
 const parse=s=>{const p=E.parseUserProgression(s);assert(!p.errors.length,s);return p.chords};
 let catalogs=0,minorRoutes=0,symmetricRoutes=0,acousticRoutes=0,quartal=0,mediants=0,mixture=0;const examples=[];
 for(const id of ['harmonicMinor','melodicMinor','acoustic'])for(let t=0;t<12;t++){
  const scale=L.collection(t,id),pool=L.catalog(E,scale,t);
  assert(pool.length>=20,'catalog too small');
  assert(pool.every(c=>[...c.notes,c.bass].every(n=>scale.includes(n))),'foreign catalog');
  catalogs++;
  if(![0,2,6,9].includes(t))continue;
  if(id==='acoustic'){const source=parse(E.spell(t,false)+'7 '+E.spell(mod(t+2),false)+'7');const r=L.collectionRoutes(E,source,{id,tonic:t});assert(r.routes.length===3&&r.reference===t&&r.tonic===null,'acoustic reference');for(const x of r.routes){assert(x.compatible,'acoustic compatibility');acousticRoutes++}if(t===0)examples.push({id,source:source.map(c=>c.label),routes:r.routes.map(x=>x.chords)});continue;}
  const tonic=E.spell(t,false),source=parse(tonic+'m '+E.spell(mod(t+7),false)+'7');
  for(const ending of ['open','closed']){
   const r=L.collectionRoutes(E,source,{id,tonic:t,ending});
   assert(r.routes.length===3,'minor route count');
   assert(new Set(r.routes.map(x=>parse(x.chords.join(' ')).map(c=>key(c.notes)).join('|'))).size===3,'equivalent minor path');
   for(const x of r.routes){const p=parse(x.chords.join(' '));assert(x.compatible&&p.every(c=>[...c.notes,c.bass].every(n=>scale.includes(n))),'foreign route');assert(x.raisedSeventh&&(id!=='melodicMinor'||x.raisedSixth),'missing color');assert(x.anchorReturn===(ending==='closed'),'ending');minorRoutes++}
   if(t===9&&ending==='closed')examples.push({id,source:source.map(c=>c.label),routes:r.routes.map(x=>x.chords)});
  }
 }
 for(const [id,n] of [['octatonic',3],['wholeTone',2],['hexatonic',4]]){
  const sets=L.symmetricCollections(id);assert(sets.length===n,id+' unique collections');
  for(const [i,scale] of sets.entries()){
   const pool=L.catalog(E,scale);assert(pool.every(c=>c.notes.every(p=>scale.includes(p))),'foreign symmetric catalog');catalogs++;
   const source=[pool[0],pool.find(c=>key(c.notes)!==key(pool[0].notes))];
   const r=L.collectionRoutes(E,source,{id,collectionIndex:i});
   assert(r.status==='ready'&&r.tonic===null,'inferred symmetric tonic');
   const seen=new Set();
   for(const x of r.routes){const p=parse(x.chords.join(' ')),sig=p.map(c=>key(c.notes)).join('|');assert(!seen.has(sig),'duplicate symmetric set path');seen.add(sig);assert(p.every(c=>c.notes.every(n=>scale.includes(n)))&&p.every((c,j)=>key(c.notes)!==key((j?p[j-1]:source.at(-1)).notes)),'symmetric route integrity');symmetricRoutes++}
   assert(id!=='wholeTone'||r.routes.length===1,'false whole-tone diversity');
   assert(L.collectionRoutes(E,source,{id,collectionIndex:i,ending:'closed'}).status==='unsupportedEnding','false closure');
   if(i===0)examples.push({id,source:source.map(c=>c.label),routes:r.routes.map(x=>x.chords)});
  }
 }
 for(let t=0;t<12;t++){
  for(const mode of ['dorian','lydian','mixolydian','aeolian']){
   const scale=M.MODES[mode].map(n=>mod(n+t)),vs=L.quartalVoicings(scale,{low:48,high:84,count:4,bass:36+t});
   assert(vs.length>0,'no quartal voicing');
   for(const v of vs){assert(v.notes[0]===36+t&&v.intervals.every(n=>n===5)&&v.notes.every(n=>scale.includes(mod(n))),'invalid registered quartal stack');quartal++}
  }
  for(const q of ['','m']){const c=parse(E.spell(t,false)+q)[0],ls=L.chromaticThirdLinks(E,c);assert(ls.length===4,'mediant count');for(const x of ls){assert(x.common.length===1&&[2,3].includes(x.motion),'mediant integrity');mediants++}}
  const name=n=>E.spell(mod(t+n),false),p=parse([name(0),name(5),name(5)+'m',name(0),name(2)+'7',name(7)+'7',name(0)].join(' '));
  const m=L.mixtureEvidence(p,t,'ionian',M.MODES);
  assert(m.events[2].classification==='parallelCompatible'&&m.events[2].parallel.includes('aeolian'),'borrow missed');
  assert(m.events[4].classification==='directedChromaticLink'&&m.events[4].appliedDominantPossible,'secondary dominant misclassified');
  assert(m.events[0].classification==='inCollection','false borrowing');mixture+=3;
 }
 assert(L.hypotheses(parse('C E Ab')).some(x=>x.id==='hexatonic'&&x.complete),'hexatonic complete missed');
 assert(L.hypotheses(parse('Caug Daug')).some(x=>x.id==='wholeTone'&&x.complete),'whole tone complete missed');
 assert(L.hypotheses(parse('C')).every(x=>!x.complete),'single chord overclaim');
 return {catalogs,minorRoutes,symmetricRoutes,acousticRoutes,quartal,mediants,mixture,examples,scope:'Symbolic controls only; no auditory validation, timing benchmark or proof of artist style.'};
}
module.exports={run};
if(typeof require!=='undefined'&&require.main===module){
 const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),ctx={};
 vm.runInNewContext(fs.readFileSync(path.join(__dirname,'..','engine.js'),'utf8'),ctx);
 console.log(JSON.stringify(run(ctx.CinematicoEngine,require('./v94-expanded-harmony-laboratory.cjs'),require('./v94-modal-laboratory.cjs')),null,2));
}
