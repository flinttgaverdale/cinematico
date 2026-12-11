'use strict';

const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const base=process.env.CINEMATICO_TEST_URL||'http://127.0.0.1:4173/';
const near=(a,b,tolerance=1e-6)=>assert.ok(Math.abs(a-b)<=tolerance,`${a} should be close to ${b}`);

async function checkPlans(page){
 await page.evaluate(()=>{
  const labels=['C/Bb','F/A','G7/B','Cmaj7#11','Dbmaj7','Ab7/Gb','Bb7','DmMaj7','Gm7','C7','Fmaj9'];
  const material=labels.map(label=>CinematicoEngine.parseUserProgression(label).chords[0]);
  const expect=(valid,message)=>{if(!valid)throw new Error(message)};
  for(let length=1;length<=material.length;length++){
   const chords=material.slice(0,length);
   const neutral=CinematicoEngine.composerListeningPlan(chords,{fullPreview:true,equalChordDuration:true});
   expect(neutral.status==='ready','Neutral must voice '+length+' chords');
   const original=JSON.stringify(neutral);
   for(const pattern of ['regular','impulso','reposo']){
    const pulses=harmonicRhythmPulses(length,pattern);
    expect(pulses.length===length&&pulses.every(pulse=>pulse>=1),'Positive pulse at every position');
    expect(Math.abs(pulses.reduce((a,b)=>a+b,0)-2*length)<1e-8,'Fixed total in pulses');
    if(length===1||pattern==='regular')expect(pulses.every(pulse=>pulse===2),'Equal harmonic rhythm');
    if(length>1&&pattern==='impulso')expect(pulses.slice(1).every((pulse,i)=>pulse<pulses[i]),'Impulse shortens every successive chord');
    if(length>1&&pattern==='reposo')expect(pulses.slice(0,-1).every(pulse=>pulse<pulses.at(-1)),'Rest gives more time to the last chord');
    const retimed=retimeHarmonicPreview(neutral,pulses);
    expect(retimed.totalSeconds===neutral.totalSeconds,'Matched playback length');
    let end=0;
    for(let i=0;i<length;i++){
     const step=retimed.steps[i],before=neutral.steps[i];
     expect(Math.abs(step.startSeconds-end)<1e-8&&Math.abs(step.durationSeconds-pulses[i])<1e-8,'Only time fields change');
     expect(step.chord===before.chord&&JSON.stringify(step.pitches)===JSON.stringify(before.pitches)&&JSON.stringify(step.frequencies)===JSON.stringify(before.frequencies),'Original chord and voicing preserved');
     expect(step.pitches[0]%12===chords[i].bass,'Written bass stays lowest');
     end+=step.durationSeconds;
    }
    expect(Math.abs(end-neutral.totalSeconds)<1e-8,'Audio ends at the same point');
    expect(JSON.stringify(neutral)===original,'Original listening plan stays intact');
   }
  }
 });
}

