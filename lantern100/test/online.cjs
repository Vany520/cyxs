const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const assert=require('node:assert/strict');
const {chromium}=require('playwright-core');
const {build,open,snap}=require('./browser.cjs');
const {pair}=require('./double.cjs');
const {turn}=require('./postcard.cjs');
const {postcard}=require('../core/memory.mjs');

const text=(p,id,value)=>p.waitForFunction(([k,v])=>document.getElementById(k)?.textContent===v,[id,value]);
const press=p=>p.keyboard.press('KeyE');
async function resume(a,b){
  await a.reload();await b.waitForSelector('[data-do=continueRoom]');await a.click('#resumeRoom');
  await a.click('[data-do=continueRoom]');await b.click('[data-do=continueRoom]');
}
async function puzzle(a,b){
  await b.click('#chat');await b.fill('#words','草稿');await a.click('#quest');await b.waitForSelector('#offer');
  assert.equal(await b.inputValue('#words'),'草稿');assert.equal(await b.evaluate(()=>document.activeElement.id),'words');
  await b.click('#hideChat');await b.click('[data-do=quest]');
  for(const p of [a,b]){await p.waitForSelector('#pieces');assert.equal(await p.locator('[data-tile]:enabled').count(),2)}
  const tiles=postcard('open-window').tiles;await turn(a,0,tiles[0]);await b.waitForSelector('[data-tile="0"][data-angle="0"]');
  await b.click('[data-do=rest]');await a.waitForSelector('[data-do=leave]');await resume(a,b);
  await b.click('[data-do=continue]');await a.waitForSelector('[data-tile="0"][data-angle="0"]');
  await snap(a,'pair-puzzle');for(const idx of [1,2,3])await turn(idx%2?b:a,idx,tiles[idx]);
  for(const p of [a,b])await p.waitForSelector('#hud:not([hidden]) #quest[hidden]',{state:'attached'});
}
async function clearWindow(a,b){
  await press(a);await text(a,'hint','已到位');await press(a);await text(b,'job','沿台阶上行');
  await press(b);await text(b,'job','转动台灯');await b.waitForTimeout(420);
  if(await b.innerText('#action')==='靠近')await press(b);
  await text(b,'hint','已到位');await press(b);await text(b,'job','走到窗边');
  await press(b);await text(b,'job','等怡怡汇合');await press(a);await text(a,'job','走到窗边');await press(a);
  for(const p of [a,b])await text(p,'record','已记录');
}
async function inspect(a,b,store){
  const [result]=store.board('open-window');assert.deepEqual(result.names,['太阳','月亮']);assert.ok(result.ms>0);
  await a.click('[data-do=note]');await a.fill('#caption','我们在这里');
  await b.click('[data-do=note]');await b.fill('#caption','<b>一起走</b>');await b.click('#letter button');
  await a.waitForSelector('#notes p');assert.equal(await a.inputValue('#caption'),'我们在这里');
  assert.equal(await a.locator('#notes b').count(),0);await a.click('#letter button');
  await b.waitForSelector('#notes p:nth-child(2)');await snap(b,'pair-notes');
  await a.click('[data-do=leaders]');await a.waitForSelector('#ranking li');await b.click('[data-do=next]');
  await a.waitForSelector('#vote:not(:empty)',{state:'attached'});assert.ok(await a.isVisible('#ranking'));
  assert.equal(await a.innerText('#ranking li span'),'太阳 & 月亮');await a.click('[data-rank-close]');
  await a.click('[data-do=next]');for(const p of [a,b])await text(p,'level','002　换我托住你');
  await a.waitForSelector('#hud');await a.click('#pause');await a.click('[data-do=leave]');await b.waitForSelector('#home');
}
async function offlineGap(p,q){
  let hold=true;
  await p.route('**/api',async route=>{
    if(!hold)return route.continue();
    await new Promise(resolve=>setTimeout(resolve,2300));await route.abort().catch(()=>{});
  });
  await q.waitForSelector('[data-do=continueRoom]');hold=false;
  await p.click('[data-do=continueRoom]',{timeout:5000});await q.click('[data-do=continueRoom]');await p.waitForSelector('#hud');
}
async function session(b,service,store,poll){
  const opts={viewport:{width:844,height:390},isMobile:true,hasTouch:true};
  const a=await open(b,opts,service.url),partner=await open(b,opts,service.url);
  for(const p of [a,partner]){
    if(poll)await p.addInitScript(()=>Object.defineProperty(window,'WebSocket',{value:undefined}));
    await p.evaluate(()=>localStorage.setItem('lantern-port-3d-v1','old-value'));await p.reload();
  }
  await pair(a,partner);await puzzle(a,partner);await clearWindow(a,partner);await inspect(a,partner,store);
  for(const p of [a,partner]){
    p.check();assert.equal(await p.evaluate(()=>localStorage.getItem('lantern-port-3d-v1')),'old-value');
  }
  if(poll){
    await pair(a,partner);await offlineGap(a,partner);await partner.click('#pause');await partner.click('[data-do=leave]');
  }
  if(!poll)a.check();partner.check();
  await a.close();await partner.close();console.log(poll?'HTTP polling':'WebSocket','pair to level 2 OK');
}
async function run(){
  const {start}=await import('../server/http.mjs'),{openStore}=await import('../server/store.mjs');
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'lantern100-browser-'));
  const store=openStore(dir,{initialize:true}),service=await start({dir:build,store});
  const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
  const single=process.argv.includes('--poll');
  try{
    if(!single)await session(b,service,store,false);
    await session(b,service,store,true);assert.equal(store.board('open-window').length,single?1:2);
  }
  finally{await b.close();await service.stop();store.dispose()}
  const db=openStore(dir);try{assert.equal(db.board('open-window').length,single?1:2)}finally{db.dispose()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
