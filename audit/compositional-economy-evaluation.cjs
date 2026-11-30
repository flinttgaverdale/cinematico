'use strict';
// A 240-case symbolic task bank. Transposed variants are related controls,
// not 240 independent musical works or listener judgments.
const fixtures=[
 ['major arrival','C F Dm G7','arrival','calma','append',1],
 ['minor arrival','Am Dm E7','arrival','calma','append',1],
 ['inverted dominant','C F G7/B','arrival','calma','append',1],
 ['uncertain arrival','C G7','arrival','calma',null,0],
 ['modal vamp','Dm G Dm G','arrival','calma',null,0],
 ['delay dominant','Am Dm E7','continue','tension','hold',0],
 ['suspended ending','C F Gsus4','open','calma','hold',0],
 ['single chord','Am','continue','calma','hold',0],
 ['prepared continuation','C F G7','continue','calma','append',1],
 ['minor color','C G Am','vary','calma','replayVariant',3],
 ['inverted color','C F C/E','vary','calma','replayVariant',3],
 ['modal color','Dm G Dm G','vary','calma','replayVariant',4],
 ['no extension added to dominant','C F G7','vary','calma',null,0],
 ['written pedal','Gm C/G Gm C/G','pedal','calma','append',1],
 ['no established pedal','C G Am F','pedal','calma',null,0],
 ['recall original','Am F C G','recover','calma','append',1],
 ['repeat reduction','Am Am F F C','simplify','calma','replayReduced',3],
 ['no automatic deletion','Am F C G','simplify','calma',null,0],
 ['recurrent cell','C G C G','develop','calma','append',2],
 ['chromatic contrast','Am F C G','contrast','calma','append',2]
];
function run(E,M,C){
 const assert=(x,m)=>{if(!x)throw Error(m)},mod=n=>(n%12+12)%12,key=c=>[c.root,c.type,c.bass].join(':');
 const parse=s=>{const p=E.parseUserProgression(s);assert(!p.errors.length,s);return p.chords};
 const r={cases:0,solutions:0,abstentions:0,operations:{},baselineArrivalEvents:0,candidateArrivalEvents:0,arrivalCases:0,examples:[],failures:[]};
 for(const [family,source,task,intent,op,count] of fixtures){
  const origin=parse(source);
  for(let k=0;k<12;k++){
   const chords=origin.map(c=>{const root=mod(c.root+k),bass=mod(c.bass+k);return parse(E.spell(root)+c.type+(bass!==root?'/'+E.spell(bass):''))[0]});
   const original=JSON.stringify(chords),label=family+' '+k;
   r.cases++;
   try{
    const x=C.suggest(E,M,chords,{task,intent});
    assert(JSON.stringify(chords)===original,'mutated source');
    if(!op){assert(x===null,'forced an unsupported action');r.abstentions++;continue}
    assert(x&&x.operation===op,'operation '+x?.operation);
    assert(x.chords.length===count,'event count '+x.chords.length);
    assert(x.original.join('|')===chords.map(c=>c.label).join('|'),'source changed');
    assert(x.action&&!/undefined|NaN/.test(x.action),'invalid instruction');
    const p=x.chords.length?parse(x.chords.join(' ')):[];
    if(task==='arrival'||family==='prepared continuation'){
     assert(p[0].root===mod(chords.at(-1).root+5)&&p[0].bass===p[0].root,'wrong target');
     const m=M.memory(E,chords);assert(E.continuationExpectation(chords.at(-1),p[0],m.centers).kind==='resolution','unsupported arrival');
     if(task==='arrival'){const b=E.emotionalContinuations(chords,intent);r.baselineArrivalEvents+=b[0].chords.length;r.candidateArrivalEvents+=p.length;r.arrivalCases++}
    }
    if(op==='hold')assert(!p.length&&x.facts.held===chords.at(-1).label,'hold inserted harmony');
    if(op==='replayVariant'){assert(p.slice(0,-1).every((c,i)=>key(c)===key(chords[i])),'changed earlier chord');const a=chords.at(-1),b=p.at(-1);assert(a.bass===b.bass&&a.notes.every(n=>b.notes.includes(n))&&b.notes.length===a.notes.length+1,'lost pitches/bass');}
    if(op==='replayReduced'){const expected=chords.filter((c,i)=>!i||key(c)!==key(chords[i-1]));assert(p.map(key).join('|')===expected.map(key).join('|'),'removed distinct event')}
    if(task==='recover')assert(key(p[0])===key(chords[0]),'incorrect recall');
    if(task==='pedal')assert(p.every(c=>c.bass===chords.at(-1).bass),'lost pedal');
    if(task==='contrast'){assert(x.facts.common.length===1&&p[0].notes.some(n=>!chords.flatMap(c=>[...c.notes,c.bass]).includes(n)),'no contrast');assert(chords.some(c=>key(c)===key(p[1])),'no recovery')}
    if(task==='develop')assert(p.every(c=>chords.some(x=>key(x)===key(c))),'invented cell');
    r.solutions++;r.operations[op]=(r.operations[op]||0)+1;
    if(k===0)r.examples.push({family,source,task,operation:op,chords:x.chords,action:x.action});
   }catch(e){r.failures.push({label,error:String(e)})}
  }
 }
 return {...r,scope:'Task-directed symbolic checks. Related transpositions, not independent repertoire. Baseline first route is not optimized for the arrival task. No perceptual or timing validation.'};
}
module.exports={run,fixtures};
if(typeof require!=='undefined'&&require.main===module){
 const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),ctx={};
 vm.runInNewContext(fs.readFileSync(path.join(__dirname,'..','engine.js'),'utf8'),ctx);
 const r=run(ctx.CinematicoEngine,require('./contextual-compositional-memory.cjs'),require('./compositional-economy.cjs'));
 console.log(JSON.stringify(r,null,2));if(r.failures.length)process.exitCode=1;
}