(async()=>{
 const browser=await chromium.launch();
 try{
  for(const [width,height,fontScale] of [[320,780,1.5],[390,844,1],[1440,1000,1]]){
   const context=await browser.newContext({viewport:{width,height},isMobile:width<500,hasTouch:width<500});
   const page=await context.newPage();
   const errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.goto(base);
   await page.waitForFunction(()=>navigator.serviceWorker.controller!==null);
   if(width===390){
    await checkPlans(page);
    await context.setOffline(true);
    await page.reload();
   }
   if(fontScale!==1)await page.evaluate(value=>document.documentElement.style.fontSize=value*100+'%',fontScale);
   await page.locator('#welcomeEnter').click();
   await page.evaluate(()=>{
    const play=playPianoTone,fade=fadePianoMaster;
    window.rhythmAudio=[];
    const ids=new Map();
    window.playPianoTone=(context,master,hz,at,held,velocity)=>{
     if(!ids.has(context))ids.set(context,ids.size);
     rhythmAudio.push({type:'note',id:ids.get(context),hz,at,held});
     return play(context,master,hz,at,held,velocity);
    };
    window.fadePianoMaster=(master,at)=>{
     rhythmAudio.push({type:'fade',id:ids.get(master.context),at});
     return fade(master,at);
    };
   });
   await page.locator('#simpleChords').fill('C/Bb F/A G7/B Cmaj7#11');
   await page.locator('#simpleReference').selectOption('horner');
   await page.locator('#simpleExplore').click();
   const cards=page.locator('.simple-path:not([data-composer-experiment])');
   const card=cards.first();
   const more=card.locator(':scope > details > summary');
   const tool=card.locator('.harmonic-rhythm');
   const open=tool.locator(':scope > summary');
   const play=tool.locator('[data-simple-preview]');
   const track=tool.locator('.rhythm-track');
   const chords=await card.locator('.simple-chips .new').allTextContents();
   assert.ok(chords.length>=2);
   assert.equal(await open.isVisible(),false);
   await more.click();
   assert.ok(await open.isVisible());
   assert.equal(await play.isVisible(),false);
   await open.click();
   assert.ok((await open.boundingBox()).height>=48);
   assert.ok((await play.boundingBox()).height>=48);
   assert.ok((await tool.locator('.rhythm-options label').evaluateAll(labels=>labels.map(label=>label.getBoundingClientRect().height))).every(height=>height>=48));
   assert.equal(await tool.getByRole('radio',{name:'Regular'}).isChecked(),true);
   assert.deepEqual(await track.locator('strong').allTextContents(),chords);
   const pulseLabels=()=>track.locator('span').allTextContents();
   assert.deepEqual(await pulseLabels(),chords.map(()=> '2 pulsos'));
   await tool.getByRole('radio',{name:'Regular'}).focus();
   await page.keyboard.press('ArrowRight');
   assert.equal(await tool.getByRole('radio',{name:'Impulso'}).isChecked(),true);
   const pulses=await page.evaluate(n=>harmonicRhythmPulses(n,'impulso'),chords.length);
   const widths=await track.locator('li').evaluateAll(elements=>elements.map(el=>el.getBoundingClientRect().width));
   for(let i=1;i<widths.length;i++)near(widths[i]/widths[0],pulses[i]/pulses[0],.015);
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,'Rhythm track must never overflow the page');
   assert.deepEqual(await page.evaluate(()=>rhythmAudio),[],'Opening the tool and changing a pattern are silent');
   await play.click();
   await page.waitForFunction(()=>simplePreviewSession?.context.state==='running');
   assert.equal(await play.getAttribute('aria-pressed'),'true');
   const scheduled=await page.evaluate(()=>rhythmAudio.filter(event=>event.type==='note'));
   const neutral=await page.evaluate(labels=>{
    const parsed=labels.flatMap(label=>CinematicoEngine.parseUserProgression(label).chords);
    return CinematicoEngine.composerListeningPlan(parsed,{fullPreview:true,equalChordDuration:true});
   },chords);
   let seconds=0,eventIndex=0;
   for(const [i,step] of neutral.steps.entries()){
    for(const hz of step.frequencies){
     const event=scheduled[eventIndex++];
     assert.equal(event.hz,hz);
     near(event.at-scheduled[0].at,seconds);
     near(event.held,pulses[i]-.08);
    }
    seconds+=pulses[i];
   }
   assert.equal(eventIndex,scheduled.length);
   const original=page.locator('[data-simple-preview="0"]');
   await original.click();
   assert.equal(await play.getAttribute('aria-pressed'),'false');
   assert.equal(await page.locator('[data-simple-preview][aria-pressed="true"]').count(),1);
   const switched=await page.evaluate(()=>rhythmAudio);
   const fade=switched.findIndex(event=>event.type==='fade'&&event.id===0);
   assert.ok(fade>=0&&fade<switched.findIndex(event=>event.type==='note'&&event.id===1),'Old audio fades before the new notes are scheduled');
   await tool.getByText('Reposo',{exact:true}).click();
   assert.equal(await original.getAttribute('aria-pressed'),'true','Choosing a rhythm does not play it or affect unrelated listening');
   await play.click();
   await page.waitForFunction(()=>simplePreviewSession?.context.state==='running');
   const beforeChange=await page.evaluate(()=>rhythmAudio.filter(event=>event.type==='note').length);
   await tool.getByText('Regular',{exact:true}).click();
   assert.equal(await play.getAttribute('aria-pressed'),'false');
   assert.equal(await page.evaluate(()=>rhythmAudio.filter(event=>event.type==='note').length),beforeChange);
   await play.click();
   await play.click();
   assert.equal(await play.getAttribute('aria-pressed'),'false');
   assert.equal(await page.locator('#simpleListenStatus').textContent(),'Escucha detenida.');
   await play.click();
   await open.click();
   await page.waitForFunction(()=>!simplePreviewSession);
   await open.click();
   await play.click();
   await more.click();
   await page.waitForFunction(()=>!simplePreviewSession);
   await more.click();
   await play.click();
   await page.locator('[data-study-open="chords"]').click();
   await page.waitForFunction(()=>!simplePreviewSession);
   await page.locator('#workspaceExplore').click();
   await page.locator('#simpleReference').selectOption('');
   const input='Dm7 G/D Dm7 G/D';
   await page.locator('#simpleChords').fill(input);
   await page.locator('#simpleNuances').evaluate(details=>{details.open=true;});
   await page.locator('#simpleMood').selectOption('calma');
   await page.locator('#simpleExplore').click();
   assert.equal(await cards.count(),3);
   assert.equal(await card.locator('h3').textContent(),'Vuelve al acorde de apoyo');
   assert.deepEqual(await card.locator('.simple-chips .new').allTextContents(),['Dm7']);
   assert.equal(await card.locator('.harmonic-rhythm').count(),0,'One chord has no harmonic rhythm variants');
   assert.equal(await cards.nth(1).locator('.harmonic-rhythm').count(),1);
   assert.equal(await page.locator('#simpleChords').inputValue(),input);
   const shortPlay=card.getByRole('button',{name:'Escuchar',exact:true});
   await shortPlay.click();
   await page.waitForFunction(()=>simplePreviewSession?.context.state==='running');
   await shortPlay.click();
   assert.equal(await shortPlay.getAttribute('aria-pressed'),'false');
   await card.locator(':scope > details > summary').click();
   await card.getByRole('button',{name:'Abrir en avanzado'}).click();
   assert.equal(await page.locator('#userChords').inputValue(),input+' Dm7');
   assert.deepEqual(errors,[]);
   console.log('PASS harmonic rhythm and short return '+width+' px'+(width===390?' offline':'')+' · timing, source, playback, keyboard and analysis');
   await context.close();
  }
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1});
