const assert=require('node:assert/strict');
const {readFile}=require('node:fs/promises');
const {resolve}=require('node:path');
const {launch,pageFor,service,start,show,shot,pixels,save,portrait,assertLayout,args}=require('../../test/browser.cjs');
const {appPage}=require('./app-page.cjs');
const {button,execute,route,reveal}=require('./driver.cjs');
const report={errors:[],checks:[]};
const note=msg=>{report.checks.push(msg);console.log(msg);save('android.json',report)};
const tap=(p,name)=>p.tap(button(name));
const state=(p,mode)=>p.waitForSelector(`#game[data-mode=${mode}]`);
const back=p=>p.evaluate(()=>window.letterBack());
const hostId='cyxs.4.0.endpoint';
function fakeFilePicker(){
  window.exports=[];window.LanternFiles={exportFile:(name,text)=>window.exports.push({name,text})};
}
async function takeFromAndroid(p,action,ext){
  const prior=await p.evaluate(()=>window.exports.length);
  await tap(p,action);await p.waitForFunction(n=>window.exports.length===n+1,prior);
  const {name,text}=await p.evaluate(()=>window.exports.at(-1));
  assert.ok(name.endsWith(ext),name);return text;
}
async function open(p,view='storage'){
  if(await p.isVisible('#popup'))await p.locator('#dismiss').click();
  await p.locator('#menu').click();await p.locator(button(view)).click();
}
async function importTrip(p,buffer){
  await open(p);
  const file=p.waitForEvent('filechooser');await p.locator(button('importTrip')).click();
  await (await file).setFiles({name:'journey.json',mimeType:'application/json',buffer});
  await p.waitForSelector(button('takeTrip'));await assertLayout(p);
  await p.locator(button('takeTrip')).click();
}
async function snapshot(p){
  await open(p);
  const download=p.waitForEvent('download');await p.locator(button('exportTrip')).click();
  const bytes=await readFile(await (await download).path());await p.locator('#dismiss').click();return bytes;
}
async function navigation(p,app){
  await p.addInitScript(fakeFilePicker);await start(p,app);
  assert.ok(await p.evaluate(()=>isSecureContext&&document.documentElement.classList.contains('android')));
  assert.equal(await back(p),false);await p.context().setOffline(true);
  await p.tap('[data-view=eye]');await p.tap('#arrival [data-act=embark]');
  await p.waitForSelector('#game.firstPerson');report.pixels=await pixels(p);
  await p.tap('#journal');await p.tap('button[data-tab=room]');await p.tap('[data-walk=lamp]');
  await p.waitForSelector('#game.clearLens');await p.waitForTimeout(460);await p.touchscreen.tap(216,448);
  await p.waitForSelector('#game[data-count="1"]');await p.tap('#liftTrace');
  await p.tap('#flipTrace');await p.tap('#handheld');await p.waitForSelector('#traceTray[data-side=lit]');
  await p.waitForTimeout(325);await shot(p,'android-lamp');assert.equal(await back(p),true);
  await p.waitForSelector('#game.clearLens:not(.examining)');assert.equal(await back(p),true);
  await p.waitForSelector('#fieldBook');await p.tap('#talk');await p.locator('#words').focus();
  assert.equal(await back(p),true);assert.ok(await p.isVisible('#chat'));assert.equal(await back(p),true);
  await p.locator('#chat').waitFor({state:'hidden'});assert.equal(await back(p),true);
  await p.waitForSelector('#popup[open][data-kind=menu]');assert.equal(await back(p),true);
  await p.locator('#popup').waitFor({state:'hidden'});await p.context().setOffline(false);
  note('内置来源：断网时走到灯案、拾取、透读、返回现场、输入框失焦、收起聊天、暂停与返回');
}
async function transfer(a,b){
  await open(b,'memories');await tap(b,'takePhoto');await b.waitForSelector('#game[data-photos="1"]');
  await open(b,'memories');await tap(b,'shots');await b.tap('.contactSheet .snapshot');
  const photo=Buffer.from(await takeFromAndroid(b,'develop','.webp'),'base64');
  assert.equal(photo.toString('ascii',0,4),'RIFF');assert.equal(photo.toString('ascii',8,12),'WEBP');
  await open(b);const json=await takeFromAndroid(b,'exportTrip','.json');
  const data=JSON.parse(json);assert.ok(!data.trip.online);assert.equal(data.photos.length,1);
  assert.equal(data.photos[0].url.split(',')[1],photo.toString('base64'));
  await importTrip(a,Buffer.from(json));await a.waitForSelector('#game[data-photos="1"][data-count="1"]');
  await show(a,12);await a.click('#arrival [data-act=embark]');await execute(a,(await route(12))[0],0);
  const browserFile=await snapshot(a);await importTrip(b,browserFile);
  await b.waitForSelector('#game[data-photos="1"][data-room="12"][data-count="1"]');
  assert.ok(!await b.isVisible('#roomServer'));await open(b);await tap(b,'saveHere');await b.waitForSelector('#savedSlot');
  await b.reload();await b.waitForSelector('#game[data-room="1"]');await open(b);
  await tap(b,'continueTrip');await tap(b,'takeTrip');await b.waitForSelector('#game[data-room="12"][data-count="1"]');
  report.files={photo:photo.length,json:Buffer.byteLength(json),browserFile:browserFile.length};
  note('网页与内置页双向导入导出：JSON、合影 WebP、单人存档、刷新后继续，无需房间主机');
}
async function join(p,host){
  await p.locator('#joinCode').fill(await host.locator('#roomCode').innerText());
  await p.locator(button('joinRoom')).click();await Promise.all([state(p,'playing'),state(host,'playing')]);
}
async function paired([a,b],url){
  await a.click('#team');await a.click(button('createRoom'));await state(a,'waiting');
  await b.tap('#team');await b.fill('#roomServer','http://public.example.org');await tap(b,'createRoom');
  await b.waitForSelector('#roomServer[aria-invalid=true]');await state(b,'solo');
  await b.fill('#roomServer',url);await join(b,a);
  for(const p of [a,b])await p.click('#arrival [data-act=embark]');
  const steps=await route(1);await execute(a,steps[0],0);await b.waitForSelector('#game[data-count="1"]');
  await a.click('#perspective');await a.waitForSelector('#game.clearLens');await a.click('#liftTrace');
  await a.waitForSelector('#game.examining');await execute(b,steps[1],1);
  await a.waitForSelector('#game.examining[data-count="2"]');await a.waitForSelector('#nextTrace');
  await a.click('#lowerTrace');await a.click('#perspective');await execute(a,steps[2],2);
  await b.waitForSelector('#game[data-count="3"]');
  const duo=await snapshot(a);assert.ok(JSON.parse(duo).trip.online);
  await a.click('#team');await a.click(button('leave'));await a.click(button('confirmLeave'));
  await state(b,'solo');await b.waitForSelector('#game[data-room="12"][data-count="1"]');
  await b.evaluate(key=>sessionStorage.removeItem(key),hostId);await b.reload();
  await b.waitForSelector('#game[data-room="1"]');await importTrip(b,duo);
  await b.waitForSelector('#popup[open][data-kind=hostTrip] #roomServer');await assertLayout(b);
  await tap(b,'confirmHost');await b.waitForSelector('#roomServer[aria-invalid=true]');
  await back(b);await back(b);await state(b,'solo');await importTrip(b,duo);
  await b.fill('#roomServer',url);await tap(b,'confirmHost');await state(b,'waiting');await a.click('#team');await join(a,b);
  for(const p of [a,b])await p.waitForSelector('#game[data-count="3"]');
  await reveal(b,'bag');await shot(b,'new-host');
  note('地址校验、Web 建房、在手物证不被对方打断、无主机时恢复双人档、取消重试、APK 页面反向建房');
}
async function test(browser,url,app){
  const a=await pageFor(browser,{},report.errors);
  const b=await pageFor(browser,{viewport:portrait,hasTouch:true,isMobile:true},report.errors);
  for(const p of [a,b])p.setDefaultTimeout(8500);
  try{
    await start(a,url);await navigation(b,app);await transfer(a,b);await paired([a,b],url);
    assert.deepEqual(report.errors,[]);report.passed=true;
  }catch(e){await shot(a,'issue-web');await shot(b,'issue-app');throw e}
  finally{save('android.json',report);await Promise.all([a.close(),b.close()])}
}
appPage(resolve(args[2]),app=>service(url=>launch(browser=>test(browser,url,app))))
  .catch(e=>{console.error(e);process.exitCode=1});
