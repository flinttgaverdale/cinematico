'use strict';
// Experimental, reproducible transforms; never write to engine.js or published assets.
function replaceOnce(source,from,to){
 const i=source.indexOf(from);if(i<0||source.indexOf(from,i+from.length)>=0)throw Error('Anchor absent or ambiguous: '+from.slice(0,100));
 return source.slice(0,i)+to+source.slice(i+from.length);
}
const MODAL=`
function modalHypotheses(chords){
 if(!Array.isArray(chords)||chords.length<3)return [];
 const pcs=new Set(chords.flatMap(c=>[...c.notes,c.bass]).map(mod));
 const characteristic={dorian:9,phrygian:1,lydian:6,mixolydian:10,locrian:6};
 const out=[];
 for(const tonic of new Set(chords.map(c=>c.root))){
  const matches=chords.filter(c=>c.root===tonic);
  // A repeated root with tonic quality, not just a pitch collection or last chord.
  if(matches.length<2)continue;
  for(const [mode,degree] of Object.entries(characteristic)){
   const quality=mode==="locrian"?[3,6]:["dorian","phrygian"].includes(mode)?[3,7]:[4,7];
   if(!matches.some(c=>quality.every(n=>c.notes.includes(mod(tonic+n)))))continue;
   const collection=MODAL_INTERVALS[mode].map(n=>mod(tonic+n));
   const note=mod(tonic+degree);
   if(!pcs.has(note)||![...pcs].every(pc=>collection.includes(pc)))continue;
   const outsideTonic=chords.some(c=>c.root!==tonic&&[...c.notes,c.bass].includes(note));
   if(!outsideTonic&&mode!=="locrian")continue;
   // Distinguish locrian from an isolated diminished chord.
   if(mode==="locrian"&&!chords.some(c=>c.root!==tonic&&c.notes.includes(mod(tonic+1))))continue;
   out.push({tonic,mode,characteristicPitch:note,rootOccurrences:matches.length,
    startsAtAnchor:chords[0].root===tonic,endsAtAnchor:chords.at(-1).root===tonic,
    collectionCoverage:pcs.size,scope:"Colección compatible y ancla escrita recurrente; no confirma un centro modal."});
  }
 }
 return out;
}
`;
const DIMENSIONS=`
function expressiveDimensions(original,path,centers=[]){
 if(!original?.length||!path?.length)return null;
 const history=new Set(original.flatMap(c=>[...c.notes,c.bass]).map(mod));
 const links=[original.at(-1),...path];
 const transitions=path.map((c,i)=>{
  const a=links[i],b=c,an=new Set(a.notes.map(mod)),bn=new Set(b.notes.map(mod));
  const common=[...bn].filter(n=>an.has(n)).length;
  const motion=pitchClassMotionEstimate(a,b);
  const expectation=continuationExpectation(a,b,centers);
  return {common,retention:common/Math.max(an.size,bn.size),motion:motion.distance,unmatched:motion.unmatched,
   bassDistance:Math.min(mod(b.bass-a.bass),mod(a.bass-b.bass)),
   sameHarmony:a.root===b.root&&a.type===b.type&&a.bass===b.bass,
   expectation:expectation.kind,contextual:expectation.contextual};
 });
 const end=path.at(-1),last=transitions.at(-1);
 const anchor=centers.some(c=>c.tonic===end.root&&(c.mode==="menor natural"?MINOR_TONIC_TYPES:MAJOR_TONIC_TYPES).includes(end.type));
 const added=new Set(path.flatMap(c=>[...c.notes,c.bass].map(mod)).filter(n=>!history.has(n)));
 return {
  stability:{candidateTonic:anchor,rootBass:end.bass===end.root,unresolvedSonority:["7","9","dim","dim7","mMaj7","sus2","sus4","7sus4","m7b5"].includes(end.type)},
  expectation:{events:transitions.map(t=>({kind:t.expectation,contextual:t.contextual}))},
  novelty:{newPitchClasses:added.size,relativeToHistory:true},
  continuity:{meanRetention:transitions.reduce((a,t)=>a+t.retention,0)/transitions.length,
   totalPitchClassMotion:transitions.reduce((a,t)=>a+t.motion,0),unmatched:transitions.reduce((a,t)=>a+t.unmatched,0),
   bassMotion:transitions.reduce((a,t)=>a+t.bassDistance,0),literalRepeats:transitions.filter(t=>t.sameHarmony).length},
  color:{extendedChords:path.filter(c=>c.notes.length>3).length,modalHypotheses:modalHypotheses(original).map(m=>({tonic:m.tonic,mode:m.mode,retained:path.every(c=>[...c.notes,c.bass].every(n=>MODAL_INTERVALS[m.mode].includes(mod(n-m.tonic))))}))},
  resolution:{directed:last.expectation==="resolution"&&last.contextual&&anchor&&end.bass===end.root,
   finalType:end.type,scope:"No confirma una cadencia formal."},
  scope:"Descriptores simbólicos; no miden emoción sentida, rugosidad acústica, sorpresa probabilística ni voces reales."
 };
}
`;
function buildCandidate(source,{style=false,beam=18}={}){
 let s=replaceOnce(source,'function tonalHypotheses(chords){',MODAL+'\nfunction tonalHypotheses(chords){');
 s=replaceOnce(s,'candidates:candidates.slice(0,3),explanation:', 'candidates:candidates.slice(0,3),modalHypotheses:modalHypotheses(chords),explanation:');
 s=replaceOnce(s,'return {tonal,compatibleModes,links,','return {tonal,compatibleModes,modalHypotheses:modalHypotheses(chords),links,');
 s=replaceOnce(s,'function composerContinuations(chords,intent,composerId,options={}){',DIMENSIONS+'\nfunction composerContinuations(chords,intent,composerId,options={}){');
 s=replaceOnce(s,'expressiveEvidence,expressiveProfile:creativeProfile,','expressiveEvidence,expressiveDimensions:expressiveDimensions(chords,path,plausible),expressiveProfile:creativeProfile,');
 s=replaceOnce(s,'original:origin.slice(),composerId,intent,ending,endingPreference,','original:origin.slice(),expressiveDimensions:expressiveDimensions(chords,p,centers),composerId,intent,ending,endingPreference,');
 s=replaceOnce(s,'root.CinematicoEngine={composerPianoPerformance,','root.CinematicoEngine={modalHypotheses,expressiveDimensions,composerPianoPerformance,');
 if(style){
  // Saturation control, not a claim of composer identity. Keep repeats possible.
  s=replaceOnce(s,'if(composerId==="goransson"&&same(a,b))score+=3;','if(composerId==="goransson"&&same(a,b))score-=1;');
  s=replaceOnce(s,'if(joined.some((c,i)=>i>0&&c.root===joined[i-1].root&&c.type===joined[i-1].type))score+=2;','if(joined.some((c,i)=>i>0&&c.root!==joined[i-1].root)&&motif.gestures.some(g=>g.kind==="recall"||g.kind==="transposition"))score+=2;');
  s=replaceOnce(s,'if(composerId==="horner"){if(["","m"].includes(a.type)&&["","m"].includes(b.type)&&shared>=1)score+=4;else if(!["","m"].includes(b.type))score-=2;}','if(composerId==="horner"){if(["","m"].includes(a.type)&&["","m"].includes(b.type)&&shared>=1)score+=3;else if(!["","m"].includes(b.type))score-=.75;}');
  s=replaceOnce(s,'if(i>0&&state.path.filter(c=>color(c)).length>=2&&color(b))score-=3;','if(i>0&&state.path.filter(c=>color(c)).length>=2&&color(b))score-=3;\n      if(["newman","giacchino"].includes(composerId)&&i>0&&state.path.filter(c=>c.notes.length>3).length>=1&&b.notes.length>3)score-=1.6;\n      if(["herrmann","elfman"].includes(composerId)&&i>0&&state.path.some(c=>["dim","mMaj7"].includes(c.type))&&["dim","mMaj7"].includes(b.type))score-=1.8;');
 }
 if(!Number.isInteger(beam)||beam<18||beam>40)throw Error('Unsupported search width');
 if(beam!==18)s=replaceOnce(s,'beam=next.slice(0,18);','beam=next.slice(0,'+beam+');');
 return s;
}
if(typeof module!=="undefined")module.exports={buildCandidate};
