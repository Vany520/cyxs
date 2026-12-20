const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright-core');
const {pathToFileURL}=require('node:url');
const dist=path.resolve(process.argv[2]||'dist/lantern3d');
const out=path.resolve(process.argv[3]||'dist/qa3d');fs.mkdirSync(out,{recursive:true});
const errors=[],checks=[],sockets=[];
let browser,base;
async function open([width,height],offline=false){
  const mobile=width<1000;
  const p=await browser.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile,deviceScaleFactor:1});
  p.setDefaultTimeout(12000);
  p.on('pageerror',e=>{errors.push(e.stack);console.error(e.message)});
  p.on('console',m=>{if(m.type()==='error'){console.error(m.text().slice(0,140));errors.push(m.text().slice(0,140))}});
  p.on('websocket',ws=>sockets.push(ws.url()));
  await p.goto(offline?pathToFileURL(path.join(dist,'offline.html')).href:base);
  await p.waitForSelector('#selection b');return p;
}
async function capture(p,name){
  await p.waitForTimeout(310);await p.screenshot({path:path.join(out,name+'.png')});
  const issues=await p.evaluate(()=>{
    const shown=b=>b.offsetWidth&&b.offsetHeight&&getComputedStyle(b).visibility!=='hidden';
    const list=[...document.querySelectorAll('button,#goal,#status,#identity')].filter(shown);
    return list.filter(el=>el.scrollWidth>el.clientWidth+3&&getComputedStyle(el).whiteSpace==='nowrap').map(el=>el.id||el.textContent);
  });
  if(issues.length)console.log('text overflow',name,issues);
  checks.push({name,issues});
}
async function canvas(p){
  const data=await p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>{
    const c=document.getElementById('world'),w=c.width,h=c.height,a=document.createElement('canvas');a.width=64;a.height=48;
    const ctx=a.getContext('2d');ctx.drawImage(c,0,0,64,48);
    const rgba=ctx.getImageData(0,0,64,48).data;let hash=0;
    for(const n of rgba)hash=(hash*31+n)>>>0;
    done({w,h,hash,colors:new Set(new Uint32Array(rgba.buffer)).size});
  })));
  assert(data.colors>100,JSON.stringify(data));return data;
}
async function atlas(p,n){
  await p.click('#atlas');await p.click(`[data-ch="${Math.floor((n-1)/10)}"]`);await p.click(`[data-level="${n}"]`);
}
async function goHome(p){await p.click('#pause');await p.click('[data-do=leave]')}
async function desktop(){
  const p=await open([1366,768]);await capture(p,'home');await p.click('#atlas');await capture(p,'map');await p.click('[data-level="1"]');
  await p.click('#single');await p.waitForSelector('#hud');await capture(p,'play');const before=await canvas(p);
  await p.keyboard.down('KeyW');await p.keyboard.down('Space');await p.waitForTimeout(240);await p.keyboard.up('KeyW');
  const after=await canvas(p);await p.keyboard.up('Space');assert.notEqual(before.hash,after.hash);console.log('desktop',before,after);
  await p.keyboard.press('Tab');assert.equal(await p.innerText('#role'),'月月');
  await p.click('#quest');await p.waitForSelector('.riddle');await capture(p,'clue');await p.click('[data-riddle=share]');await p.click('[data-riddle=quit]');
  await p.click('#pause');await capture(p,'pause');await p.click('[data-do=continue]');await goHome(p);
  await p.click('#album');await p.click('[data-do=book1]');await capture(p,'album');await p.click('[data-do=close]');
  for(const n of [13,24,30,38,39,50]){
    await atlas(p,n);await p.click('#single');await p.waitForSelector('#hud');
    if(n===13){await p.click('#leftOar');await p.click('#rightOar')}
    if(n===39){await capture(p,'nightA');await p.click('#swap')}
    await capture(p,'level'+n);await canvas(p);await goHome(p);
  }
  await p.close();
}
async function mobile(size){
  const p=await open(size,true),[w,h]=size;
  await capture(p,'home'+w);assert.equal(await p.isVisible('#double'),false);
  await p.tap('#atlas');await capture(p,'map'+w);await p.tap('[data-level="1"]');await p.tap('#single');await p.waitForSelector('#hud');
  const a=await canvas(p);await capture(p,'play'+w);const r=await p.locator('#stick').boundingBox();
  const cdp=await p.context().newCDPSession(p);
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:r.x+r.width/2,y:r.y+10}]});
  await p.waitForTimeout(310);const b=await canvas(p);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  assert.notEqual(a.hash,b.hash);console.log('mobile',a,b);await p.tap('#jump');await p.tap('#swap');assert.equal(await p.innerText('#role'),'月月');
  await p.tap('#displayMode');await p.tap(`[data-screen=${w<h?'landscape':'portrait'}]`);
  await p.waitForTimeout(550);await capture(p,'turn'+w);const rot=await canvas(p);assert.equal(rot.w,h);assert.equal(rot.h,w);
  await p.tap('#pause');await capture(p,'turnPause'+w);await p.tap('[data-do=leave]');await p.close();
}
async function multi(){
  const p=await open([960,540]),q=await open([390,844]);await p.click('#double');await p.click('[data-do=create]');
  const code=await p.innerText('#roomNumber');assert.match(code,/^\d{6}$/);
  await q.click('#double');await q.fill('#code',code);await q.click('#join button');
  await Promise.all([p.waitForSelector('#hud'),q.waitForSelector('#hud')]);
  assert.equal(await q.innerText('#role'),'月月');assert.equal(await p.innerText('#role'),'怡怡');
  await q.tap('#chat');await q.fill('#words','一起跳吧 <b>');await q.click('#chatForm button');await q.tap('#hideChat');
  await p.click('#chat');await p.waitForSelector('#messages p');assert.match(await p.innerText('#messages'),/一起跳吧 <b>/);
  await capture(p,'chat');await p.click('#hideChat');await p.click('#quest');await q.click('#offer [data-do=quest]');
  await p.waitForSelector('.riddle');await q.waitForSelector('.riddle');await p.click('[data-riddle=share]');await q.click('[data-riddle=quit]');
  await q.tap('#pause');await p.waitForSelector('#panel[open]');await q.tap('[data-do=continue]');await p.waitForSelector('#hud');
  await q.reload();await q.click('#resumeRoom');await q.waitForSelector('#hud');await p.waitForSelector('#hud');
  assert.equal(await q.innerText('#room'),code);assert(sockets.length>=3);await goHome(q);await p.waitForSelector('#home');
  console.log('two players, chat, consensual clue, pause, reload, leave; WebSockets',sockets.length);
  await p.close();await q.close();
}
async function main(){
  const server=await import(pathToFileURL(path.join(dist,'server.mjs')));base=await server.start();
  try{
    browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--disable-background-timer-throttling']});
    await desktop();await mobile([390,844]);await mobile([844,390]);await multi();assert.deepEqual(errors,[]);
    fs.writeFileSync(path.join(out,'smoke.json'),JSON.stringify({errors,checks,sockets:sockets.length},null,2));console.log('PASS',checks.length,'captures');
  }finally{await browser?.close();server.stop()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
