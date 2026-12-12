'use strict';
/* Screenshot-free geometric regression against the real Chromium layout.
   Run after python3 -m http.server 4173 && npm install playwright. */
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const BASE=process.env.CINEMATICO_TEST_URL||'http://127.0.0.1:4173/';
const screenshots=process.env.CINEMATICO_SCREENSHOTS;
async function capture(page,filename){if(screenshots){require('node:fs').mkdirSync(screenshots,{recursive:true});await page.screenshot({path:require('node:path').join(screenshots,filename+'.png'),fullPage:true,animations:'disabled'});}}

async function check(page,selector,minimum,viewport,label){
 const info=await page.locator(selector).first().evaluate(el=>{
   const r=el.getBoundingClientRect();
   const style=getComputedStyle(el);
   return {left:r.left,right:r.right,width:r.width,visible:style.display!=='none'};
 });
 assert.ok(info.visible,label+': '+selector+' should be visible');
 assert.ok(info.left>=minimum-1,label+': '+selector+' touches left edge '+JSON.stringify(info));
 assert.ok(info.right<=viewport-minimum+1,label+': '+selector+' touches right edge '+JSON.stringify(info));
}
async function overflow(page,where){
 const d=await page.evaluate(()=>({
   width:window.innerWidth,htmlWidth:document.documentElement.scrollWidth,
   bodyWidth:document.body.scrollWidth,
   suspects:Array.from(document.querySelectorAll('*')).filter(el=>{
     const rect=el.getBoundingClientRect(),cs=getComputedStyle(el);
     return cs.display!=='none'&&rect.width>0&&(rect.left< -2||rect.right>innerWidth+2);
   }).slice(0,8).map(el=>({tag:el.tagName,id:el.id,text:(el.textContent||'').trim().slice(0,45),className:typeof el.className==='string'?el.className.slice(0,70):'',rect:Math.round(el.getBoundingClientRect().right)}))
 }));
 assert.ok(d.htmlWidth<=d.width+1&&d.bodyWidth<=d.width+1,
   where+' horizontal document overflow '+JSON.stringify(d));
}
async function checkSafeAreas(browser){
 for(const {viewport,insets} of [
  {viewport:{width:412,height:915},insets:{top:40,right:0,bottom:24,left:0}},
  {viewport:{width:915,height:412},insets:{top:0,right:24,bottom:0,left:40}},
 ]){
  const page=await browser.newPage({viewport,isMobile:true,hasTouch:true});
  try{
   const session=await page.context().newCDPSession(page);
   await session.send('Emulation.setSafeAreaInsetsOverride',{insets});
   for(const path of ['','actualizar.html']){
    await page.goto(new URL(path,BASE).href,{waitUntil:'domcontentloaded'});
    const padding=await page.locator('.shell').evaluate(el=>{
     const style=getComputedStyle(el);
     return ['top','right','bottom','left'].map(side=>parseFloat(style.getPropertyValue('padding-'+side)));
    });
    const gutter=Math.max(16,Math.min(viewport.width*.0465,24));
    const expected=[20+insets.top,gutter+insets.right,28+insets.bottom,gutter+insets.left];
    assert.ok(padding.every((value,i)=>Math.abs(value-expected[i])<1),'The browser adds the insets once: '+padding);
    await overflow(page,'Browser safe area '+viewport.width+' '+path);
   }
  }finally{await page.close();}
 }
}
(async()=>{
 const browser=await chromium.launch({headless:true});
 try{
  await checkSafeAreas(browser);
  const viewports=[320,360,375,390,412,430,768,1024,1440,1920].map(width=>({width,height:850}));
  viewports.push({width:844,height:390},{width:400,height:340},{width:390,height:844,fontScale:1.25},
   {width:320,height:780,fontScale:1.5},{width:430,height:932,fontScale:1.5});
  for(const {width,height,fontScale=1} of viewports){
   const deviceScaleFactor=width<=430?(width===320||width===412?2:3):1;
   const page=await browser.newPage({viewport:{width,height},deviceScaleFactor});
   const errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.goto(BASE,{waitUntil:'domcontentloaded'});
   if(fontScale!==1)await page.evaluate(scale=>{
    document.documentElement.style.fontSize=(scale*100)+'%';
   },fontScale);
   await page.evaluate(()=>document.fonts.ready);
   assert.ok(await page.locator('#welcomeEnter').isVisible());
   assert.ok((await page.locator('#welcomeEnter').boundingBox()).height>=48);
   await overflow(page,'Welcome '+width);
   assert.equal(await page.locator('meta[name="cinematico-design"]').getAttribute('content'),'senda.2');
   assert.equal(await page.locator('#studioShell').isVisible(),false,'Cover is the real entry page');
   const art=page.locator('.welcome-art');
   assert.equal(await art.count(),1,'One path-and-wheel illustration replaces the palette');
   await art.evaluate(image=>image.decode());
   assert.equal(await art.evaluate(image=>image.naturalWidth),1000);
   assert.equal(await page.getByRole('heading',{name:'Senda Harmonic',exact:true}).count(),1);
   const button=await page.locator('#welcomeEnter').boundingBox();
   assert.ok(button.y+button.height<=height+1,'Enter stays above the fold at '+width+'×'+height);
   await capture(page,`${width}x${height}-text${fontScale}-portada`);
   await page.locator('#welcomeEnter').click();
   const gutter=await page.locator('.shell').evaluate(el=>parseFloat(getComputedStyle(el).paddingLeft));
   const expectedGutter=Math.max(16,Math.min(width*.0465,24));
   assert.ok(Math.abs(gutter-expectedGutter)<=1,'Fluid outer gutter: '+width+' => '+gutter);
   const breathingRoom=await page.locator('.shell').evaluate(el=>{
     const style=getComputedStyle(el);
     return {top:parseFloat(style.paddingTop),bottom:parseFloat(style.paddingBottom)};
   });
   assert.deepEqual(breathingRoom,{top:20,bottom:28},'Visual gutters stay independent of text scaling');
   await check(page,'.simple-create',gutter,width,'Create');
   await check(page,'.workspace-switch',width<896?0:gutter,width,'Workspace switch');
   assert.equal(await page.locator('.workspace-switch').evaluate(el=>getComputedStyle(el).position),width<896?'fixed':'static','Mobile uses bottom navigation');
   assert.equal(await page.locator('.workspace-tabs button').count(),5,'Five persistent workspace tabs');
   assert.equal(await page.locator('[data-study-open]:visible').count(),3,'All advanced areas accessible directly from Create');
   assert.equal(await page.locator('.workspace-tabs [aria-pressed="true"]').count(),1,'Only one workspace selected');
   await check(page,'#simpleChords',gutter,width,'Progression input');
   if(width===390&&fontScale===1&&height>=800){
     await page.locator('#simpleChords').fill('C Am F G');
     assert.deepEqual(await page.locator('#createChords small').allTextContents(),['I','vi','IV','V']);
     await page.locator('#simpleChords').fill('C F G Am');
     assert.equal(await page.locator('#createGrades').isVisible(),false,'Ambiguity must not produce certain degrees');
     await page.locator('#simpleExplore').click();
     const baseline=await page.locator('.simple-path .simple-chips').allTextContents();
     await page.locator('#simpleKey').selectOption('Db');
     assert.equal(await page.locator('#quickKey').inputValue(),'Db');
     await page.locator('.simple-context > summary').click();
     await page.locator('#simpleMode').selectOption('lydian');
     await page.locator('.simple-context > summary').click();
     assert.equal(await page.locator('#mode').inputValue(),'lydian');
     await page.locator('#simpleExplore').click();
     assert.deepEqual(await page.locator('.simple-path .simple-chips').allTextContents(),baseline,'Reference settings never retune personal material');
     await page.locator('#simpleChords').fill('');
   }
   const form=await page.locator('#simpleChords').evaluate(el=>{
    const style=getComputedStyle(el);
    return {font:style.fontFamily,weight:style.fontWeight,size:parseFloat(style.fontSize),height:el.offsetHeight};
   });
   assert.match(form.font,/^Inter\b/,'The progression keeps the chord typeface');
   assert.equal(form.weight,'500');
   assert.ok(form.size>=23*fontScale-1&&form.size<=28*fontScale+1,'Prominent chord typography respects text enlargement');
   assert.ok(form.height>=48,'Progression display retains 48px target');
   assert.ok(form.height<=Math.max(56,56*fontScale),'One-line progression stays compact');
   if(width>=870)assert.equal(await page.locator('.simple-fields').evaluate(el=>getComputedStyle(el,'::after').content),'none','No decorative vertical filler beneath progression');
   const brand=await page.locator('.brand h1').evaluate(el=>({size:parseFloat(getComputedStyle(el).fontSize),weight:Number(getComputedStyle(el).fontWeight)}));
   assert.ok(brand.size>=21*fontScale-1&&brand.size<=28*fontScale+1&&brand.weight===420,'The wordmark uses a light display weight');
   assert.ok((await page.locator('.brand').boundingBox()).height<=52*fontScale+2,'The brand row stays compact');
   assert.ok(await page.locator('.brand h1 b').evaluate(el=>Number(getComputedStyle(el).fontWeight)>Number(getComputedStyle(el.parentElement).fontWeight)),'Senda is heavier than Harmonic');
   for(const tab of await page.locator('.workspace-tabs button').all()){
    const target=await tab.boundingBox();
    assert.ok(Math.min(target.width,target.height)>=48,'Workspace navigation keeps a 48px target');
   }
   // Entering from the cover can leave the pointer over the primary action.
   // Measure the resting color, not the intentional hover feedback.
   await page.mouse.move(0,0);
   assert.equal(await page.locator('#simpleExplore').evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(185, 221, 184)','Sage primary action');
   const color=(selector,property='color')=>page.locator(selector).first().evaluate((el,key)=>getComputedStyle(el)[key],property);
   assert.equal(await color('#simpleIntentTitle'),'rgb(241, 242, 236)','Intent title uses ivory');
   const intentions=page.locator('.simple-intent-pills button');
   const intentSurfaces=await intentions.evaluateAll(buttons=>buttons.map(b=>getComputedStyle(b).backgroundImage));
   assert.ok(intentSurfaces.every(fill=>fill.includes('linear-gradient')));
   assert.equal(new Set(intentSurfaces).size,6,'The six existing emotions have different tinted surfaces');
   for(const value of ['calma','misterio','epica','tension','melancolia','esperanza']){
     const target=page.locator(`[data-quick-intent="${value}"]`);
     await target.click();
     assert.equal(await target.getAttribute('aria-pressed'),'true');
     assert.equal(await intentions.locator('[aria-pressed="true"]').count(),0,'Intention buttons contain no nested selection controls');
     assert.equal(await page.locator('.simple-intent-pills button[aria-pressed="true"]').count(),1,'Only one intention selected');
     assert.ok(await target.evaluate(el=>getComputedStyle(el).boxShadow.includes('inset')),'Selected intention has a visible inset marker');
   }
   assert.equal(await page.locator('.simple-context').getAttribute('open'),null,'Mode and context begins collapsed');
   for(const button of await page.locator('.simple-intent-pills button').all()) assert.ok((await button.boundingBox()).height>=48,'Intent target reaches 48px');
   assert.ok((await page.locator('#simpleExplore').boundingBox()).height>=48,'Primary action reaches 48px');
   const brokenIntentWords=await page.locator('.simple-intent-pills button span').evaluateAll(labels=>labels.flatMap(label=>{
    const wordRange=document.createRange();
    const source=label.firstChild;
    const button=label.closest('button').getBoundingClientRect();
    return [...source.textContent.matchAll(/\p{L}+/gu)].flatMap(match=>{
     wordRange.setStart(source,match.index);
     wordRange.setEnd(source,match.index+match[0].length);
     const boxes=[...wordRange.getClientRects()];
     const clipped=boxes.some(box=>box.left<button.left||box.right>button.right);
     return boxes.length===1&&!clipped?[]:[match[0]];
    });
   }));
   assert.deepEqual(brokenIntentWords,[],'Intent labels stay readable without word splitting');
   const nuances=page.locator('#simpleNuances > summary');
   await nuances.focus();
   await page.keyboard.press('Enter');
   assert.ok(await page.locator('#simpleMood').isVisible(),'The disclosure opens with Enter');
   await page.keyboard.press('Tab');
   assert.equal(await page.evaluate(()=>document.activeElement.id),'simpleMood','The select follows its summary in keyboard order');
   const focusedSelect=await page.locator('#simpleMood').evaluate(el=>({
    outline:getComputedStyle(el).outlineWidth,
    height:el.offsetHeight,
   }));
   assert.equal(focusedSelect.outline,'2px','The focused select has an outline');
   assert.ok(focusedSelect.height>=48,'Nuance select reaches 48px');
   await nuances.focus();
   await page.keyboard.press('Space');
   assert.ok(!(await page.locator('#simpleMood').isVisible()),'Space closes the disclosure');
   await overflow(page,'Create '+width);
   await page.locator('#simpleChords').fill('Am F C G');
   await page.locator('#simpleExplore').click();
   assert.equal(await page.locator('.simple-path').count(),3,'Three musical routes still appear');
   assert.equal(await color('.simple-results-intro h3'),'rgb(241, 242, 236)','Proposal headline uses ivory');
   assert.equal(await color('.simple-chips .new'),'rgb(241, 242, 236)','Chord notation stays ivory');
   await check(page,'.simple-path',gutter,width,'Route cards');
   await overflow(page,'Suggestions '+width);
   await page.locator('.simple-context > summary').click();
   if((width===390||width===412)&&fontScale===1){
     await page.locator('#simpleReference').selectOption('goransson');
     await page.locator('#simpleEnding').selectOption('closed');
     for(const id of ['simpleReference','simpleEnding']){
       const fits=await page.locator('#'+id).evaluate(select=>{
         const style=getComputedStyle(select);
         const context=document.createElement('canvas').getContext('2d');
         context.font=`${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
         const available=select.clientWidth-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight)-14;
         return context.measureText(select.selectedOptions[0].text).width<=available;
       });
       assert.ok(fits,id+' preserves the longer selected value in the compact layout');
     }
     await page.locator('#simpleEnding').selectOption('auto');
   }
   await page.locator('#simpleReference').selectOption('horner');
   assert.ok(await page.locator('#simpleEnding').isVisible(),'Conditional phrase direction stays reachable');
   await page.locator('.simple-context > summary').click();
   await page.locator('#simpleExplore').click();
   assert.equal(await page.locator('.simple-path').count(),3);
   await check(page,'#simpleReference',gutter,width,'Composer selection');
   const routes=await page.locator('.simple-path').evaluateAll(cards=>cards.map(card=>{
     const style=getComputedStyle(card);
     const bounds=card.getBoundingClientRect();
     const chords=[...card.querySelectorAll('.chord')].map(el=>el.getBoundingClientRect());
     return {
       tone: style.getPropertyValue('--route-tone').trim(),
       fill: style.backgroundImage,
       chordInCard: chords.every(chord=>chord.left>=bounds.left&&chord.right<=bounds.right)
     };
   }));
   assert.equal(new Set(routes.map(route=>route.tone)).size,3,'Three route cards have distinct accents');
   assert.ok(routes.every(route=>route.fill.includes('radial-gradient')&&route.chordInCard),'Glass tints stay behind readable chord faces');

   if(width===390||width===412){
     if(fontScale===1&&height>=800){
       const density=await page.locator('.simple-path').evaluateAll(rows=>{
         const rects=rows.map(row=>row.getBoundingClientRect());
         return {firstTop:Math.round(rects[0].top+scrollY),totalHeight:Math.round(rects.at(-1).bottom-rects[0].top),rows:rects.map(r=>Math.round(r.height))};
       });
       console.log('COMPACT DENSITY',width,JSON.stringify(density));
       assert.ok(density.firstTop<=760,'First proposal stays within 760 CSS px on a standard mobile display');
       assert.ok(density.totalHeight<=480,'Three compact cards fit in 480 CSS px including surfaces');
     }
   }
   for(const card of await page.locator('.simple-path').all()){
     for(const selector of [':scope > details > summary','.simple-audio-row button']){
       const control=card.locator(selector);
       const target=await control.boundingBox();
       assert.ok(Math.min(target.height,target.width)>=48,'The More disclosure preserves a 48 by 48px touch target');
     }
   }
   await page.mouse.move(0,0);
   await page.evaluate(()=>{document.activeElement?.blur();scrollTo(0,0)});
   await capture(page,`${width}x${height}-text${fontScale}-crear`);
   for(const card of await page.locator('.simple-path').all()){
    const action=card.locator('.simple-audio-row');
    assert.ok(await action.isVisible());
    assert.equal(await action.locator('button').count(),1,'One prominent listening action');
    assert.equal(await card.locator('[data-open-advanced]').isVisible(),false,'Advanced analysis is optional');
    assert.equal(await card.locator('.simple-extra-actions').isVisible(),false,'Extra actions stay collapsed');
    if(width<=430)for(const button of await action.locator('button').all())assert.ok((await button.boundingBox()).height>=48,'Audio touch target');
   }
   await page.locator('.simple-path').first().locator(':scope > details > summary').click();
   await overflow(page,'Expanded composer result '+width);

   // Dense harmonic notation: preserve each complete symbol in the DOM and
   // ensure that the incoming arrow and chord stay on one flex row.
   await page.locator('#simpleChords').fill('Cmaj7#11 F#m/C# DmMaj7 G7/B');
   if(width<=430)assert.ok(await page.locator('#simpleChords').evaluate(el=>
    el.localName==='textarea'&&el.scrollWidth<=el.clientWidth+1&&el.scrollHeight<=el.clientHeight+1),
   'The full long progression remains in the editor without horizontal scrolling');
   await page.locator('#simpleExplore').click();
   assert.equal(await page.locator('.simple-path').count(),3);
   assert.equal(await page.locator('.simple-start-chips .original-chord').count(),4);
   const badSteps=await page.locator('.chord-step').evaluateAll(steps=>steps.filter(step=>{
    const r=step.getBoundingClientRect(),arrow=step.querySelector('.simple-arrow'),chord=step.querySelector('.new,.original-chord');
    if(!chord)return true;
    const c=chord.getBoundingClientRect();
    if(c.left<r.left-1||c.right>r.right+1)return true;
    if(!arrow)return false;
    const a=arrow.getBoundingClientRect();
    return a.right>c.left+1||a.bottom<c.top||a.top>c.bottom;
   }).map(step=>step.textContent));
   assert.deepEqual(badSteps,[],'Arrow and complete chord remain grouped');
   await overflow(page,'Dense chord notation '+width);
   await page.locator('#workspaceAdvanced').click();
   await check(page,'.advanced-navigation',gutter,width,'Advanced choice');
   const navBroken=await page.locator('.workspace-tabs .module-title:visible').evaluateAll(labels=>labels.flatMap(label=>{
     const node=label.firstChild,range=document.createRange(),button=label.closest('button').getBoundingClientRect();
     return [...node.textContent.matchAll(/\p{L}+/gu)].filter(word=>{
       range.setStart(node,word.index);range.setEnd(node,word.index+word[0].length);
       const boxes=[...range.getClientRects()];
       return boxes.length!==1||boxes.some(box=>box.left<button.left-1||box.right>button.right+1);
     }).map(word=>word[0]);
   }));
   assert.deepEqual(navBroken,[],'Navigation keeps labels intact');
   assert.equal(await page.locator('.advanced-entry:visible').count(),6,'Advanced opens existing concepts');
   await capture(page,`${width}x${height}-text${fontScale}-avanzado`);
   assert.equal(await page.locator('#studioGuide').count(),0,'Advanced study should start with the area chooser');
   await overflow(page,'Advanced home '+width);
   for(const mode of ['chords','inspire','tools']){
     const modeButton='[data-study-open="'+mode+'"]';
     await page.locator(modeButton).click();
     assert.equal(await page.locator('.workspace-tabs [aria-pressed="true"]').count(),1);
     assert.ok(await page.locator('#workspaceExplore').isVisible(),'Create remains accessible');
     assert.equal(await page.locator('#areaHeading').innerText(),({chords:'Mis acordes',inspire:'Inspiración',tools:'Herramientas'})[mode]);
     assert.notEqual(await color(modeButton,'backgroundColor'),'rgba(0, 0, 0, 0)','The selected tab has a tinted surface');
     if(mode==='chords'){
       assert.ok((await color('#chordEditor','backgroundImage')).includes('linear-gradient'),'Progression editor has a tinted surface');
       assert.equal(await page.locator('#studyVoicesDetails[open],#studyMore[open]').count(),0,'Overview remains collapsed');
       assert.notEqual(await color('#studyVoicesDetails','backgroundImage'),await color('#studyMore','backgroundImage'),'Closed disclosures retain distinct tints');
       for(const summary of await page.locator('#studyVoicesDetails > summary,#studyMore > summary').all()){
         assert.ok((await summary.boundingBox()).height>=48,'Overview disclosures preserve touch target');
         assert.ok(await summary.evaluate(el=>getComputedStyle(el,'::after').borderRightWidth!=='0px'),'Collapsed disclosure has an expansion glyph');
       }
       await overflow(page,'Closed colorful chord overview '+width);
       await capture(page,`${width}x${height}-text${fontScale}-chords-overview`);
       if(width<=430){
         await page.locator('#studyVoicesDetails > summary').click();
         await page.locator('#labLockDetails > summary').click();
         await page.locator('#labVoiceStyle').selectOption('sustained');
         for(const selector of ['#labVoiceCount','#labVoiceStyle','#labLockVoice']){
           const select=page.locator(selector);
           assert.ok((await select.boundingBox()).height>=48,'Voice select reaches 48px');
           assert.ok(await select.evaluate(el=>{
             const style=getComputedStyle(el);
             const context=document.createElement('canvas').getContext('2d');
             context.font=style.font;
             const label=context.measureText(el.selectedOptions[0].text).width;
             const available=el.clientWidth-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight)-14;
             return label<=available;
           }),selector+' selected label fits next to the native arrow');
         }
       }
       if(!await page.locator('#userChords').isVisible())await page.locator('#chordEditor > summary').click();
       await page.locator('#userChords').fill('Am F C G');
       await page.locator('#userAnalyze').click();
       const alternatives=page.locator('#userAlternatives .tech-card');
       assert.ok(await alternatives.count()>0,'Chord alternatives still render');
       assert.match(await page.locator('footer').textContent(),/SendaHarmonic/);
       const userChords=page.locator('#userProgress button');
       assert.equal(await userChords.count(),4);
       assert.equal(await userChords.locator('strong').count(),4,'Chord names use the common face');
       assert.notEqual(await color('#userProgress [aria-pressed="true"]','borderTopColor'),await color('#userProgress [aria-pressed="false"]','borderTopColor'),'Selection has a visible outline');
       const alternativeFills=await alternatives.evaluateAll(cards=>cards.map(card=>getComputedStyle(card).backgroundImage));
       assert.ok(alternativeFills.every(fill=>fill.includes('linear-gradient')),'Alternative cards retain tinted glass');
       assert.ok(new Set(alternativeFills).size>1,'Alternatives have variation within the shared palette');
       for(const summary of await alternatives.locator('.alternative-details > summary').all()){
         assert.ok((await summary.boundingBox()).height>=48,'Alternative disclosure retains the touch target');
       }
       assert.ok(await alternatives.first().locator('.alternative-notes').isVisible(),'Notes remain visible');
       assert.ok(await alternatives.first().locator('.alternative-common').first().isVisible(),'Common tones remain visible');
       assert.equal(await alternatives.first().locator('.alternative-common').first().evaluate(el=>getComputedStyle(el).backgroundColor),'rgba(167, 204, 185, 0.075)','Common tones have a distinct mint surface');

       assert.equal(await page.locator('#userAlternatives .alternative-details[open]').count(),0,'Analysis is optional by default');
       const explanation=alternatives.first().locator('.alternative-details');
       await explanation.locator('summary').click();
       assert.ok(await explanation.locator('p').first().isVisible(),'Explanation remains available');
       await explanation.locator('summary').click();
       await page.locator('#contrastLens').selectOption('contrast');
       assert.ok(await page.locator('#userAlternatives .tech-card').count()>0,'Contrast alternatives remain available');
       assert.equal(await page.locator('#userAlternatives .alternative-details[open]').count(),0);
       assert.equal(await page.locator('#userAlternatives .tech-card > small').count(),0,'Contrast rank is absent from the alternative list');
       assert.ok(!(await page.locator('#studyTonalDetails > summary').isVisible()),'Tonal analysis starts inside Más');
       await page.locator('#studyMore > summary').click();
       assert.ok(await page.locator('#studyAnalysisDetails > summary').isVisible(),'Analysis stays reachable');
       assert.equal(await page.evaluate(()=>document.querySelector('#userAlternatives').compareDocumentPosition(document.querySelector('#studyMore'))&Node.DOCUMENT_POSITION_FOLLOWING),4,
        'Playable alternatives precede analysis');
       await page.locator('#studyMore > summary').click();
       await overflow(page,'Compact alternatives '+width);

     }
     if(mode==='inspire'){
       assert.equal(await color('label[for="emotion"]'),'rgb(222, 208, 171)','Advanced intention uses earth tones');
       assert.equal(await color('label[for="composer"]'),'rgb(201, 196, 225)','Advanced reference uses lavender');
       assert.ok(await page.locator('#techCards').isVisible(),'Creative resources remain visible');

       const wheel=page.locator('#circle [data-key]');
       const wheelColors=await wheel.evaluateAll(nodes=>nodes.map(n=>getComputedStyle(n).getPropertyValue('--sector-tone').trim()));
       assert.equal(new Set(wheelColors).size,12,'Each fifths-wheel sector has its own decorative color');
       assert.equal(await wheel.locator('.wheel-sector').count(),12,'The graphic is a continuous twelve-sector ring');
       assert.equal(await wheel.count(),12,'The wheel preserves twelve selectable keys');

       const separated=await page.locator('#circle').evaluate(svg=>{
        const label=svg.querySelector('.corelabel').getBBox(), key=svg.querySelector('.corekey').getBBox();
        return label.y+label.height<=key.y+1;
       });
       assert.ok(separated,'Wheel tonic and label do not overlap');
       for(const [index,key] of [[1,'Enter'],[2,'Space']]){
         const note=wheel.nth(index);
         const name=await note.getAttribute('data-key');
         await note.focus();
         await page.keyboard.press(key);
         assert.equal(await note.locator('.wheel-sector').evaluate(el=>getComputedStyle(el).strokeWidth),'4px','The focused sector has a visible outline');
         assert.equal(await page.evaluate(()=>document.activeElement.getAttribute('data-key')),name,'Wheel activation retains keyboard focus');
         assert.equal(await note.getAttribute('aria-pressed'),'true');
         await page.keyboard.press('Tab');
         assert.equal(await page.evaluate(()=>document.activeElement.getAttribute('data-key')),await wheel.nth(index+1).getAttribute('data-key'));
       }
       if(width<=430){
         const note=wheel.first();
         const target=note.locator('.node-hit');
         await target.scrollIntoViewIfNeeded();
         const hitBox=await target.boundingBox();
         assert.ok(hitBox.width>=48&&hitBox.height>=48,'Wheel note touch target reaches 48px');
         await page.mouse.click(hitBox.x+hitBox.width/2,hitBox.y+2);
         assert.equal(await note.getAttribute('aria-pressed'),'true','The area beyond the visible disc selects the note');
       }
       if(width===412&&fontScale===1){
         const svg=page.locator('#circle');
         await svg.scrollIntoViewIfNeeded();
         const positions=await svg.evaluate(element=>Array.from(element.querySelectorAll('[data-key]'),(node,i)=>{
           const angle=-Math.PI/2+i*Math.PI/6;
           const coordinates=new DOMPoint(210+117*Math.cos(angle),210+117*Math.sin(angle))
             .matrixTransform(element.getScreenCTM());
           return {key:node.dataset.key,x:coordinates.x,y:coordinates.y};
         }));
         for(const {key,x,y} of positions){
           await page.mouse.click(x,y);
           assert.equal(await svg.locator('.corekey').textContent(),key,'Sector fill is interactive away from the note disc');
           assert.equal(await svg.locator('[aria-pressed="true"]').count(),1);
         }
       }
     }
     if(mode==='tools'){
       for(const panel of await page.locator('.study-tool > summary').all()) await panel.click();
       assert.deepEqual(await page.locator('.study-tool > summary > .tool-heading').allTextContents(),['Cómo enlazar los acordes','Cambiar un acorde','Explorar tonalidades']);
       assert.equal(await page.locator('#vlStyleNote').isVisible(),false,'Style explanation is optional');
       assert.equal(await page.locator('#vlChord').isVisible(),false,'Voice note locks are optional');
       assert.ok(await page.locator('#voiceLeading').evaluate(el=>Boolean(el.compareDocumentPosition(document.querySelector('#vlEditDetails'))&Node.DOCUMENT_POSITION_FOLLOWING)),'Graph precedes editing controls');
       await page.locator('#vlEditDetails > summary').click();
       assert.ok(await page.locator('#vlChord').isVisible(),'Voice editing remains accessible');
       await page.locator('#vlEditDetails > summary').click();

       assert.equal(await page.locator('#voiceLeading .vl-movements').isVisible(),false,'Detailed intervals are optional');
       assert.ok(await page.locator('#mods .mod').count()>0,'Tonal routes remain available');
       assert.equal(await page.locator('#mods .mod-details[open]').count(),0,'Tonal explanations are collapsed initially');
       const firstRoute=page.locator('#mods .mod-details').first();
       await firstRoute.locator('summary').click();
       assert.ok(await firstRoute.locator('.mod-feel').isVisible(),'Tonal explanation opens on request');
       await firstRoute.locator('summary').click();
       await overflow(page,'Optional tool explanations '+width);

       const chart=page.getByRole('region',{name:'Gráfico de conducción de voces'});
       assert.ok(await chart.isVisible());
       if(width<=430){
         const help=page.locator('[data-study-panel="tools"] .help-details > summary:visible').first();
         assert.ok((await help.boundingBox()).height>=48,'Contextual help reaches 48px on mobile');
         const legend=page.locator('#voiceLeading .vl-legend');
         const summary=page.locator('#voiceLeading .vl-summary');
         const leftBefore=(await legend.boundingBox()).x;
         const summaryBefore=(await summary.boundingBox()).x;
         const needsScroll=await chart.evaluate(el=>el.scrollWidth>el.clientWidth+1);
         if(needsScroll){
           await chart.focus();
           await page.keyboard.press('ArrowRight');
           await page.waitForFunction(()=>document.querySelector('#voiceLeading .vl-scroll').scrollLeft>0);
         }
         assert.equal((await legend.boundingBox()).x,leftBefore,'Legend stays stationary while graph scrolls');
         assert.equal((await summary.boundingBox()).x,summaryBefore,'Explanations stay stationary while graph scrolls');
         await chart.evaluate(el=>{el.scrollLeft=0;el.blur()});
       }
     }
     await overflow(page,'Advanced '+mode+' '+width);
     await page.mouse.move(0,0);
     await page.evaluate(()=>{document.activeElement?.blur();scrollTo(0,0)});
     await capture(page,`${width}x${height}-text${fontScale}-${mode}`);
   }
   assert.deepEqual(errors,[],'Runtime errors at '+width+': '+errors.join('; '));
   await page.close();
   console.log('PASS responsive viewport',width+'×'+height,'DPR '+deviceScaleFactor,'text ×'+fontScale);
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
