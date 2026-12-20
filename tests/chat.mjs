import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright-core';
import {start,stop} from '../mobile/server.mjs';
import {levels} from '../levels.mjs';
import {tossView} from '../toss.mjs';

import {varietyView} from '../variety.mjs';
async function move(page,[x,z],tolerance=.72){
 for(let step=0;step<16;step++){
  const {state,role,view}=await read(page),cat=state.cats[role];
  const dx=x-cat.x,dz=z-cat.z;
  if(Math.hypot(dx,dz)<tolerance)return;
  const yaw=view.depth?view.yaw:0,c=Math.cos(yaw),s=Math.sin(yaw);
  const rx=c*dx-s*dz,rz=s*dx+c*dz;
  const key=Math.abs(rx)>Math.abs(rz)?(rx>0?'d':'a'):(rz>0?'s':'w');
  await page.keyboard.press(key,{delay:Math.min(430,Math.max(65,Math.max(Math.abs(rx),Math.abs(rz))*140))});
  await page.waitForFunction(t=>{const {state,role}=phoneRead(),p=state.cats[role];return state.t>=t+26&&Math.hypot(p.dx,p.dz)<.01},(await read(page)).state.t);
 }
 throw Error(`missed ${x},${z}`);
}
async function both(phase){
 await Promise.all(pages.map(page=>page.waitForFunction(phase=>{
  const s=phoneRead().state;
  return s.level===24&&(phase==='checkpoint'?s.stage===1&&s.cats.every(p=>p.x>=13.8&&p.on):s.stage===0&&(s.gate.phase||'pickup')===phase);
 },phase,{polling:30,timeout:6000})));
 console.log('24 both',phase);
}

