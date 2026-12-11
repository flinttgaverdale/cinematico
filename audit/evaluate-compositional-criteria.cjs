'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const {execFileSync} = require('node:child_process');
const {recommend} = require('./compositional-criteria.cjs');
const corpus = require('../research/compositional-criteria-corpus.json');
require('../engine.js');
const E = globalThis.CinematicoEngine;

const root = path.join(__dirname,'..');
const published = '80c145af5ff3cc326960189a13c522ac5df7ac53';
const previous = 'dfef4ff473a9c84053125fa1a161b0a51a17f1da';
function fromGit(rev) {
 const src = execFileSync('git',['show',`${rev}:engine.js`],{cwd:root,encoding:'utf8'});
 const context = vm.createContext({});
 vm.runInContext(src,context);
 return context.CinematicoEngine;
}
const base = fromGit(published);
const prior = fromGit(previous);
const equal = (a,b,message) => assert.equal(JSON.stringify(a),JSON.stringify(b),message);

function parse(engine, input) {
 const p = engine.parseUserProgression(input);
 assert.equal(p.errors.length,0,input);
 return p.chords;
}

const signature = chords => chords.map(c => [E.spell(c.root-chords[0].root),c.type,E.spell(c.bass-chords[0].root)].join(':')).join('|');
const previousSignatures = new Set();
function register(value) {
 if (typeof value === 'string' && /^(?:[A-G][^ ]* ?){2,8}$/.test(value) && value.includes(' ')) {
  const parsed = E.parseUserProgression(value);
  if (!parsed.errors.length) previousSignatures.add(signature(parsed.chords));
 } else if (value && typeof value === 'object') {
  if (Array.isArray(value) && value.every(v => typeof v === 'string')) register(value.join(' '));
  Object.values(value).forEach(register);
 }
}
const research = path.join(root,'research');
const sources = fs.readdirSync(research).filter(file => file.endsWith('.json') && file !== 'compositional-criteria-corpus.json');
for (const file of sources) register(JSON.parse(fs.readFileSync(path.join(research,file),'utf8')));
const known = new Set(previousSignatures);
const variants = (engine, input, intent, enabled) => engine.composerContinuations(parse(engine,input),intent,'',{allowShortContinuation:enabled});
const simplified = paths => paths.map(({title,chords,contextualKind,direction}) => ({title,chords,contextualKind:contextualKind||null,direction:direction||null}));
const transpose = (c,n) => E.spell(c.root+n)+c.type+(c.root===c.bass?'':'/'+E.spell(c.bass+n));
const bySplit = {};
const rows = [];
for (const example of corpus) {
 const source = parse(E,example.input);
 const sig = signature(source);
 assert.ok(!known.has(sig),`Duplicate or pure transposition of a known source: ${example.id}`);
 known.add(sig);
 const output = recommend(E,source,example.intent,{pulses:example.pulses});
 const metric = bySplit[example.split] ||= {examples:0,cases:0,priorMismatch:0,correctedMismatch:0,selectedMatch:0,abstains:0,counts:[0,0,0,0]};
 metric.examples++;
 const actual = output.selected[0]?.type||'abstain';
 if (actual===example.prefer) metric.selectedMatch++;
 if (actual==='abstain') metric.abstains++;
 metric.counts[output.selected.length]++;
 for(let n=0;n<12;n++) {
  const input = n ? source.map(c=>transpose(c,n)).join(' ') : example.input;
  const inputChords = parse(E,input);
  const original = JSON.stringify(inputChords);
  const before = variants(prior,input,example.intent,true);
  const after = variants(E,input,example.intent,true);
  metric.cases++;
  if(before[0]?.contextualKind!==example.short) metric.priorMismatch++;
  if(after[0]?.contextualKind!==example.short) metric.correctedMismatch++;
  const transposed = recommend(E,inputChords,example.intent,{pulses:example.pulses});
  equal(inputChords,JSON.parse(original),example.id);
  equal(transposed.selected.map(c=>c.type),output.selected.map(c=>c.type),example.id+` +${n}`);
  assert.ok(transposed.selected.length<=3);
  assert.equal(new Set(transposed.selected.map(c=>c.dimension)).size,transposed.selected.length);
  for(const candidate of transposed.selected) {
   assert.ok(candidate.evidence && candidate.selectionReason && candidate.justification.opens);
   if(candidate.operation==='interpret') assert.deepEqual(candidate.chords,[]);
   if(candidate.chords.length) {
    const [target] = parse(E,candidate.chords.join(' '));
    const motion = E.pitchClassMotionEstimate(inputChords.at(-1),target);
    assert.equal(candidate.checks.estimatedMotion,motion.distance);
    assert.ok(candidate.checks.playableLayout);
   }
  }
 }
 rows.push({...example,actual,interpretations:output.context.interpretations,identity:output.context.observable,affordances:output.context.use,
  alternatives:output.alternatives,discarded:output.discarded,experimental:output.selected,
  published:simplified(variants(base,example.input,example.intent,false)),
  prior:simplified(variants(prior,example.input,example.intent,true)),corrected:simplified(variants(E,example.input,example.intent,true))});
}

const heldOut = Object.values(Object.groupBy(corpus.filter(row=>row.split==='reserva'),row=>row.family)).map(group=>group[0]);
const profileStudy = Object.fromEntries(Object.keys(E.COMPOSER_CREATIVE_LENSES).map(id => [id,heldOut.map(example => {
 const chords = parse(E,example.input);
 const reference = base.composerContinuations(parse(base,example.input),example.intent,id);
 const paths = E.composerContinuations(chords,example.intent,id,{allowShortContinuation:true});
 equal(paths,reference,example.id+' '+id);
 return {id:example.id,paths:paths.map(({id,chords,phrase,motif,structure})=>({id,chords,opening:phrase.presentation,
  recurrence:phrase.recurrentLinks,bassLinks:phrase.sustainedLinks,gestures:motif.gestures,
  arrival:phrase.arrivalKind,structuralSpans:structure.relevant.map(span=>span.kind)}))};
})]));

const sameEnding = ['ton-02','cin-06'].map(id=>{
 const item = corpus.find(row=>row.id===id);
 const source = parse(E,item.input);
 return {id,input:item.input,last:source.at(-1).label,gesture:'alegria',selected:recommend(E,source,'alegria').selected.map(c=>c.type)};
});
assert.equal(sameEnding[0].last,sameEnding[1].last);
assert.notDeepEqual(sameEnding[0].selected,sameEnding[1].selected);

console.log(JSON.stringify({published,previous,knownCorpusSignatures:previousSignatures.size,bySplit,rows,profileStudy,sameEnding},null,2));
