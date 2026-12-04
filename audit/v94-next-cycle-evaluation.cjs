'use strict';
// Predeclared evaluation contexts; not used to choose the candidate's weights.
// Original chord examples, not score excerpts or perceptual ground truth.
function run(E,A,S,W){
 const assert=(x,m)=>{if(!x)throw Error(m)};
 const parse=(e,s)=>{const x=e.parseUserProgression(s);assert(!x.errors.length,s+' '+x.errors.join(' '));return x.chords};
 const id=c=>[c.root,c.type,c.bass].join('/');
 const identity=(e,r)=>r.chords.flatMap(s=>parse(e,s)).map(id).join('|');
 const output=(e,r)=>r.map(x=>identity(e,x));
 const cases=[
 ['Gm C Gm C','dorian',7],['Eb F Eb F','lydian',3],['F#m G F#m G','phrygian',6],
 ['Bb Ab Eb Bb','mixolydian',10],['Cm Fm G7 Cm',null,0],['A Bm E7 A',null,0],
 ['C G',null,0],['Bdim C Bdim C',null,0],['Dm G Dm G/B','dorian',2],
 ['Am D Am D/F#','dorian',9],['F#m G F#m G/G#',null,0],['C5 D5 C5 D5',null,0]
 ];
 let modalChecks=0;
 for(const [s,mode,tonic] of cases){
  const c=parse(A,s);
  for(let k=0;k<12;k++){
   const shifted=c.map(x=>({...x,root:(x.root+k)%12,bass:(x.bass+k)%12,notes:x.notes.map(n=>(n+k)%12)}));
   const m=A.modalHypotheses(shifted);
   assert(mode?m.some(x=>x.mode===mode&&x.tonic===(tonic+k)%12):!m.length,s+' modal '+k+' '+JSON.stringify(m));modalChecks++;
  }
  const b=E.tonalHypotheses(c),a=A.tonalHypotheses(c);
  assert(JSON.stringify(b.candidates)===JSON.stringify(a.candidates)&&b.status===a.status,s+' legacy tonal ranking changed');
 }
 const corpus=[
 ['F# Bm/D E7 Amaj7','nostalgia','auto'],['Gm Ab/G Cm/G D7','tension','open'],
 ['Bbmaj7 D7 Gm9 Ebm','asombro','auto'],['Ebm Ab Ebm Gb','calma','auto'],
 ['F/A Bb Bbm F/C C7','esperanza','closed'],['Am E/G# Fmaj7 Dm/F E7','epica','closed'],
 ['Dmaj7#11 E/D Dmaj7#11 E/D','contraste','open'],['Abm E B F#sus4','ternura','auto']
 ];
 const moods=Object.keys(E.EMOTION_CREATIVE_PROFILES);
 let emotionalContexts=0,unchangedEmotion=0,dimensions=0;
 for(const [source] of corpus){
  const c=parse(E,source);
  for(const mood of moods){
   const b=E.emotionalContinuations(c,mood),a=A.emotionalContinuations(c,mood);
   assert(JSON.stringify(output(E,b))===JSON.stringify(output(A,a)),source+' '+mood+' additive changed routes');
   for(const r of a){
    const d=r.expressiveDimensions;
    assert(d&&d.continuity.meanRetention>=0&&d.continuity.meanRetention<=1&&d.novelty.newPitchClasses>=0&&d.novelty.newPitchClasses<=12,'dimension range');
    assert(!d.expectation.events.some(x=>x.kind==='none'&&x.contextual),'none must not be contextual');
    dimensions++;
   }
   emotionalContexts++;unchangedEmotion++;
  }
 }
 const composers=Object.keys(E.COMPOSER_CREATIVE_LENSES),report={};
 function evaluate(e){
  const metrics={routes:0,uniqueContexts:0,invalid:0,endingViolations:0,exactPairs:0,nearPairs:0,pairs:0,profiles:{},elapsedMs:0};
  const examples=[];
  for(const [source,mood,ending] of corpus){
   const c=parse(e,source),before=JSON.stringify(c),per={};
   for(const composer of composers){
    const plans=e.composerContinuations(c,mood,composer,{ending});
    const p=metrics.profiles[composer]??={routes:0,repeated:0,stationary:0,extended:0,dimOrMinorMajor:0};
    const seq=plans.map(r=>r.chords.flatMap(s=>parse(e,s)));
    if(plans.length!==3||new Set(output(e,plans)).size!==3)metrics.invalid++;
    else metrics.uniqueContexts++;
    for(let i=0;i<plans.length;i++){
     const r=plans[i],ch=seq[i];p.routes++;metrics.routes++;
     if(JSON.stringify(r.original)!==JSON.stringify(c.map(x=>x.label)))metrics.invalid++;
     if(ending==='closed'&&r.candidateCenters.length&&!r.endingEvidence.rootArrival)metrics.endingViolations++;
     if(ending==='open'&&r.endingEvidence.arrival&&!r.endingEvidence.suspended)metrics.endingViolations++;
     p.repeated+=Number(ch.some((x,j)=>j>0&&id(x)===id(ch[j-1])));
     p.stationary+=Number(ch.every(x=>x.root===c.at(-1).root));
     p.extended+=ch.filter(x=>x.notes.length>3).length;
     p.dimOrMinorMajor+=ch.filter(x=>['dim','mMaj7'].includes(x.type)).length;
    }
    per[composer]=seq;
   }
   assert(JSON.stringify(c)===before,'source mutated');
   for(let i=0;i<composers.length;i++)for(let j=i+1;j<composers.length;j++)for(let k=0;k<3;k++){
    const a=per[composers[i]][k],b=per[composers[j]][k];if(!a||!b)continue;
    // Exclude common single-chord resolutions; intentional shared answers are not style failures.
    if(a.length===1&&b.length===1&&id(a[0])===id(b[0]))continue;
    metrics.pairs++;metrics.exactPairs+=Number(a.map(id).join('|')===b.map(id).join('|'));
    metrics.nearPairs+=Number(a.length===b.length&&a.every((x,n)=>x.root===b[n].root)&&a.filter((x,n)=>id(x)!==id(b[n])).length<=1);
   }
   examples.push({source,mood,ending,profiles:Object.fromEntries(Object.entries(per).map(([k,v])=>[k,v.map(ch=>ch.map(x=>x.label))]))});
  }
  delete metrics.elapsedMs;
  return {...metrics,examples};
 }
 for(const [name,e] of [['baseline',E],['additive',A],['style',S],['wideBeam',W]])report[name]=evaluate(e);
 assert(JSON.stringify(report.baseline.examples)===JSON.stringify(report.additive.examples),'additive changes composer results');
 assert(report.additive.invalid===0&&report.additive.endingViolations===0,'additive invariants');
 return {modalChecks,emotionalContexts,unchangedEmotion,dimensions,corpus,report,
  limitations:'Exploratory frozen patterns; not an independently curated artistic holdout. No wall-clock benchmark, listener data or Node/Max host verification.'};
}
if(typeof module!=='undefined')module.exports={run};
if(typeof require!=='undefined'&&require.main===module){
 const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
 const src=fs.readFileSync(path.join(__dirname,'..','engine.js'),'utf8');
 const {buildCandidate}=require('./v94-musicology-candidate.cjs');
 const load=s=>{const c={};vm.runInNewContext(s,c);return c.CinematicoEngine};
 console.log(JSON.stringify(run(load(src),load(buildCandidate(src)),load(buildCandidate(src,{style:true})),load(buildCandidate(src,{beam:28}))),null,2));
}
