'use strict';
// Frozen symbolic controls; no listener ratings or claims of authorship.
function run(B,E,L){
 const assert=(x,m)=>{if(!x)throw Error(m)};
 const parse=(e,s)=>{const p=e.parseUserProgression(s);assert(!p.errors.length,s+': '+p.errors);return p.chords};
 const pc=x=>(x%12+12)%12;
 const cases=[
 ['D G D G',2,'ionian','lydian'],
 ['Gm C Gm C',7,'dorian','aeolian'],
 ['Em F Em F',4,'phrygian','dorian'],
 ['F G F G',5,'lydian','ionian'],
 ['A G D A',9,'mixolydian','ionian'],
 ['Cm Ab Fm Cm',0,'aeolian','dorian']
 ];
 let pools=0,routes=0,contexts=0,parallel=0,pedal=0,legacy=0,legacyTotal=0,legacyAnchored=0,legacyBoth=0,modalBoth=0;
 const examples=[],composer=[];
 for(const [source,t,m,target] of cases){
  const input=parse(E,source),before=JSON.stringify(input),scale=L.MODES[m].map(x=>pc(x+t));
  for(let k=0;k<12;k++){
   const shifted=input.map(c=>({...c,root:pc(c.root+k),bass:pc(c.bass+k),notes:c.notes.map(n=>pc(n+k)),label:E.spell(pc(c.root+k))+c.type+(c.bass!==c.root?'/'+E.spell(pc(c.bass+k)):'')}));
   const tonic=pc(t+k),pool=L.makePool(E,shifted,tonic,m);
   assert(pool.length===14,source+' incomplete pool '+k+' '+pool.length);
   assert(pool.every(c=>[...c.notes,c.bass].every(n=>L.MODES[m].includes(pc(n-tonic)))),'foreign pool');
   pools++;
   // Test actual search in four transpositions per mode, both ending choices.
   if(![0,1,5,9].includes(k))continue;
   for(const ending of ['open','closed']){
    const r=L.modalContinuations(E,shifted,{tonic,mode:m,ending,intent:'calma'});
    assert(r.routes.length===3,source+' route count '+k+' '+ending+' '+r.routes.length);
    for(const x of r.routes){
     const q=parse(E,x.chords.join(' '));assert(x.compatible&&q.every(c=>[...c.notes,c.bass].every(n=>L.MODES[m].includes(pc(n-tonic)))),'foreign route');
     assert(x.characteristicPitches.length>0,'no color');assert(x.anchorReturn===(ending==='closed'),'ending mismatch');
     assert(JSON.stringify(x.original)===JSON.stringify(shifted.map(c=>c.label)),'source rewrite');
     routes++;
    }
    assert(new Set(r.routes.map(x=>parse(E,x.chords.join(' ')).map(c=>c.root).join(','))).size===3,'root pattern repeats');
    contexts++;
   }
  }
  const modal=L.modalContinuations(E,input,{tonic:t,mode:m,ending:'closed',intent:'calma'});
  const raw=B.emotionalContinuations(parse(B,source),'calma');
  for(const r of raw){const q=parse(B,r.chords.join(' '));legacyTotal++;const fit=q.every(c=>[...c.notes,c.bass].every(n=>scale.includes(n)));const ret=q.at(-1).root===t;legacy+=Number(fit);legacyAnchored+=Number(ret);legacyBoth+=Number(fit&&ret)}
  modalBoth+=modal.routes.filter(x=>x.compatible&&x.anchorReturn).length;
  const p=L.parallelModalStudy(E,input,{tonic:t,mode:m,targetMode:target});
  assert(p.routes.length===2,source+' parallel missing '+JSON.stringify(p));
  for(const r of p.routes){
   const q=parse(E,r.chords.join(' ')),targetScale=L.MODES[target].map(x=>pc(x+t));
   assert(q.at(-1).root===t&&r.alteredPitchClasses.length>0,'parallel lost tonic or color');
   if(r.kind==='borrow'){assert(q.filter(c=>c.notes.some(n=>!scale.includes(n))).length===1&&q.at(-1).notes.every(n=>scale.includes(n)),'borrow not localized')}
   else assert(q.every(c=>[...c.notes,c.bass].every(n=>targetScale.includes(n)))&&q.filter(c=>c.notes.some(n=>!scale.includes(n))).length>=2,'transition not sustained');
   parallel++;
  }
  const key=E.spell(t),pedalInput=parse(E,[key+(L.MODES[m].includes(3)?'m':''),...input.slice(1).map(c=>c.label.split('/')[0]+'/'+key)].join(' '));
  const ped=L.modalContinuations(E,pedalInput,{tonic:t,mode:m,pedal:true,ending:'closed'});
  assert(ped.routes.length===3,'pedal route count');
  for(const r of ped.routes){assert(r.bassHeld&&parse(E,r.chords.join(' ')).every(c=>c.bass===t),'pedal changed');pedal++}
  assert(JSON.stringify(input)===before,'source mutated');
  examples.push({source,mode:m,target,legacy:raw.map(x=>x.chords),continuity:modal.routes.map(x=>x.chords),parallel:p.routes.map(x=>({kind:x.kind,chords:x.chords,altered:x.alteredPitchClasses})),pedal:ped.routes.map(x=>x.chords)});
 }
 const neg=['C G','C Dm G7 C','Dm G Dm G','Bdim C Bdim C'];
 const negatives=neg.map(source=>({source,status:L.modalContinuations(E,parse(E,source)).status}));
 assert(negatives[0].status==='insufficient'&&negatives[1].status==='insufficient'&&negatives[2].status==='ambiguous'&&negatives[3].status==='insufficient','ambiguous auto selected');
 const explicitMixed=L.modalContinuations(E,parse(E,'Dm Gm Dm G'),{tonic:2,mode:'dorian'});
 assert(explicitMixed.status==='ready'&&!explicitMixed.sourceCompatible,'mixed source not disclosed');
 for(const id of ['williams','horner','shore','newman','zimmer']){
  const source='Dm G/D Dm G/D',c=parse(B,source),plans=B.composerContinuations(c,'calma',id,{ending:'closed'});
  const sc=L.MODES.dorian.map(x=>pc(x+2));
  composer.push({id,paths:plans.map(r=>r.chords),compatible:plans.filter(r=>parse(B,r.chords.join(' ')).every(ch=>[...ch.notes,ch.bass].every(n=>sc.includes(n)))).length});
 }
 return {pools,contexts,routes,parallel,pedal,legacyTotal,legacyCompatible:legacy,legacyRootReturns:legacyAnchored,legacyBoth,modalBoth,negatives,examples,composer,
 scope:'Strict selected-mode exercise vs legacy calm intent without that constraint; not equivalent objectives or auditory preference. Transposition invariants are checked, not exact ranking equivariance. No composer attribution.'};
}
module.exports={run};
if(require.main===module){
 const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
 const source=fs.readFileSync(path.join(__dirname,'..','engine.js'),'utf8');
 const load=s=>{const ctx={};vm.runInNewContext(s,ctx);return ctx.CinematicoEngine};
 const {buildCandidate}=require('./v94-musicology-candidate.cjs');
 console.log(JSON.stringify(run(load(source),load(buildCandidate(source)),require('./v94-modal-laboratory.cjs')),null,2));
}
