'use strict';
// Frozen exploratory corpus; not a listener study or an independent artistic test.
function run(E,M){
 const assert=(v,m)=>{if(!v)throw Error(m)},mod=n=>(n%12+12)%12,key=p=>p.map(c=>[...new Set([...c.notes,c.bass])].sort((a,b)=>a-b).join(',')).join('|');
 const parse=s=>{const p=E.parseUserProgression(s);assert(!p.errors.length,s);return p.chords};
 const corpus=['Em C G D','F#m B F#m B','Eb F Eb F','Am Bb Am Bb','Gm C/G Gm C/G','F Bb Gm C7','Bb D Gb Bb','Cm Abmaj7 Eb/G Fm7','C Dm7 G7 C','Am E/G# Fmaj7 Dm/F E7'];
 const moods=['calma','esperanza','tension','contraste'];
 const summary={contexts:0,routes:0,negative:0,transpositions:0,old:{continuityNovel:0,firstRootMatches:0,rootStationary:0,modalRetained:0,pedalHeld:0},candidate:{continuityNovel:0,firstRootMatches:0,rootStationary:0,modalRetained:0,pedalHeld:0},modalContexts:0,pedalContexts:0,contrastNovelExceedsContinuity:0,transformationRecall:0,contrastThird:0,examples:[],composer:[]};
 function stats(m,source,routes,acc){
  const paths=routes.map(r=>parse(r.chords.join(' '))),fs=paths.map(p=>M.assess(E,source,p,m));
  acc.continuityNovel+=fs[0].novel.length;
  acc.firstRootMatches+=paths.slice(1).filter(p=>p[0].root===paths[0][0].root).length;
  acc.rootStationary+=paths.filter(p=>new Set(p.map(c=>c.root)).size<2).length;
  if(m.modal.length)acc.modalRetained+=Number(fs[0].modal.some(h=>h.retained&&h.character));
  if(m.tailBass!==null)acc.pedalHeld+=Number(fs[0].heldBass);
  return fs;
 }
 for(const source of corpus){
  const c=parse(source),original=JSON.stringify(c),m=M.memory(E,c);
  for(const mood of moods){
   const b=E.emotionalContinuations(c,mood),a=M.propose(E,c,mood);
   assert(a.length===3&&a.map(x=>x.id).join(',')==='continuity,transformation,contrast',source+' tasks');
   assert(b.length===3,source+' legacy count');
   assert(new Set(a.map(x=>key(parse(x.chords.join(' '))))).size===3,source+' duplicate pitch route');
   assert(a.every(x=>x.chords.length===3&&x.original.join(' ')===source&&x.action&&!/undefined|NaN/.test(x.action)),source+' output');
   assert(JSON.stringify(c)===original,'mutated source');
   const f=stats(m,c,a,summary.candidate);stats(m,c,b,summary.old);
   summary.contexts++;summary.routes+=a.length;summary.modalContexts+=Number(m.modal.length>0);summary.pedalContexts+=Number(m.tailBass!==null);
   summary.contrastNovelExceedsContinuity+=Number(f[2].novel.length>f[0].novel.length);
   summary.transformationRecall+=Number(f[1].recalls>0&&f[1].recolors>0);
   summary.contrastThird+=Number(f[2].third.length>0);
   if(mood==='calma')summary.examples.push({source,old:b.map(x=>x.chords),candidate:a.map(x=>({kind:x.id,chords:x.chords,action:x.action,novel:x.features.novel.length,heldBass:x.features.heldBass}))});
  }
 }
 for(const [s,t,mode] of [['Dm G Dm G',2,'dorian'],['C D C D',0,'lydian'],['Am Bb Am Bb',9,'phrygian'],['D C G D',2,'mixolydian']]){
  const c=parse(s),m=M.memory(E,c);
  for(let k=0;k<12;k++){
   const shift=c.map(x=>({...x,root:mod(x.root+k),bass:mod(x.bass+k),notes:x.notes.map(n=>mod(n+k)),label:E.spell(mod(x.root+k))+x.type}));
   const h=M.memory(E,shift);assert(h.modal.some(x=>x.tonic===mod(t+k)&&x.mode===mode),'modal transposition');
   assert(h.rootSteps.join(',')===m.rootSteps.join(','),'root steps');assert(h.bassSteps.join(',')===m.bassSteps.join(','),'bass steps');summary.transpositions++;
  }
 }
 for(const s of ['C','Am Am Am','C G']){assert(M.propose(E,parse(s)).length===0,'insufficient material must defer to existing engine');summary.negative++}
 const rep=M.memory(E,parse('Dm G Dm G'));assert(rep.repeatedCells.some(x=>x.kind==='literal'&&x.length===2),'literal cell missed');
 const trans=M.memory(E,parse('Dm G Em A'));assert(trans.repeatedCells.some(x=>x.kind==='transposed'&&x.offset===2),'transposed cell missed');
 const pedal=M.memory(E,parse('Dm G/D Dm G/D'));assert(pedal.tailBass===2,'pedal missed');
 for(const id of Object.keys(E.COMPOSER_CREATIVE_LENSES)){
  const c=parse('Gm C/G Gm C/G'),m=M.memory(E,c),r=E.composerContinuations(c,'calma',id);
  summary.composer.push({id,routes:r.map(x=>x.chords),compatible:r.filter(x=>M.assess(E,c,parse(x.chords.join(' ')),m).modal.some(h=>h.retained&&h.character)).length});
 }
 return {...summary,scope:'Exploratory comparison: existing emotional routes ordered by their original ranking, not labeled creative tasks. Candidate explicitly optimizes these metrics; no claim of listener preference. No changes to composer profiles.'};
}
module.exports={run};
if(typeof require!=='undefined'&&require.main===module){
 const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),ctx={};
 vm.runInNewContext(fs.readFileSync(path.join(__dirname,'..','engine.js'),'utf8'),ctx);
 console.log(JSON.stringify(run(ctx.CinematicoEngine,require('./contextual-compositional-memory.cjs')),null,2));
}