const errors=[], pages=[];
const out=fileURLToPath(new URL(`../dist/qa/chat-${Date.now()}/`,import.meta.url));
const capture=(page,label)=>page.screenshot({path:out+label+'.png'});
let browser,url;
async function phone(width,height){
 const context=await browser.newContext({viewport:{width,height},isMobile:true,hasTouch:true,deviceScaleFactor:1});
 const page=await context.newPage();pages.push(page);page.setDefaultTimeout(15000);
 page.on('pageerror',e=>errors.push(e.message));
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 page.on('response',r=>{if(r.status()>=400)errors.push([r.url(),r.status()])});
 page.on('requestfailed',r=>{if(r.failure()?.errorText!=='net::ERR_ABORTED')errors.push([r.url(),r.failure()])});
 await page.goto(url+'#test');return page;
}
const read=page=>page.evaluate(()=>window.phoneRead());
const playing=(page,role)=>page.waitForFunction(id=>window.phoneRead?.().phase==='play'&&phoneRead().role===id,role);
const tap=(page,selector)=>page.locator(selector).tap();
async function reachable(page,selectors){
 for(const selector of selectors){
  await page.locator(selector).waitFor({state:'visible'});
  await page.waitForFunction(sel=>{
   const el=document.querySelector(sel),b=el.getBoundingClientRect();
   return b.top>=0&&b.left>=0&&b.bottom<=innerHeight+1&&b.right<=innerWidth+1&&el.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2));
  },selector);
 }
}
async function open(page){
 if(!await page.locator('#chatInput').isVisible()){
  await reachable(page,['#chatOpen']);await tap(page,'#chatOpen');
 }
 await reachable(page,['#chatInput','#chatSend','#chatClose']);
}
async function delivered(page,text){
 await open(page);
 await page.waitForFunction(t=>document.body.innerText.includes(t),text);
}
async function api(msg){
 const res=await fetch(url+'api',{method:'POST',headers:{origin:new URL(url).origin,'content-type':'application/json'},body:JSON.stringify(msg)});
 assert.equal(res.status,200);return res.json();
}
async function variety(level,solo){
 const a=await phone(360,640),b=solo?a:await phone(640,360);
 const clients=solo?[a]:[a,b],label=`${level}-${solo?'solo':'duo'}`;
 await a.goto(`${url}?level=${level}#test`);
 await tap(a,solo?'[data-op="practice"]':'[data-op="create"]');
 if(!solo){
  await a.waitForFunction(()=>/^\d{6}$/.test(phoneRead().room));
  await tap(b,'[data-op="join"]');await b.fill('#code',(await read(a)).room);await tap(b,'#enter');
 }
 await Promise.all(clients.map(playing));
 for(const page of clients){const {state}=await read(page);assert.equal(state.level,level);assert(!state.gate.fixed)}
 const {points}=varietyView((await read(a)).state,levels[level-1].stations[0]);
 const pair=async pts=>{
  async function drive(id){
   const page=id?b:a;
   if(solo&&(await read(page)).role!==id){await page.keyboard.press('q');await playing(page,id)}
   await move(page,pts[id],.51);
  }
  if(solo){await drive(0);await drive(1)}else await Promise.all([drive(0),drive(1)]);
 };
 await capture(a,label+'-start');
 if(level===27){
  await pair(points);
  for(const page of clients)assert((await read(page)).state.gate.carry);
  for(let i=1;i<=5;i++){
   await pair(points.map(([x,z])=>[x+i*1.04,z]));
   if(i===2){assert((await read(a)).state.gate.tray>-1.2);await capture(b,label+'-carry')}
  }
 }else{
  for(const [i,[x,z]] of points.entries()){
   await pair([[x,-2.4],[1,z]]);
   for(const page of clients)await page.waitForFunction(n=>phoneRead().state.gate.seq===n,i+1);
   await capture(b,label+'-target'+(i+1));
  }
 }
 for(const page of clients){
  await page.waitForFunction(()=>phoneRead().state.gate.fixed&&phoneRead().state.gate.open);
  assert.equal((await read(page)).state.falls,0);
 }
 await capture(a,label+'-open');console.log('PASS',label);
 for(const page of clients)await page.context().close();pages.length=0;
}
try{
 url=await start();browser=await chromium.launch({...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'}),args:['--enable-unsafe-swiftshader']});
 console.log(browser.version(),url,out);
 if(process.argv.includes('--variety')){
  for(const solo of [false,true])for(const level of [27,34])await variety(level,solo);
 }else{
 const a=await phone(360,640),b=await phone(640,360);
 await tap(a,'[data-choose="24"]');await capture(a,'lobby');await tap(a,'[data-op="create"]');
 await a.waitForFunction(()=>/^\d{6}$/.test(phoneRead().room));const {room}=await read(a);
 await tap(b,'[data-op="join"]');await b.fill('#code',room);await tap(b,'#enter');
 await Promise.all([playing(a,0),playing(b,1)]);
 assert.equal((await read(b)).room,room);
 const g=levels[23].stations[0],thrower=pages[g.lead],carrier=pages[1-g.lead];
 const v=tossView((await read(a)).state,g);
 await both('pickup');await move(carrier,v.item);await both('ready');
 await Promise.all(pages.map(p=>move(p,v.start)));await capture(b,'ready');
 if(!process.argv.includes('--toss-only')){
 const other=await api({op:'create'}),peer=await api({op:'join',room:other.room});
 const session=({room,key})=>({room,key});
 const marker='独立房间海鸥';await api({...session(other),op:'chat',text:marker});
 const inspect=()=>api({...session(peer),op:'batch',inputs:[]});
 assert(JSON.stringify(await inspect()).includes(marker));
 await capture(a,'play');await open(a);await open(b);
 const first='等我过河',reply='好，我在岸边 <b>等你</b>';
 const box=a.locator('#chatInput');await box.tap();
 const before=(await read(a)).state;
 await a.keyboard.down('d');await a.keyboard.press('Space');await a.keyboard.press('e');await a.keyboard.press('Shift');
 await a.waitForFunction(t=>phoneRead().state.t>=t+40,before.t);await a.keyboard.up('d');
 const after=(await read(a)).state;
 assert.deepEqual(after.cats.map(c=>[c.x,c.y,c.z]),before.cats.map(c=>[c.x,c.y,c.z]));
 assert(!after.ring[0]);assert.match(await box.inputValue(),/d e/);
 await box.fill('');const cdp=await a.context().newCDPSession(a);
 await cdp.send('Input.imeSetComposition',{text:first,selectionStart:first.length,selectionEnd:first.length});
 await box.dispatchEvent('keydown',{key:'Enter',code:'Enter',isComposing:true,bubbles:true,cancelable:true});
 await a.waitForFunction(t=>phoneRead().state.t>t+40,after.t);
 assert.equal(await box.inputValue(),first);assert(!(await b.locator('body').innerText()).includes(first));
 await cdp.send('Input.insertText',{text:first});await a.keyboard.press('Enter');await delivered(b,first);
 await b.fill('#chatInput',reply);await tap(b,'#chatSend');await delivered(a,reply);
 assert.equal(await a.locator('b').filter({hasText:'等你'}).count(),0);
 const isolated=JSON.stringify(await inspect());assert(!isolated.includes(first)&&!isolated.includes(reply));
 for(const page of pages)assert(!(await page.locator('body').innerText()).includes(marker));
 await capture(a,'portrait');await open(b);await capture(b,'landscape');
 await tap(a,'#chatClose');await a.locator('#chatInput').waitFor({state:'hidden'});
 const x=(await read(a)).state.cats[0].x;
 await a.keyboard.down('d');try{await b.waitForFunction(x=>phoneRead().state.cats[0].x>x+.2,x)}finally{await a.keyboard.up('d')}
 await b.reload();await Promise.all([playing(b,1),playing(a,0)]);assert.equal((await read(b)).room,room);
 await delivered(b,first);await delivered(b,reply);
 const last='回来啦，继续';await b.fill('#chatInput',last);await tap(b,'#chatSend');await delivered(a,last);
 await a.setViewportSize({width:1024,height:600});await open(a);await capture(a,'reconnected');
 for(const page of pages)if(await page.locator('#chatInput').isVisible())await tap(page,'#chatClose');
 await both('ready');await Promise.all(pages.map(p=>move(p,v.start)));
 console.log('PASS chat: two seats, IME, key isolation, delivery, second room, resume, small screens');
 }
 await thrower.keyboard.press('e');await both('flight');
 await carrier.waitForFunction(()=>{const {state,role}=phoneRead();return state.cats[role].y>3});
 await capture(carrier,'flight');await both('landed');
 await move(carrier,v.socket);await carrier.keyboard.press('e');await both('pull');await both('checkpoint');
 await capture(thrower,'checkpoint');console.log('PASS 24 grapple');
 if(!process.argv.includes('--toss-only')){
  await a.setViewportSize({width:360,height:640});
  await tap(b,'#menu');await tap(b,'[data-op="quest"]');
  const accept='#questInvite [data-side="quest"]';
  await reachable(a,[accept,'#questInvite [data-side="dismiss"]','#chatOpen']);await capture(a,'invite');
  await open(a);await tap(a,'#chatClose');await tap(a,accept);
  await Promise.all(pages.map(p=>p.waitForFunction(()=>phoneRead().phase==='riddle')));
  await capture(a,'riddle');await open(b);await open(a);
  const hint='支线一起解谜';await a.fill('#chatInput',hint);await tap(a,'#chatSend');await delivered(b,hint);
  await capture(b,'riddle-chat');console.log('PASS invite and riddle chat');
 }
 }
 assert.deepEqual(errors,[]);
}catch(error){
 console.error(errors);await Promise.allSettled(pages.map((page,i)=>capture(page,`failure-${i}`)));throw error;
}finally{try{await browser?.close()}finally{stop()}}
