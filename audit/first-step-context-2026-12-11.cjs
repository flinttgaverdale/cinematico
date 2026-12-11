// Research only. Not imported by web, PWA, Android or Max.
// Run: node audit/first-step-context-2026-12-11.cjs
// Frozen reference engine blob: a0f350a958be01ae5d3963d87e1327b1e9ea0ae6
const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const root={};vm.runInNewContext(fs.readFileSync(path.join(__dirname,"../engine.js"),"utf8"),root);
const E=root.CinematicoEngine;
function firstStep(E,chords,intent){
 if(!["calma","nostalgia","ternura"].includes(intent)||chords.length<3)return [];
 const last=chords.at(-1),mod=x=>(x+120)%12,signature=c=>[c.root,c.bass,[...c.notes].sort((a,b)=>a-b).join(",")].join(":");
 const fact=c=>({common:last.notes.filter(n=>c.notes.includes(n)).map(n=>E.spell(n)),sameBass:c.bass===last.bass});
 const recent=chords.slice(-4);
 if(recent.length>=3&&recent.every(c=>c.bass===last.bass)){
  const modes=E.modalIdentityEvidence(chords,[last]).candidates.filter(c=>c.tonic===last.bass&&c.compatible);
  if(modes.length===1){
   const m=modes[0],anchor=chords.find(c=>c.root===m.tonic&&c.bass===m.tonic);
   if(anchor){
    const choices=[{kind:"hold",chords:[],reason:"Mantén el bajo de "+E.spell(last.bass)+"; prueba una duración distinta sin añadir armonía."}];
    if(signature(anchor)!==signature(last))choices.unshift({kind:"append",chords:[anchor.label],facts:fact(anchor),reason:"Recupera "+anchor.label+" de tu idea manteniendo el bajo de "+E.spell(last.bass)+". Lectura "+m.mode+" compatible, no confirmada."});
    return choices;
   }
  }
 }
 if(!["7","9"].includes(last.type))return [];
 const goal=mod(last.root+5),tonal=E.tonalHypotheses(chords),best=tonal.candidates[0];
 if(tonal.status!=="suggestive"||best.tonic!==goal)return [];
 const expected=best.mode==="menor natural"?["m","m7","madd9"]:["","maj7","add9"];
 const prior=[...chords.slice(0,-1)].reverse().find(c=>c.root===goal&&c.bass===goal&&expected.includes(c.type));
 if(!prior)return [];
 const e=E.continuationExpectation(last,prior,[best]);
 if(e.kind!=="resolution"||!e.possibleLeading||!e.possibleSeventh)return [];
 return [{kind:"append",chords:[prior.label],facts:fact(prior),reason:"Prueba "+prior.label+": ya está en tu idea y "+last.label+" prepara su posible llegada. No presupone una cadencia formal."}];
}
function run(E,firstStep){
 const assert=(ok,msg)=>{if(!ok)throw Error(msg)};
 const mod=n=>(n+120)%12, name=n=>E.spell(mod(n)),parse=s=>{const p=E.parseUserProgression(s);assert(!p.errors.length,"parse "+s);return p.chords};
 const cases=[];let checks=0;
 for(const [mode,offset,quality,other] of [["dorian",5,"m",""],["phrygian",1,"m",""],["lydian",2,"",""],["mixolydian",10,"",""]]){
  for(let t=0;t<12;t++){
   const a=name(t)+quality,b=name(t+offset)+other+"/"+name(t),p=parse([a,b,a,b].join(" "));const snapshot=JSON.stringify(p);
   const baseline=E.emotionalContinuations(p,"calma"); const result=firstStep(E,p,"calma");
   const preserve=label=>parse(label)[0].bass===t;
   assert(result[0]?.kind==="append"&&result[0].chords[0]===a,mode+" "+t+" "+JSON.stringify(result));checks++;
   assert(result[1]?.kind==="hold"&&!result[1].chords.length,"hold");checks++;
   assert(result[0].chords.every(preserve),"pedal");checks++;
   assert(JSON.stringify(p)===snapshot,"mutation");checks++;
   assert(firstStep(E,p,"contraste").length===0,"contrast");checks++;
   cases.push({mode,t,baseline:baseline.map(x=>x.chords),baselinePrimaryPedal:!!baseline[0]&&preserve(baseline[0].chords[0]),candidate:result});
  }
 }
 let direct=0,baseDirect=0;
 for(let t=0;t<12;t++){const a=name(t),p=parse([a,name(t+9)+"m",name(t+2)+"m",name(t+7)+"7"].join(" "));const res=firstStep(E,p,"calma");const base=E.emotionalContinuations(p,"calma");
 assert(res[0]?.chords[0]===a,"dominant "+t);checks++;direct++;
 if(base[0]?.chords[0]===a)baseDirect++;
 assert(firstStep(E,p,"tension").length===0,"tension");checks++;}
 const controls=["C","C G","Am F C G","Em F Em F","Dm G/D Dm G","C C C","C F C F"];
 for(const s of controls){assert(!firstStep(E,parse(s),"calma").length,"abstention "+s);checks++;}
 return {checks,modal:cases.length,baselinePedal:cases.filter(c=>c.baselinePrimaryPedal).length,candidatePedal:cases.length,direct,baseDirect,controls:controls.length,examples:cases.filter(c=>c.t===2||c.t===4).map(c=>({mode:c.mode,t:c.t,baseline:c.baseline[0],candidate:c.candidate[0].chords})),cases};
}
if(require.main===module)console.log(JSON.stringify(run(E,firstStep),null,2));
module.exports={firstStep,run};
