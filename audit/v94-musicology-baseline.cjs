'use strict';
// Frozen original examples, not score transcriptions. No aesthetic ground truth.
const E = (()=>{require('../engine.js');return global.CinematicoEngine})();
const groups = {
 tonal:['C Dm G7 C','G C Am D7 G','D G Em A7 D','F Bb Gm C7 F','Bb Eb Cm F7 Bb','E A F#m B7 E','A D Bm E7 A','Ab Db Bbm Eb7 Ab','Eb Ab Fm Bb7 Eb','B E C#m F#7 B'],
 minor:['Am Dm E7 Am','Cm Fm G7 Cm','Dm Gm A7 Dm','Em Am B7 Em','Gm Cm D7 Gm','Bm Em F#7 Bm','F#m Bm C#7 F#m','C#m F#m G#7 C#m','Fm Bbm C7 Fm','Bbm Ebm F7 Bbm'],
 modal:['Dm G Dm G','Em A Em D','Am D Am G','C D C D','F G F G','G F G F','D C G D','E D A E','Am Bb Am Bb','Em F Em F'],
 ambiguous:['Am F C G','C Am F G','C G Am F','F Am C G','Em C G D','D Bm G A','C G','Am F','Csus2 Fsus2','C5 G5'],
 mixture:['C F Fm C','G C Cm G','D G Gm D','A D Dm A','E A Am E','C Ab Bb C','G Eb F G','D Bb C D','F Db Eb F','A F G A'],
 applied:['C A7 Dm G7','G E7 Am D7','F D7 Gm C7','D B7 Em A7','Bb G7 Cm F7','C D7 G7 C','Am B7 E7 Am','C C7 F G7','F F7 Bb C7','G G7 C D7'],
 chromatic:['C E Ab C','Am Ab Fm E','C Eb Gb A','D F# Bb D','Cm E Gm Db','F Ab B D','Am C#m Fm Am','G B Eb G','C Dbm C Fm','D Ebm Bm F#'],
 extended:['Cmaj9 Dm9 G7 Cmaj7','Amadd9 Fmaj7 Cadd9 Gsus4','Fmaj7#11 Em7 Dm7 G7','DmMaj7 Gm7 A7 Dm','CmMaj7 Abmaj7 Fm7 G7','Gmaj9 Em7 Cadd9 D7','Amaj7 F#m9 Dmaj7 E7','Caug Fm6 G7 Cm','Dm7b5 G7 Cm9 Abmaj7','C6 Am7 Dm7 G9'],
 bass:['C/E F/A G/B C','Am/E F/E Dm/E E7','C/Bb F/A G7/B C','Dm/F Gm/Bb A7/C# Dm','G/D C/D D7 G','Cmaj9/E Dm7 G7 C','F/A Bb/D C7/E F','Em/B C/B Am/B B7','A/C# D/F# E/G# A','C/G F/G G7 C'],
 phrase:['C F Dm G7','Am Dm F E7','Dmaj7 Gmaj7 Em7 Asus4','C Gsus4 G C','Am F G Am','Cm Db Cm G7','F G Em Am','C E7 Am F','G D/F# Em C','Bm G D A']
};
const moods=['esperanza','tension','calma','contraste','melancolia','asombro','nostalgia','epica','ternura','oscuridad','alegria','suspense','inquietud','misterio','tristeza'];
const composers=Object.keys(E.COMPOSER_CREATIVE_LENSES);
const id=ch=>[ch.root,ch.type,ch.bass].join('/');
const parse=s=>E.parseUserProgression(s);
const key=route=>route.chords.map(s=>{const p=parse(s);return p.errors.length?'INVALID:'+s:p.chords.map(id).join(' ')}).join('|');
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const failures=[], cases=[], profiles={}, examples=[];
let index=0,alternativeCount=0,routeCount=0,duplicateCases=0,voiceCases=0,bassErrors=0,foreignNotes=0,voiceMissing=0,voiceEssentialMissing=0;
for(const [group,materials] of Object.entries(groups))for(const source of materials){
 const n=index++,mood=moods[n%moods.length],p=parse(source);
 if(p.errors.length){failures.push({source,kind:'parse',errors:p.errors});continue;}
 const c=p.chords,before=JSON.stringify(c),tonal=E.tonalHypotheses(c),routes=E.emotionalContinuations(c,mood);
 const keys=routes.map(key);routeCount+=routes.length;
 if(new Set(keys).size!==keys.length)duplicateCases++;
 if(!routes.length||keys.some(k=>k.includes('INVALID:')))failures.push({source,kind:'route'});
 const alternatives=E.chordAlternatives(c,c.length-1);alternativeCount+=alternatives.length;
 if(alternatives.some(a=>parse(a.label).errors.length))failures.push({source,kind:'alternative'});
 if(group==='bass'||group==='extended'){
  voiceCases++;const v=E.laboratoryVoices(c,{count:4,style:'cinematic'}).voicings||[];
  if(v.length!==c.length){voiceMissing++;failures.push({source,kind:'voice unavailable'});}
  else for(let i=0;i<c.length;i++){const pcs=v[i].map(x=>(x%12+12)%12),ch=c[i];
   if(pcs[0]!==ch.bass){bassErrors++;failures.push({source,chord:ch.label,kind:'bass'});}
   if(pcs.some(pc=>!ch.notes.includes(pc)&&pc!==ch.bass)){foreignNotes++;failures.push({source,chord:ch.label,kind:'foreign note'});}
   // Required: third, sevenths and altered fifths; extensions separately for human review.
   const essential=ch.intervals.filter(x=>[3,4,6,8,9,10,11].includes(x)).map(x=>(ch.root+x)%12);
   if(essential.some(pc=>!pcs.includes(pc))) {voiceEssentialMissing++;examples.push({source,chord:ch.label,missing:essential.filter(pc=>!pcs.includes(pc)),voicing:v[i]});}
  }
 }
 if(JSON.stringify(c)!==before)failures.push({source,kind:'mutation'});
 cases.push({id:n+1,split:n%2?'holdout':'diagnostic',group,source,mood,tonal:tonal.status,centers:tonal.candidates.map(x=>x.label),routes:routes.map(x=>x.chords),alternatives:alternatives.map(x=>x.label)});
}
const probes=['C F Dm G7','Am F C G'];
let comparisons=0,exact=0,sharedDirect=0;
for(const source of probes){
 const c=parse(source).chords;
 const matrix={};
 for(const composer of composers){
  const a=E.composerContinuations(c,'calma',composer,{ending:'auto'}),b=E.composerContinuations(c,'tension',composer,{ending:'auto'});
  const s=profiles[composer]??={contexts:0,changed:0,routes:0,repeated:0,stationary:0,extended:0};
  s.contexts++;s.changed+=Number(!same(a.map(key),b.map(key)));s.routes+=a.length+b.length;
  for(const route of [...a,...b]){const q=route.chords.flatMap(x=>parse(x).chords);s.repeated+=Number(q.some((x,i)=>i>0&&id(x)===id(q[i-1])));s.stationary+=Number(q.every(x=>x.root===c.at(-1).root));s.extended+=q.filter(x=>x.notes.length>3).length;
   if(!same(route.original,c.map(x=>x.label))||route.chords.some(x=>parse(x).errors.length))failures.push({source,composer,kind:'composer invariant'});
  }
  matrix[composer]={calma:a.map(key),tension:b.map(key),outputs:{calma:a.map(x=>x.chords),tension:b.map(x=>x.chords)}};
 }
 for(let i=0;i<composers.length;i++)for(let j=i+1;j<composers.length;j++)for(const m of ['calma','tension'])for(let k=0;k<3;k++){
  const a=matrix[composers[i]][m][k],b=matrix[composers[j]][m][k];if(a===undefined||b===undefined)continue;comparisons++;exact+=Number(a===b);
 }
 examples.push({source,matrix});
}
const control=parse('C F Dm G7').chords;
const noProfileOpen=E.composerContinuations(control,'esperanza','',{ending:'open'}).map(key);
const noProfileClosed=E.composerContinuations(control,'esperanza','',{ending:'closed'}).map(key);
const result={engine:'v94 baseline',count:cases.length,corpusSize:index,alternativeCount,routeCount,duplicateCases,voiceCases,bassErrors,foreignNotes,voiceMissing,voiceEssentialMissing,failures,profiles,comparisons,exact,noProfileEndingIdentical:same(noProfileOpen,noProfileClosed),cases,examples};
console.log(JSON.stringify(result,null,2));
if(index!==100||cases.length!==100||failures.length)process.exitCode=1;
