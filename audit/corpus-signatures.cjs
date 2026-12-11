'use strict';

const fs = require('node:fs');
const path = require('node:path');

const signature = (E, chords) => chords.map(chord=>[
 E.spell(chord.root-chords[0].root),chord.type,E.spell(chord.bass-chords[0].root)
].join(':')).join('|');

function existingSignatures(E, excluded) {
 const known=new Set();
 function register(value) {
  if(typeof value==='string'&&value.includes(' ')&&/^[A-G][^ ]*( [A-G][^ ]*)+$/.test(value)) {
   const parsed=E.parseUserProgression(value);
   if(!parsed.errors.length&&parsed.chords.length>1)known.add(signature(E,parsed.chords));
  } else if(value&&typeof value==='object') {
   if(Array.isArray(value)&&value.every(item=>typeof item==='string'))register(value.join(' '));
   Object.values(value).forEach(register);
  }
 }
 const research=path.join(__dirname,'..','research');
 for(const file of fs.readdirSync(research)) {
  if(file.endsWith('.json')&&!excluded.includes(file))register(JSON.parse(fs.readFileSync(path.join(research,file),'utf8')));
 }
 return known;
}

module.exports={signature,existingSignatures};
