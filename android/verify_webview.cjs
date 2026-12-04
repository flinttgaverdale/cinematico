'use strict';
const assert = require('node:assert/strict');
const {execFileSync} = require('node:child_process');
const {setTimeout: delay} = require('node:timers/promises');
const {chromium} = require('playwright');

// Run against an isolated emulator with the debug variant installed.
const app = 'io.github.flinttgaverdale.cinematico.beta02';
const activity = `${app}/io.github.flinttgaverdale.cinematico.MainActivity`;
const studioUrl = 'https://appassets.androidplatform.net/assets/index.html';
const adb = (...args) => execFileSync('adb', args, {encoding: 'utf8', timeout: 45_000}).trim();
const shell = (...args) => adb('shell', ...args);

async function waitFor(probe, purpose) {
 const deadline = Date.now() + 60_000;
 while (Date.now() < deadline) {
  const result = await probe();
  if (result) return result;
  await delay(700);
 }
 throw new Error(purpose);
}

async function main() {
 shell('svc', 'wifi', 'disable');
 shell('svc', 'data', 'disable');
 shell('wm', 'dismiss-keyguard');
 const opened = shell('am', 'start', '-W', '-n', activity);
 assert.match(opened, /Status: ok/, opened);
 const pid = shell('pidof', app);
 assert.match(pid, /^\d+$/);
 await waitFor(() => shell('cat', '/proc/net/unix').includes('@webview_devtools_remote_' + pid), 'No WebView inspector socket');
 const port = adb('forward', 'tcp:0', 'localabstract:webview_devtools_remote_' + pid);
 const endpoint = `http://127.0.0.1:${port}`;
 let browser;
 try {
  // WebView has no browser-level download/context management. Keep its defaults.
  browser = await chromium.connectOverCDP(endpoint, {noDefaults:true});
  const page = await waitFor(() => browser.contexts().flatMap(context => context.pages()).find(item => item.url() === studioUrl), 'Local WebView page did not load');
  await page.locator('#welcomeEnter').click();
  await page.locator('#simpleChords').fill('Dm G Dm G');
  await page.locator('#simpleExplore').click();
  assert.equal(await page.locator('.simple-path').count(), 3);
  await page.getByRole('button', {name:'Original', exact:true}).click();
  await page.waitForFunction(() => simplePreviewSession?.context.state === 'running');
  await page.locator('#simpleOriginal button[aria-pressed="true"]').click();
  assert.match(await page.locator('#simpleListenStatus').textContent(), /detenida/);
  await page.locator('[data-study-open="chords"]').click();
  assert.equal(await page.locator('#userChords').inputValue(), 'Dm G Dm G');
  assert.equal(await page.evaluate(() => localStorage.getItem('cinematico-workspace-v2')), 'advanced');
  console.log('PASS Android WebView: portada, teclado, propuestas, datos del usuario y piano offline');

  // Intentionally terminate this test renderer to exercise WebViewClient recovery.
  const renderer = await page.context().newCDPSession(page);
  void renderer.send('Page.crash').catch(() => {});
  const retryBounds = await waitFor(() => {
   const xmlFile = '/data/local/tmp/senda-webview-test.xml';
   shell('uiautomator', 'dump', xmlFile);
   return shell('cat', xmlFile).match(/text="Volver a intentar"[^>]+bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"/);
  }, 'The native retry prompt never appeared');
  assert.equal(shell('pidof', app), pid, 'The activity process survives the renderer crash');
  const [,left,top,right,bottom] = retryBounds.map(Number);
  shell('input', 'tap', String((left+right)>>1), String((top+bottom)>>1));
  const recovered = await waitFor(() => browser.contexts().flatMap(context => context.pages()).find(item => item !== page && item.url() === studioUrl), 'The retry did not open a new WebView');
  await recovered.locator('#welcomeEnter').click();
  assert.equal(await recovered.locator('body').getAttribute('data-study'), 'chords', 'Renderer recovery preserves the saved workspace');
  console.log('PASS Android WebView: la aplicación sobrevive a la caída, reintenta y conserva el espacio');
 } finally {
  if(browser) await browser.close();
  adb('forward', '--remove', 'tcp:' + port);
 }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
