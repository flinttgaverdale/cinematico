'use strict';

const assert = require('node:assert/strict');
const {execFileSync} = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const cases = require('../research/cognition-cases-2026-12-11.json');
const root = path.join(__dirname, '..');
const baseCommit = '80c145af5ff3cc326960189a13c522ac5df7ac53';
const baseSource = execFileSync('git', ['show', `${baseCommit}:engine.js`], {cwd:root, encoding:'utf8'});
const currentSource = fs.readFileSync(path.join(root, 'engine.js'), 'utf8');
const marker = 'const selected=beam.find(s=>!used.has(s.path.map(c=>c.label).join("|")));';
assert.equal(currentSource.split(marker).length, 2);
// Measure an alternate selection over the current beam, leaving the deployed selector alone.
const experimentalSource = currentSource.replace(marker, `
  const eligible=beam.filter(s=>!used.has(s.path.map(c=>c.label).join("|")));
  const best=eligible[0];
  const contour=steps=>steps.map(c=>c.root+":"+c.bass).join("|");
  const existing=new Set(out.map(idea=>contour(parseUserProgression(idea.chords.join(" ")).chords)));
  const selected=best&&eligible.find(s=>best.score-s.score<=2&&!existing.has(contour(s.path)))||best;
 `);

function fromSource(source) {
 const context = vm.createContext({});
 vm.runInContext(source, context);
 return context.CinematicoEngine;
}

const base = fromSource(baseSource);
const current = fromSource(currentSource);
const experiment = fromSource(experimentalSource);
const variants = Object.keys(current.COMPOSER_CREATIVE_LENSES);
const equal = (a,b) => assert.equal(JSON.stringify(a), JSON.stringify(b));

function parse(engine, labels) {
 const result = engine.parseUserProgression(Array.isArray(labels) ? labels.join(' ') : labels);
 assert.equal(result.errors.length, 0, String(labels));
 return result.chords;
}

function dimensions(engine, source, paths) {
 const original = parse(engine, source);
 const last = original.at(-1);
 const sourcePitch = new Set(original.flatMap(chord => [...chord.notes, chord.bass]));
 const chordKey = chord => [chord.root, chord.bass, ...chord.notes.slice().sort((a,b) => a-b)].join(':');
 return paths.map(idea => {
  const written = parse(engine, idea.chords);
  const first = written[0];
  const end = written.at(-1);
  const link = engine.pitchClassMotionEstimate(last, first);
  return {
   chords:idea.chords, firstSharedTones:last.notes.filter(note => first.notes.includes(note)).length,
   firstPcMotion:link.distance, firstUnmatchedTones:link.unmatched,
   writtenBassHeld:written.every(chord => chord.bass === last.bass),
   recall:written.filter(chord => original.some(previous => chordKey(previous) === chordKey(chord))).length,
   unintroducedPcs:[...new Set(written.flatMap(chord => [...chord.notes, chord.bass]))].filter(note => !sourcePitch.has(note)),
   endingRoot:end.root, endingBass:end.bass, endingType:end.type,
   shortReason:idea.contextualKind||null, explanation:idea.contextualKind ? idea.explanation : null
  };
 });
}

function overlap(engine, paths) {
 const parsed = paths.map(idea => parse(engine, idea.chords));
 let pairs = 0, sameRoots = 0, sameRootBass = 0;
 for (const [i, a] of parsed.entries()) {
  for (const b of parsed.slice(i + 1)) {
   pairs++;
   if (a.length !== b.length || !a.every((chord, step) => chord.root === b[step].root)) continue;
   sameRoots++;
   if (a.every((chord, step) => chord.bass === b[step].bass)) sameRootBass++;
  }
 }
 return {pairs, sameRoots, sameRootBass};
}

const bySet = Object.fromEntries([...new Set(cases.map(item => item.set))].map(set => [set, {
 base:{pairs:0, sameRoots:0, sameRootBass:0}, experiment:{pairs:0, sameRoots:0, sameRootBass:0}, sets:0, changed:0
}]));
const changed = [];
const rows = cases.map(({id,set,input,intent,reason}) => {
 const original = parse(current,input);
 const before = base.composerContinuations(parse(base,input),intent,'');
 const after = current.composerContinuations(original,intent,'',{allowShortContinuation:true});
 for (const mood of new Set([intent, 'contraste'])) {
  for (const reference of variants) {
   const released = base.composerContinuations(parse(base,input),mood,reference);
   const stable = current.composerContinuations(original,mood,reference,{allowShortContinuation:true});
   equal(released, stable);
   const trial = experiment.composerContinuations(parse(experiment,input),mood,reference);
   assert.equal(trial.length, stable.length);
   const report = bySet[set];
   report.sets++;
   for (const [key, engine, paths] of [['base',current,stable],['experiment',experiment,trial]]) {
    for (const [metric,value] of Object.entries(overlap(engine,paths))) report[key][metric] += value;
   }
   if (trial.some((idea,i) => idea.chords.join('|') !== stable[i].chords.join('|'))) {
    report.changed++;
    changed.push({id,mood,reference,before:stable.map(i => i.chords),trial:trial.map(i => i.chords)});
   }
  }
 }
 return {id,set,input,intent,reason,tonal:current.tonalHypotheses(original).candidates.map(c => c.displayLabel),
  before:dimensions(base,input,before),after:dimensions(current,input,after)};
});

console.log(JSON.stringify({baseCommit,rows,profileStudy:{bySet,changed}},null,2));
