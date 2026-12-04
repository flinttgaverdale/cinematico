const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const ctx={};
vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../engine.js'),'utf8'),ctx);
const E=ctx.CinematicoEngine;
const parse=s=>E.parseUserProgression(s).chords;
const moods=['misterio','melancolia','tension','esperanza','nostalgia','epica','tristeza','alegria','ternura','asombro','inquietud','suspense','oscuridad','calma','contraste'];
for(const source of ['C F G7','Cm Abmaj7 Fm7 G7','Am F C G']){
 for(const mood of moods){
  const original=parse(source),snapshot=JSON.stringify(original);
  const ideas=E.emotionalContinuations(original,mood);
  assert.ok(ideas.length>0,mood+' '+source);
  const first=ideas[0];
  assert.match(first.variantDescription,/ajuste armónico estructural/);
  for(let i=1;i<ideas.length;i++){
   const idea=ideas[i],differing=idea.chords.filter((c,j)=>c!==first.chords[j]).length;
   assert.ok(differing>=1,mood+' needs materially distinct chords');
   assert.ok(idea.variantDescription.includes(differing+' de '+idea.chords.length),mood);
  }
  const fingerprints=ideas.map(x=>x.chords.join('|'));
  assert.equal(new Set(fingerprints).size,ideas.length,mood);
  assert.equal(JSON.stringify(original),snapshot,'The composer source must never be rewritten');
 }
}
for(let root=0;root<12;root++){
 const tonic=E.spell(root),dominant=E.spell((root+7)%12);
 for(const suffix of ['m6','m9','mMaj7']){
  for(const source of [tonic+suffix,tonic+suffix+' '+dominant+'7']){
   const arrival=E.emotionalContinuations(parse(source),'calma')[0].chords.at(-1);
   const chord=parse(arrival)[0];
   assert.equal(chord.root,root,source+' tonic');
   assert.equal(chord.type,'madd9',source+' minor arrival');
  }
 }
}
const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
assert.ok(html.includes('q.chords.map')&&html.includes('chordFace(c)'),'Create exposes the actual chord differences visually');
assert.ok(!html.includes('q.variantDescription'),'No generic variant explanation in Create');
console.log('PASS continuation diversity: 45 creative contexts, structural distinction and non-destructive operation');
