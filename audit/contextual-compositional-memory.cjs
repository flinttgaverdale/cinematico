'use strict';
// A transient description of the current musical material, not a user profile.
// No changes to the published engine or to the user's chord symbols.
const mod=n=>(n%12+12)%12,uniq=a=>[...new Set(a)],sig=a=>uniq(a).sort((a,b)=>a-b).join(',');
const pitches=c=>uniq([...c.notes,c.bass].map(mod));
const identity=c=>[c.root,c.type,c.bass].join(':');
const harmony=c=>[c.root,c.type].join(':');
const parse=(E,s)=>{const p=E.parseUserProgression(s);return p.errors.length?[]:p.chords};
const bins=a=>{const out=new Map();a.forEach(x=>out.set(x,(out.get(x)||0)+1));return [...out].map(([value,count])=>({value,count}))};
const spans=(a,key)=>{const out=[];let i=0;while(i<a.length){let j=i+1;while(j<a.length&&key(a[j])===key(a[i]))j++;if(j-i>=2)out.push({start:i,end:j-1,value:key(a[i]),labels:a.slice(i,j).map(c=>c.label)});i=j}return out};
const modes={ionian:[0,2,4,5,7,9,11],dorian:[0,2,3,5,7,9,10],phrygian:[0,1,3,5,7,8,10],lydian:[0,2,4,6,7,9,11],mixolydian:[0,2,4,5,7,9,10],aeolian:[0,2,3,5,7,8,10]};
const colors={dorian:9,phrygian:1,lydian:6,mixolydian:10};
function modalReadings(chords){
 const notes=uniq(chords.flatMap(pitches)),out=[];
 if(chords.length<3)return out;
 for(const tonic of uniq(chords.map(c=>c.root)))for(const [mode,degree] of Object.entries(colors)){
  const tonicChords=chords.filter(c=>c.root===tonic);
  if(tonicChords.length<2||!tonicChords.some(c=>c.notes.includes(mod(tonic+7))&&c.notes.includes(mod(tonic+(['dorian','phrygian'].includes(mode)?3:4)))))continue;
  const scale=modes[mode].map(n=>mod(n+tonic)),character=mod(tonic+degree);
  if(notes.every(n=>scale.includes(n))&&chords.some(c=>c.root!==tonic&&pitches(c).includes(character)))out.push({tonic,mode,scale,character,rootOccurrences:tonicChords.length,bassOccurrences:chords.filter(c=>c.bass===tonic).length});
 }
 return out;
}
function memory(E,chords){
 if(!Array.isArray(chords)||!chords.length||chords.length>8||chords.some(c=>!c?.notes?.length||!Number.isInteger(c.bass)||!Number.isInteger(c.root)))return null;
 const context=E.analyzeCompositionMaterial(chords),n=chords.length;
 const rootSteps=chords.slice(1).map((c,i)=>mod(c.root-chords[i].root));
 const bassSteps=chords.slice(1).map((c,i)=>mod(c.bass-chords[i].bass));
 const common=chords.slice(1).map((c,i)=>pitches(c).filter(p=>pitches(chords[i]).includes(p)));
 const intervals=chords.slice(1).map((c,i)=>E.pitchClassMotionEstimate(chords[i],c));
 const cells=[];
 for(const length of [2,3])for(let i=0;i+length<=n;i++)for(let j=i+length;j+length<=n;j++){
  const a=chords.slice(i,i+length),b=chords.slice(j,j+length);
  if(uniq(a.map(c=>c.root)).length<2)continue;
  const offset=mod(b[0].root-a[0].root);
  if(a.every((c,k)=>c.type===b[k].type&&mod(b[k].root-c.root)===offset&&mod(b[k].bass-c.bass)===offset))cells.push({start:i,repeat:j,length,offset,labels:a.map(c=>c.label),kind:offset?'transposed':'literal'});
 }
 const bassSpans=spans(chords,c=>c.bass).filter(s=>uniq(chords.slice(s.start,s.end+1).map(c=>c.root)).length>1);
 const tail=bassSpans.find(s=>s.end===n-1&&s.end-s.start>=2)||null;
 const readings=modalReadings(chords);
 return {original:chords.map(c=>c.label),notes:uniq(chords.flatMap(pitches)),tonal:context.tonal,centers:E.continuationCenters(context,chords),
  modal:readings,roots:bins(chords.map(c=>c.root)),types:bins(chords.map(c=>c.type)),harmonies:bins(chords.map(harmony)),writtenChords:bins(chords.map(identity)),
  rootSteps,bassSteps,rootStepFrequency:bins(rootSteps.filter(n=>n!==0)),common,intervals,
  repeatedCells:cells,bassSpans,tailBass:tail?.value??null,extensions:chords.filter(c=>c.notes.length>3).length/n,
  sharedThroughout:pitches(chords[0]).filter(p=>chords.every(c=>pitches(c).includes(p))),
  scope:'Describe el cifrado actual, no preferencias personales, melodía, ritmo ni una tónica confirmada.'};
}
function assess(E,chords,path,m){
 const all=[chords.at(-1),...path],links=path.map((c,i)=>{const a=all[i],motion=E.pitchClassMotionEstimate(a,c);
  return {retention:a.notes.filter(n=>c.notes.includes(n)).length/Math.max(a.notes.length,c.notes.length),motion:motion.distance,unmatched:motion.unmatched,
   sameBass:a.bass===c.bass,step:mod(c.root-a.root),foreign:pitches(c).filter(n=>!m.notes.includes(n)),repeat:identity(a)===identity(c),
   recalled:m.harmonies.some(x=>x.value===harmony(c)),recolored:m.roots.some(x=>x.value===c.root)&&!m.harmonies.some(x=>x.value===harmony(c))};
 });
 const pathNotes=uniq(path.flatMap(pitches)),novel=pathNotes.filter(n=>!m.notes.includes(n));
 const motif=E.harmonicMotifEvidence(chords,path),phrase=E.harmonicPhraseEvidence(chords,path,m.centers);
 const modal=m.modal.map(h=>({tonic:h.tonic,mode:h.mode,retained:path.every(c=>pitches(c).every(n=>h.scale.includes(n))),character:pathNotes.includes(h.character)}));
 const parallel=path.flatMap((c,i)=>m.modal.flatMap(h=>{if(pitches(c).every(n=>h.scale.includes(n)))return [];
  const candidates=Object.entries(modes).filter(([mode,steps])=>mode!==h.mode&&pitches(c).every(n=>steps.includes(mod(n-h.tonic)))).map(([mode])=>mode);
  return candidates.length?[{index:i,tonic:h.tonic,modes:candidates}]:[]}));
 const third=path.flatMap((c,i)=>{const a=all[i];return ['','m'].includes(a.type)&&a.type===c.type&&[3,4,8,9].includes(mod(c.root-a.root))&&a.notes.filter(n=>c.notes.includes(n)).length===1?[{index:i,from:a.label,to:c.label}]:[]});
 return {links,novel,modal,parallel,third,recalls:links.filter(l=>l.recalled).length,recolors:links.filter(l=>l.recolored).length,
  rootReuses:path.filter(c=>m.roots.some(x=>x.value===c.root)).length,
  rememberedSteps:links.filter(l=>l.step!==0&&m.rootSteps.includes(l.step)).length,
  retention:links.reduce((a,l)=>a+l.retention,0)/path.length,motion:links.reduce((a,l)=>a+l.motion,0),
  repeats:links.filter(l=>l.repeat).length,rootRepetitions:links.filter(l=>l.step===0).length,distinctRoots:uniq(path.map(c=>c.root)).length,heldBass:m.tailBass!==null&&path.every(c=>c.bass===m.tailBass),
  extensions:path.filter(c=>c.notes.length>3).length,
  recallsCell:motif.gestures.some(g=>g.kind==='recall'||g.kind==='transposition'),
  arrival:phrase.arrivalKind,scope:'Comparación simbólica; no mide preferencia, tensión percibida o emoción.'};
}
function routePool(E,chords,m,intent){
 const out=[],seen=new Set(),last=chords.at(-1);
 const add=label=>{const p=parse(E,label);if(p.length===1&&!seen.has(identity(p[0]))){seen.add(identity(p[0]));out.push(p[0])}};
 const types=['','m','7','maj7','m7','add9','madd9','sus4','dim','m7b5'];
 // Keep written spellings first, including slash basses; prefer established
 // accidental orientation over arbitrary enharmonic names for new chords.
 const rootNames=new Map();for(const c of chords){const match=c.label.match(/^[A-Ga-g][#♯b♭]?/);if(match&&!rootNames.has(c.root))rootNames.set(c.root,match[0]);}
 const useSharp=chords.some(c=>/[#♯]/.test(c.label))&&!chords.some(c=>/[b♭]/.test(c.label));
 const name=r=>rootNames.get(r)||E.spell(r,useSharp);
 chords.forEach(c=>add(c.label));
 for(let d=0;d<12;d++)for(const type of types)add(name(mod(last.root+d))+type);
 for(const r of E.emotionalContinuations(chords,intent))r.chords.forEach(add);
 if(m.tailBass!==null)for(const c of out.slice())if(c.root!==m.tailBass&&['','m','maj7','m7','add9','madd9','sus4'].includes(c.type))add(c.label.split('/')[0]+'/'+name(m.tailBass));
 return out;
}
function score(E,m,features,path,kind,intent){
 const f=features,n=f.novel.length,gesture=E.emotionCreativeProfile(intent).creativeGesture;
 const preserved=f.modal.some(x=>x.retained&&x.character),hasModal=m.modal.length>0;
 let s=f.retention*3-f.motion*.12-f.repeats*3-f.rootRepetitions*1.6-Math.max(0,f.extensions-1)*.8;
 s-=path.filter(c=>['dim','m7b5'].includes(c.type)).length*1.15;
 s+=f.distinctRoots*.4;
 s+=f.rememberedSteps*.35+Number(f.recallsCell)*.7+Number(f.heldBass)*2;
 if(kind==='continuity')s+=f.recalls*.7+f.rootReuses*.35-Math.max(0,n-1)*1.5+Number(preserved)*2.8+Number(f.arrival==='return')*.6+Number(n===1)*.5;
 if(kind==='transformation')s+=Math.min(f.recolors,1)*2.1+Math.min(f.parallel.length,1)*.7+Number(n>=1&&n<=2)*2.2+Number(f.recalls>0)*1.2-Math.max(0,n-2)*1.7;
 if(kind==='contrast')s+=Math.min(n,3)*1.45+Number(f.third.length>0)*2.2-Math.max(0,f.third.length-1)*1.8+Number(f.recalls>0||f.rootReuses>0)*2.5-Math.max(0,n-4)*1.4;
 if(gesture==='continuity')s+=f.retention*1.8-f.motion*.08;
 if(gesture==='delay'||gesture==='uncertainty')s+=Number(['open','suspended','inverted'].includes(f.arrival))*2-Number(['dominant','dominantTriad'].includes(f.arrival))*1.5;
 if(gesture==='opening')s+=Number(path.some(c=>['add9','maj7','madd9'].includes(c.type)))*1.4;
 if(gesture==='arrival')s+=Number(['dominant','dominantTriad','plagal','return'].includes(f.arrival))*2;
 if(gesture==='expansion')s+=uniq(path.map(c=>c.root)).length*.5;
 if(gesture==='contrast')s+=Math.min(n,3)*.65;
 if(gesture==='darkening')s+=Number(path.at(-1).notes.includes(mod(path.at(-1).root+3)))*1.3;
 return s;
}
function candidates(E,chords,m,intent){
 const pool=routePool(E,chords,m,intent),last=chords.at(-1),cache=new Map();
 const measure=(a,b)=>{const k=identity(a)+'>'+identity(b);if(!cache.has(k)){const motion=E.pitchClassMotionEstimate(a,b);cache.set(k,a.notes.filter(n=>b.notes.includes(n)).length/Math.max(a.notes.length,b.notes.length)*3-motion.distance*.15-motion.unmatched*.3)}return cache.get(k)};
 const out=new Map(),add=p=>{if(!p.length||p.some((c,i)=>identity(c)===identity(i?p[i-1]:last))||uniq(p.map(c=>c.root)).length<2)return;const key=p.map(identity).join('|');if(!out.has(key))out.set(key,p)};
 // A bounded beam for each creative task; whole-path assessment happens only at the end.
 for(const kind of ['continuity','transformation','contrast']){
  let beam=[{path:[],score:0}];
  for(let i=0;i<3;i++){
   const next=[];
   for(const state of beam)for(const b of pool){
    const a=state.path.at(-1)||last;if(identity(a)===identity(b))continue;
    const novelty=pitches(b).filter(n=>!m.notes.includes(n)).length,recalled=m.harmonies.some(x=>x.value===harmony(b)),recolored=m.roots.some(x=>x.value===b.root)&&!recalled;
    let s=state.score+measure(a,b)-Number(state.path.some(c=>identity(c)===identity(b)))*1.8-Number(a.root===b.root)*1.8-Number(['dim','m7b5'].includes(b.type))*.9;
    if(kind==='continuity')s+=Number(recalled)*.9-Math.max(0,novelty-1)*1.4-Number(novelty===1)*.35;
    if(kind==='transformation')s+=Number(recolored&&!state.path.some(c=>m.roots.some(x=>x.value===c.root)&&!m.harmonies.some(x=>x.value===harmony(c))))*2+Number(novelty===1)*1.2-Math.max(0,novelty-2)*1.2;
    if(kind==='contrast')s+=(i===0?Math.min(novelty,2)*1.5:Math.min(novelty,1)*.4)+Number(['','m'].includes(a.type)&&a.type===b.type&&[3,4,8,9].includes(mod(b.root-a.root)))*(i===0?2:0.1)+Number(recalled)*(i===2?1.8:.4);
    if(m.tailBass!==null&&b.bass===m.tailBass)s+=kind==='continuity'?3:1.2;
    next.push({path:[...state.path,b],score:s});
   }
   next.sort((a,b)=>b.score-a.score);beam=next.slice(0,24);
  }
  beam.forEach(x=>add(x.path));
 }
 for(const r of E.emotionalContinuations(chords,intent)){const p=parse(E,r.chords.join(' '));if(p.length)add(p)}
 for(let i=0;i+3<=chords.length;i++)add(chords.slice(i,i+3));
 return [...out.values()];
}
function propose(E,chords,intent='calma'){
 const m=memory(E,chords);if(!m||chords.length<3||m.roots.length<2)return [];
 const all=candidates(E,chords,m,intent).map(path=>({path,f:assess(E,chords,path,m)})),chosen=[];
 const kinds=['continuity','transformation','contrast'];
 for(const kind of kinds){
  let eligible=all.filter(x=>!chosen.some(y=>y.path.map(c=>sig(pitches(c))).join('|')===x.path.map(c=>sig(pitches(c))).join('|')))
   ;
  if(kind==='continuity'&&m.tailBass!==null&&eligible.some(x=>x.f.heldBass))eligible=eligible.filter(x=>x.f.heldBass);
  if(kind==='continuity'&&m.modal.length&&eligible.some(x=>x.f.modal.some(h=>h.retained&&h.character)))eligible=eligible.filter(x=>x.f.modal.some(h=>h.retained&&h.character));
  if(kind!=='continuity'&&eligible.some(x=>x.path[0].root!==chosen[0]?.path[0].root))eligible=eligible.filter(x=>x.path[0].root!==chosen[0]?.path[0].root);
  if(kind==='transformation'&&eligible.some(x=>x.f.recalls>0&&x.f.recolors>0&&x.f.novel.length<=2))eligible=eligible.filter(x=>x.f.recalls>0&&x.f.recolors>0&&x.f.novel.length<=2);
  if(kind==='contrast'&&eligible.some(x=>x.f.third.length&&x.f.rootReuses>0&&x.f.novel.length>=2))eligible=eligible.filter(x=>x.f.third.length&&x.f.rootReuses>0&&x.f.novel.length>=2);
  const ranked=eligible.map(x=>({...x,rank:score(E,m,x.f,x.path,kind,intent)-chosen.reduce((n,y)=>n+x.path.filter((c,i)=>y.path[i]?.root===c.root).length*1.3,0)})).sort((a,b)=>b.rank-a.rank);
  const x=ranked[0];if(!x)continue;
  chosen.push({...x,kind});
 }
 return chosen.map(x=>({id:x.kind,chords:x.path.map(c=>c.label),original:m.original,features:x.f,action:x.kind==='continuity'?(x.f.heldBass?'Mantén el mismo bajo y prueba los acordes de arriba.':x.f.recalls?'Prueba recuperar '+x.path.find(c=>m.harmonies.some(h=>h.value===harmony(c))).label+' y enlazarlo con los demás acordes.':'Prueba este enlace conservando las notas comunes.'):x.kind==='transformation'?(x.f.recolors?'Prueba otro color sobre una fundamental que ya utilizas.':'Prueba variar los enlaces sin cambiar toda la idea.'):x.f.third.length?'Escucha el cambio de color entre '+x.f.third[0].from+' y '+x.f.third[0].to+'.':'Escucha cómo cambia la dirección al introducir notas nuevas.',scope:'Propuesta opcional de tres acordes; escucha y decide.'}));
}
module.exports={memory,assess,propose,modalReadings};
