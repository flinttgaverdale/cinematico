'use strict';
function run(E,M,C){
 const corpus=['Am F C G','Dm G Dm G','Gm C/G Gm C/G','C F Dm G7','Am E/G# Fmaj7 Dm/F E7','C E Ab C','Bbmaj7 D7 Gm9 Ebm','F/A Bb Bbm F/C C7','Dmaj7#11 E/D Dmaj7#11 E/D','C'];
 const r={count:0,all3:0,fewer:0,operations:{},reserve:0,errors:[],examples:[]};
 for(const source of corpus){const chords=E.parseUserProgression(source).chords;for(const intent of ['calma','esperanza','tension','contraste']){
  const before=JSON.stringify(chords);
  try{
   const paths=C.threeWays(E,M,chords,intent);r.count++;if(paths.length===3)r.all3++;else r.fewer++;
   for(const x of paths){
    r.operations[x.operation]=(r.operations[x.operation]||0)+1;r.reserve+=Number(!!x.facts.reserve);
    if(x.original.join(' ')!==chords.map(c=>c.label).join(' ')||JSON.stringify(chords)!==before)throw Error('mutation');
    if(x.operation==='hold'&&x.chords.length)throw Error('hold inserted notes');
    if(x.operation!=='hold'&&E.parseUserProgression(x.chords.join(' ')).errors.length)throw Error('invalid chord');
   }
   if(intent==='calma')r.examples.push({source,routes:paths.map(x=>({id:x.id,op:x.operation,chords:x.chords,action:x.action,reserve:!!x.facts.reserve}))});
  }catch(e){r.errors.push({source,intent,error:String(e)})}
 }}
 return {...r,scope:'Exploratory adapter smoke test; not perceptual validation or independent corpus.'};
}
module.exports={run};
if(typeof require!=='undefined'&&require.main===module){
 const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),ctx={};
 vm.runInNewContext(fs.readFileSync(path.join(__dirname,'..','engine.js'),'utf8'),ctx);
 const r=run(ctx.CinematicoEngine,require('./contextual-compositional-memory.cjs'),require('./compositional-economy.cjs'));
 console.log(JSON.stringify(r,null,2));if(r.errors.length)process.exitCode=1;
}
