'use strict';
// Analiza las respuestas del piloto WAV, no las claves MIDI.
function parseCSV(input) {
  const s=input.replace(/^\uFEFF/,''); let rows=[], row=[], field='', quoted=false, closed=false;
  for(let i=0;i<s.length;i++){
    const c=s[i];
    if(quoted){if(c==='"'){if(s[i+1]==='"'){field+='"';i++;}else{quoted=false;closed=true;}}else field+=c;continue;}
    if(c==='"'&&!field&&!closed){quoted=true;continue;}
    if(c===','||c==='\r'||c==='\n'){
      row.push(field);field='';closed=false;
      if(c!==','){rows.push(row);row=[];if(c==='\r'&&s[i+1]==='\n')i++;}
    }else{if(closed||c==='"')throw Error('CSV mal formado');field+=c;}
  }
  if(quoted)throw Error('CSV con comillas sin cerrar');
  if(row.length||field||closed){row.push(field);rows.push(row);}
  return rows.filter(r=>r.some(x=>x!==''));
}

function analyse(key, inputs) {
  const fail=m=>{throw Error(m);};
  if(!key.revision||!Array.isArray(key.records)||!key.records.length)fail('Clave WAV no válida');
  const records=new Map();
  for(const record of key.records){
    if(records.has(record.id)||record.sides?.length!==2||new Set(record.sides.map(s=>s.meaning)).size!==2||!record.sides.every(s=>['before','after'].includes(s.meaning)))fail('Clave de lados no válida');
    records.set(record.id,record);
  }
  if([...records.values()].filter(r=>r.trial?.id==='control').length!==1)fail('Se requiere un control idéntico');
  const counts=()=>({original:0,variante:0,ambas:0,ninguna:0,omitida:0});
  const byPair=Object.fromEntries([...records].map(([id,r])=>[id,{material:r.trial?.id,control:r.trial?.id==='control',...counts()}]));
  const total=counts(), byGroup={0:counts(),1:counts()}, byPosition={}, participants=new Set(), control={ambas:0,ninguna:0,A:0,B:0,omitida:0}, perParticipant=[];
  const expected=['revision','participante_codigo','par','posicion','grupo','eleccion','motivo'];
  for(const input of inputs){
    const rows=parseCSV(input);
    if(JSON.stringify(rows.shift())!==JSON.stringify(expected))fail('Cabecera inesperada');
    if(rows.length!==records.size)fail('Número incorrecto de pares');
    const who=rows[0][1], group=rows[0][4];
    if(!/^[a-f0-9]{8}$/.test(who)||!['0','1'].includes(group)||participants.has(who))fail('Participante duplicado o código/grupo inválido');
    participants.add(who);
    const seen=new Set(), positions=new Set(), summary=counts();
    for(const row of rows){
      if(row.length!==7)fail('Número incorrecto de columnas');
      const [rev,id,pair,position,g,choice]=row;
      if(rev!==key.revision||id!==who||g!==group||!records.has(pair)||seen.has(pair)||!(/^[1-9]\d*$/.test(position))||Number(position)>records.size||positions.has(position))fail('Respuesta incompatible con clave o par/posición duplicados');
      seen.add(pair);positions.add(position);
      const record=records.get(pair), isControl=byPair[pair].control;
      let result;
      if(choice==='A'||choice==='B'){
        const side=choice==='A'?Number(g):1-Number(g);
        result=record.sides[side].meaning==='before'?'original':'variante';
      }else result={'Ambas por igual':'ambas','Ninguna':'ninguna','Omitir':'omitida'}[choice];
      if(!result||!Object.hasOwn(total,result))fail('Elección no válida');
      byPair[pair][result]++;
      if(isControl){control[choice==='A'||choice==='B'?choice:result]++;continue;}
      total[result]++;byGroup[g][result]++;summary[result]++;
      (byPosition[position]??=counts())[result]++;
    }
    perParticipant.push(summary);
  }
  return {revision:key.revision,participantes:participants.size,paresExperimentales:records.size-1,totalesSinControl:total,porPar:byPair,porGrupo:byGroup,porPosicion:byPosition,controlIdentico:control,porParticipanteSinIdentificador:perParticipant,advertencia:'Resultados descriptivos; no tratar pares del mismo participante como observaciones independientes. El control no excluye automáticamente a nadie. Preferencia declarada no demuestra desbloqueo compositivo.'};
}

function selfTest(){
 const key={revision:'test',records:[{id:'p01',trial:{id:'exp'},sides:[{meaning:'before'},{meaning:'after'}]},{id:'p02',trial:{id:'control'},sides:[{meaning:'after'},{meaning:'before'}]}]};
 const header='"revision","participante_codigo","par","posicion","grupo","eleccion","motivo"\r\n';
 const x=header+'"test","aaaaaaaa","p02","1","0","Ambas por igual","texto, con ""comillas"""\r\n"test","aaaaaaaa","p01","2","0","B","línea 1\nlínea 2"\r\n';
 const y=header+'"test","bbbbbbbb","p01","1","1","A",""\r\n"test","bbbbbbbb","p02","2","1","B",""\r\n';
 const z=header+'"test","cccccccc","p01","1","1","Ninguna",""\r\n"test","cccccccc","p02","2","1","Omitir",""\r\n';
 const r=analyse(key,[x,y,z]);
 const check=(v,m)=>{if(!v)throw Error(m);};
 check(r.participantes===3,'participantes');
 check(r.totalesSinControl.variante===2&&r.totalesSinControl.ninguna===1,'decodificación A/B');
 check(r.controlIdentico.ambas===1&&r.controlIdentico.B===1&&r.controlIdentico.omitida===1,'control separado');
 check(r.porPosicion['2'].variante===1,'posición');
 check(parseCSV(x)[1][6]==='texto, con "comillas"','CSV escapado');
 for(const [inputs,label] of [[[x,x],'duplicado'],[[x.replace('"test","aaaaaaaa"','"otra","aaaaaaaa"')],'revisión'],[[x.replace('"p01","2"','"p01","1"')],'posición'],[[x.replace('"B","línea','"X","línea')],'elección']]){
  let rejected=false;try{analyse(key,inputs);}catch{rejected=true;}check(rejected,label);
 }
 return 'PASS: 9 controles sintéticos (decodificación, control, posición, CSV y rechazo de entradas inválidas)';
}

if(require.main===module){
 const fs=require('node:fs');
 const [key,...files]=process.argv.slice(2);
 if(key==='--self-test')console.log(selfTest());
 else {if(!key||!files.length)throw Error('Uso: node research/listening-pilot/analyse.cjs clave-coordinacion.json respuestas*.csv'); console.log(JSON.stringify(analyse(JSON.parse(fs.readFileSync(key,'utf8')),files.map(f=>fs.readFileSync(f,'utf8'))),null,2));}
}
module.exports={parseCSV,analyse,selfTest};
