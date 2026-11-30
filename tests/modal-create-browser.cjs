'use strict';
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const BASE=process.env.CINEMATICO_TEST_URL||'http://127.0.0.1:4173/';
(async()=>{
 const browser=await chromium.launch();
 try{
  for(const viewport of [{width:1280,height:900},{width:390,height:844}]){
   const ctx=await browser.newContext({viewport,serviceWorkers:'block'}),page=await ctx.newPage(),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.goto(BASE,{waitUntil:'domcontentloaded'});
   const input=page.locator('#simpleChords'),help=page.locator('.modal-create-help');
   await input.fill('Am F C G');await page.locator('#simpleExplore').click();
   assert.equal(await help.count(),0);assert.equal(await page.locator('#simpleResults > .simple-path').count(),3);
   await input.fill('Dm G Dm G');await page.locator('#simpleExplore').click();
   assert.equal(await page.locator('#simpleResults > .simple-path').count(),3);
   assert.equal(await help.count(),1);assert.equal(await help.evaluate(el=>el.open),false);
   assert.equal(await help.locator('[data-modal-choice]').count(),2);
   await help.locator(':scope > summary').click();
   await help.getByRole('button',{name:'Probar desde Dm',exact:true}).click();
   assert.equal(await help.locator('.simple-path').count(),1);
   assert.match(await help.innerText(),/Si presente en los acordes/);
   assert.equal(await input.inputValue(),'Dm G Dm G');
   assert.ok(await help.getByRole('button',{name:'Escuchar',exact:true}).isVisible());
   await help.getByRole('button',{name:'Escuchar',exact:true}).click();
   await page.waitForFunction(()=>document.querySelector('.modal-create-help [data-simple-preview]')?.getAttribute('aria-pressed')==='true');
   await help.locator(':scope > summary').click();
   await page.waitForFunction(()=>document.querySelector('.modal-create-help [data-simple-preview]')?.getAttribute('aria-pressed')==='false');
   await help.locator(':scope > summary').click();
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'no horizontal overflow');
   await help.locator('.simple-path > details > summary').click();
   assert.match(await help.innerText(),/Re dórico/);
   await help.getByRole('button',{name:'Abrir en avanzado'}).click();
   assert.equal(await page.locator('body').getAttribute('data-workspace'),'advanced');
   assert.match(await page.locator('#userChords').inputValue(),/^Dm G Dm G /);
   assert.deepEqual(errors,[]);
   await ctx.close();
  }
 }finally{await browser.close()}
 console.log('PASS contextual modal help on desktop and mobile');
})().catch(e=>{console.error(e);process.exitCode=1});
