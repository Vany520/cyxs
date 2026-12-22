const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
const {build,open,pixels,snap}=require('./browser.cjs');

async function pair(a,b){
  await a.click('#double');await a.fill('#nick','太阳');await a.click('[data-do=create]');
  const room=await a.innerText('#roomNumber');assert.match(room,/^\d{7,19}$/);
  await b.click('#double');await b.fill('#nick','月亮');await b.fill('#code',room);await b.click('#join button');
  await a.waitForSelector('#passphrase');assert.equal(await a.innerText('#passphrase'),await b.innerText('#passphrase'));
  await a.click('[data-do=confirm]');await b.click('[data-do=confirm]');
  for(const p of [a,b]){await p.waitForSelector('#hud');await pixels(p)}
  return room;
}
async function chat(a,b){
  await a.click('#chat');assert.notEqual(await a.evaluate(()=>document.activeElement.id),'words');
  await a.fill('#words','从这边走');await a.keyboard.press('Enter');await b.waitForSelector('#latest');
  assert.ok((await b.innerText('#latest')).includes('从这边走'));
  await b.keyboard.down('KeyW');await b.click('#chat');await b.waitForTimeout(161);await b.keyboard.up('KeyW');
  await b.waitForSelector('#conversation');await snap(b,'chat-live');
  await b.fill('#words','别误发');await b.locator('#words').dispatchEvent('compositionstart');await b.keyboard.press('Enter');
  assert.equal(await b.inputValue('#words'),'别误发');await b.locator('#words').dispatchEvent('compositionend');
  assert.equal(await a.locator('#messages p').count(),1);
  await b.keyboard.press('Enter');await a.locator('#messages p').filter({hasText:'别误发'}).waitFor();
  await b.click('#hideChat');await a.click('#hideChat');
}
async function reconnect(a,b){
  await a.reload();await b.waitForSelector('[data-do=continueRoom]');await a.click('#resumeRoom');
  await a.click('[data-do=continueRoom]');await b.click('[data-do=continueRoom]');
  await a.waitForSelector('#hud');await b.waitForSelector('#hud');
  await b.click('#pause');await a.waitForSelector('dialog#panel[open]');
  await b.click('[data-do=continue]');await a.waitForSelector('#hud');
  await a.click('#pause');await a.click('[data-do=leave]');await b.waitForSelector('#home');
}
async function run(){
  const {start}=await import('../server/http.mjs');
  let n=1000000;const store={issue:()=>String(n++),close(){},best(){},board:()=>[]};
  const service=await start({dir:build,store});
  const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
  try{
    const opts={viewport:{width:844,height:390},isMobile:true,hasTouch:true};
    const a=await open(browser,opts,service.url),b=await open(browser,opts,service.url);
    await pair(a,b);await chat(a,b);await reconnect(a,b);a.check();b.check();
    console.log('Two browsers: pair, WebGL, chat, IME guard, reload, consent, pause, exit');
  }finally{await browser.close();await service.stop()}
}
if(require.main===module)run().catch(e=>{console.error(e);process.exitCode=1});
module.exports={pair,chat,reconnect};
