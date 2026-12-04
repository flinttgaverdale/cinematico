'use strict';
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const base=process.env.CINEMATICO_TEST_URL||'http://127.0.0.1:4173/';
(async()=>{
 const browser=await chromium.launch();
 try{
  for(const width of [320,1280]){
   const page=await browser.newPage({viewport:{width,height:850}});
   const errors=[];
   page.on('pageerror',error=>errors.push(error.message));
   await page.goto(base,{waitUntil:'domcontentloaded'});
   await page.locator('#welcomeEnter').click();
   await page.locator('#simpleChords').fill('Am F C G');
   await page.locator('#simpleExplore').click();
   assert.equal(await page.locator('.simple-path').count(),3);
   assert.equal(await page.locator('[data-composer-experiment]').count(),0);
   await page.locator('#simpleNuances > summary').click();
   await page.locator('#simpleReference').selectOption('herrmann');
   assert.equal(await page.locator('.simple-path').count(),0);
   await page.locator('#simpleExplore').click();
   const cards=page.locator('.simple-path');
   assert.equal(await cards.count(),3);
   assert.match(await cards.nth(0).textContent(),/Sigue tu idea/);
   assert.match(await cards.nth(1).textContent(),/Dale otro color/);
   assert.match(await cards.nth(2).textContent(),/Prueba un contraste/);
   assert.deepEqual(await cards.evaluateAll(items=>items.map(card=>card.dataset.routeType)),['continuity','transformation','contrast']);
   assert.equal(await cards.locator('.route-mark[aria-hidden="true"]').count(),3,'Each named path has a visual sign');
   const before=await cards.locator('.simple-chips').allTextContents();
   await page.locator('.simple-context > summary').click();
   await page.locator('#simpleEnding').selectOption('closed');
   await page.locator('#simpleExplore').click();
   assert.notDeepEqual(await cards.locator('.simple-chips').allTextContents(),before);
   await page.locator('#simpleEnding').selectOption('auto');
   await page.locator('.simple-context > summary').click();
   await page.locator('#simpleExplore').click();
   await page.getByRole('button',{name:'Original',exact:true}).click();
   assert.match(await page.locator('#simpleListenStatus').textContent(),/Escuchando Original/);
   await cards.first().locator(':scope > details > summary').click();
   await cards.first().getByRole('button',{name:'Continuación',exact:true}).click();
   assert.match(await page.locator('#simpleListenStatus').textContent(),/Escuchando Continuación/);
   const options=page.locator('.simple-path').first().locator(':scope > details > summary');
   await options.click();
   await page.waitForFunction(()=>document.querySelector('#simpleListenStatus').textContent==='Escucha detenida.');
   assert.equal(await page.locator('[data-simple-preview][aria-pressed="true"]').count(),0,'Closing Más stops the hidden playback');

   await cards.first().getByRole('button',{name:'Escuchar',exact:true}).click();
   assert.match(await page.locator('#simpleListenStatus').textContent(),/Escuchando la propuesta/);
   await cards.first().getByRole('button',{name:'Detener',exact:true}).click();
   assert.match(await page.locator('#simpleListenStatus').textContent(),/Escucha detenida/);
   await options.click();
   await cards.first().getByRole('button',{name:'Piano interpretado',exact:true}).click();
   assert.match(await page.locator('#simpleListenStatus').textContent(),/mismo piano, realización expresiva/);
   assert.match(await cards.first().textContent(),/Ejercicio original/);
   assert.doesNotMatch(await cards.first().textContent(),/Gesto armónico:|Desarrollo de la frase|Contexto musical/,'Create omits generic stylistic justification');
   assert.equal(await cards.locator('.simple-direction:not([data-harmonic-memory]):not([data-modal-continuity])').count(),0,'Only factual memory and modal clues remain');
   assert.equal(await cards.locator('.harmonic-rhythm').count(),3,'All rhythm options remain available');
   assert.equal(await page.locator('#simpleChords').inputValue(),'Am F C G');
   await page.locator('#simpleReference').selectOption('goransson');
   await page.locator('#simpleExplore').click();
   assert.notDeepEqual(await cards.locator('.simple-chips').allTextContents(),before);
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
   await page.locator('#workspaceAdvanced').click();
   await page.locator('[data-study-open="chords"]').click();
   await page.locator('#studyProcedureDetails > summary').click();
   assert.match(await page.locator('#studyProcedure').textContent(),/Cambia energía sin reharmonizar/);
   assert.equal(await page.locator('#userChords').inputValue(),'Am F C G');
   await page.locator('#workspaceExplore').click();
   await page.locator('#simpleReference').selectOption('williams');
   await page.locator('#simpleExplore').click();
   assert.match(await page.locator('.simple-path').first().textContent(),/Sigue tu idea/);
   if(!await page.locator('#simpleMood').isVisible())await page.locator('#simpleNuances > summary').click();
   await page.locator('#simpleMood').selectOption('suspense');
   await page.locator('#workspaceAdvanced').click();
   await page.locator('[data-study-open="chords"]').click();
   assert.match(await page.locator('#studyProcedure').textContent(),/Da más espacio a la llegada/);
   await page.locator('#workspaceExplore').click();
   await page.locator('#simpleExplore').click();
   await page.evaluate(()=>{
    window.AudioContext=class extends window.AudioContext {
     resume(){return Promise.reject(new Error('Audio denied'));}
    };
   });
   await page.getByRole('button',{name:'Original',exact:true}).click();
   await page.waitForFunction(()=>document.querySelector('#simpleListenStatus').textContent.includes('No se pudo iniciar'));
   assert.equal(await page.getByRole('button',{name:'Original',exact:true}).getAttribute('aria-pressed'),'false');
   assert.deepEqual(errors,[]);
   console.log('PASS contextual composer UI '+width+' px: optional lens, real Web Audio A/B, unchanged input and advanced evidence');
   await page.close();
  }
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
