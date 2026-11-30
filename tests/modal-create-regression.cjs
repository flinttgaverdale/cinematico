'use strict';
function run(E,M){
 const assert=(v,m)=>{if(!v)throw Error(m)};
 const parse=s=>{const p=E.parseUserProgression(s);assert(!p.errors.length,s);return p.chords};
 const mod=n=>(n%12+12)%12,intervals={dorian:[0,2,3,5,7,9,10],phrygian:[0,1,3,5,7,8,10],lydian:[0,2,4,6,7,9,11],mixolydian:[0,2,4,5,7,9,10]};
 const controls=['Am F C G','C G','C Dm G7 C','Bdim C Bdim C','C5 D5 C5 D5'];
 for(const s of controls)assert(!M.opportunities(parse(s)).length,'unneeded aid: '+s);
 const cases=[['Dm G Dm G',2,'dorian'],['Am Bb Am Bb',9,'phrygian'],['C D C D',0,'lydian'],['D C G D',2,'mixolydian']];
 let recognition=0,routes=0,pedals=0;const examples=[];
 for(const [s,t,mode] of cases){
  const c=parse(s),before=JSON.stringify(c);
  for(let k=0;k<12;k++){
   const shifted=c.map(x=>({...x,root:mod(x.root+k),bass:mod(x.bass+k),notes:x.notes.map(n=>mod(n+k)),label:E.spell(mod(x.root+k))+x.type}));
   const h=M.opportunities(shifted).find(x=>x.tonic===mod(t+k)&&x.mode===mode);
   assert(h&&h.noteLabel&&!h.noteLabel.includes('undefined'),'missing or broken label '+s+' '+k);recognition++;
   if(![0,3,7].includes(k))continue;
   for(const ending of ['open','closed','auto']){
    const r=M.suggest(shifted,h,'calma',ending);assert(r&&r.compatible,'missing route '+s+' '+k);
    const q=parse(r.chords.join(' ')),scale=intervals[mode].map(n=>mod(n+t+k));
    assert(q.every(x=>[...x.notes,x.bass].every(n=>scale.includes(n))),'foreign pitches');
    assert(q.some(x=>x.notes.includes(h.characteristicPitch)),'lost color');
    assert(ending==='auto'||r.anchorReturn===(ending==='closed'),'incorrect ending');
    assert(JSON.stringify(r.original)===JSON.stringify(shifted.map(x=>x.label)),'changed input');
    assert(!/undefined|NaN/.test(r.action+r.explanation),'invalid help');
    routes++;if(k===0&&ending==='closed')examples.push({s,mode,chords:r.chords,action:r.action});
   }
  }
  assert(JSON.stringify(c)===before,'mutation');
 }
 const amb=M.opportunities(parse('Dm G Dm G'));
 assert(amb.some(h=>h.mode==='dorian')&&amb.some(h=>h.mode==='mixolydian'),'ambiguity erased');
 assert(amb.find(h=>h.mode==='dorian').noteLabel==='Si','wrong D dorian sixth');
 assert(M.opportunities(parse('Am Bb Am Bb')).find(h=>h.mode==='phrygian').noteLabel==='Si♭','wrong A phrygian second');
 const c=parse('Dm G/D Dm G/D'),h=M.opportunities(c).find(x=>x.tonic===2&&x.mode==='dorian');
 for(const ending of ['open','closed','auto']){
  const r=M.suggest(c,h,'calma',ending);
  assert(r&&r.pedal&&parse(r.chords.join(' ')).every(x=>x.bass===2),'lost written bass');pedals++;
 }
 assert(M.suggest(c,{tonic:11,mode:'dorian'},'calma','auto')===null,'unoffered interpretation');
 return {recognition,routes,pedals,negativeControls:controls.length,examples};
}
module.exports={run};
if(typeof require!=='undefined'&&require.main===module){
 const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),ctx={};
 for(const file of ['engine.js','modal-create.js'])vm.runInNewContext(fs.readFileSync(path.join(__dirname,'..',file),'utf8'),ctx);
 console.log('PASS modal Create: '+JSON.stringify(run(ctx.CinematicoEngine,ctx.CinematicoModalCreate)));
}
