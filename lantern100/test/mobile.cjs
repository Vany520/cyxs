const assert=require('node:assert/strict');
const {chromium}=require('playwright-core');
const {open,play,snap,build}=require('./browser.cjs');
const {pair}=require('./double.cjs');

function watched(page){
  const snapshots=[];
  page.on('websocket',ws=>ws.on('framereceived',f=>{
    const packet=JSON.parse(f.payload);
    if(packet.mode==='play')snapshots.push(packet.s);
  }));
  return snapshots;
}
async function point(p,selector,dx=0,dy=0){
  const b=await p.locator(selector).boundingBox();return {x:b.x+b.width/2+dx,y:b.y+b.height/2+dy};
}
async function input(p){
  const cdp=await p.context().newCDPSession(p);
  return (type,pts)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pts.map((pt,id)=>({id,...pt}))});
}
async function fingers(a,b,watch){
  const touch=await input(a),move=await point(a,'#stick',23,0),chat=await point(a,'#chat');
  const at=watch.map(w=>w.at(-1).cats[0].x);
  await touch('touchStart',[move]);await a.waitForTimeout(86);
  await touch('touchStart',[move,chat]);await touch('touchEnd',[{...chat,id:1}]);
  await a.waitForSelector('#conversation');await a.waitForTimeout(166);
  const middle=watch.map(w=>w.at(-1).cats[0].x);
  await touch('touchStart',[move,await point(a,'#jump')]);await a.waitForTimeout(103);
  await touch('touchEnd',[]);await a.waitForTimeout(350);
  for(const [i,frames] of watch.entries()){
    assert.ok(middle[i]-at[i]>.25,'聊天展开后应继续走');
    assert.ok(frames.at(-1).cats[0].x>middle[i]+.1,'双端应看到持续位移');
    assert.ok(frames.some(s=>s.cats[0].y>.13),'聊天中可跳');
  }
  await a.waitForTimeout(440);assert.equal(watch[0].at(-1).cats[0].dx,0);
  await snap(a,'thumbs-chat');await a.click('#hideChat');
}
async function rotated(a,frames){
  await a.click('#displayMode');await a.click('[data-screen=portrait]');
  await a.waitForTimeout(290);await snap(a,'rotated-portrait');
  await a.click('#displayMode');await a.click('[data-screen=landscape]');
  await a.setViewportSize({width:390,height:844});await a.waitForTimeout(360);
  await snap(a,'rotated-landscape');
  const touch=await input(a),pt=await point(a,'#stick',0,-29);
  const x=frames.at(-1).cats[0].x;
  await touch('touchStart',[pt]);await a.waitForTimeout(230);await touch('touchCancel',[]);
  await a.waitForTimeout(470);
  assert.ok(frames.at(-1).cats[0].x<x-.12,'手动旋转后左移');
  assert.equal(frames.at(-1).cats[0].dx,0,'取消触控后归零');
}
async function main(){
  const {start}=await import('../server/http.mjs');
  let n=1000000;const store={issue:()=>String(n++),close(){},best(){},board:()=>[]};
  const service=await start({dir:build,store});
  const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
  try{
    const opt={viewport:{width:844,height:390},hasTouch:true,isMobile:true};
    const a=await open(browser,opt,service.url),b=await open(browser,opt,service.url);
    const watch=[watched(a),watched(b)];await pair(a,b);
    const rect=await a.locator('#stick').boundingBox();assert.equal(rect.x,50);assert.equal(rect.width,104);
    await fingers(a,b,watch);await rotated(a,watch[0]);a.check();b.check();
    console.log('Native landscape: 104 px, inset 50 px; chat + joystick + jump on both screens; rotated stick + cancel OK');
  }finally{await browser.close();await service.stop()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
