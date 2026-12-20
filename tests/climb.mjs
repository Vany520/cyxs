import {chromium} from 'playwright-core';
import {start,stop} from '../mobile/server.mjs';
import assert from 'node:assert/strict';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {station,needsStamp,lastIndex} from '../sky.mjs';
const out=fileURLToPath(new URL('../dist/qa/climb/',import.meta.url));
const errors=[];
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-proxy-server','--enable-unsafe-swiftshader']});
const host=await start();
async function page(width,height,level,offline=false){
 const p=await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true,offline,deviceScaleFactor:1});
 p.setDefaultTimeout(7500);p.on('pageerror',e=>errors.push(e.stack));
 const url=offline?pathToFileURL(fileURLToPath(new URL('../dist/成影相随-灯港猫人离线版.html',import.meta.url))).href:host;
 await p.goto(url+'?level='+level+'#test');return p
}
const read=p=>p.evaluate(()=>phoneRead());
const tap=(p,id)=>p.locator(id).tap();
const capture=(p,id)=>p.screenshot({path:out+id+'.png'});
const clock=(p,time)=>p.waitForFunction(t=>phoneRead().state.t>=t,time,{polling:10});
const center=async(p,id)=>{const b=await p.locator(id).boundingBox();return{x:b.x+b.width/2,y:b.y+b.height/2}};
async function duo(level){
 const a=await page(844,390,level),b=await page(390,844,level);
 await tap(a,'[data-op=create]');await a.waitForFunction(()=>phoneRead().room?.length===6);
 await tap(b,'[data-op=join]');await b.fill('#code',(await read(a)).room);await tap(b,'#enter');
 await Promise.all([a,b].map(p=>p.waitForFunction(()=>phoneRead().phase==='play'&&phoneRead().state.t>188)));
 for(const p of [a,b]){
  await p.evaluate(()=>{window.trace=[];for(const name of ['pointerdown','pointerup','pointercancel'])window.addEventListener(name,e=>trace.push([name,e.target.id,phoneRead().state.t,e.pointerId]),true)});
  p.client=await p.context().newCDPSession(p);p.origin=await center(p,'#pad');p.jump=await center(p,'#jump');
  p.fingers=new Map();p.pointer=async (id,point)=>{
   const type=!point?'touchEnd':p.fingers.has(id)?'touchMove':'touchStart';
   const released=p.fingers.get(id);
   if(point)p.fingers.set(id,{...point,id});else p.fingers.delete(id);
   await p.client.send('Input.dispatchTouchEvent',{type,touchPoints:point?[...p.fingers.values()]:[released]})
  };
  assert((await read(p)).view.depth);
 }
 await capture(a,'start'+level);await capture(b,'portrait'+level);
 const pair=[a,b];
 async function leap(p,n){
  const v=await read(p),s=v.state,i=v.role,c=s.cats[i],dest=station(s,i,n,s.t+113);
  const x=dest.x+(dest.shared?(i?1:-1):0)-c.x,z=dest.z-c.z,len=Math.hypot(x,z);
  const stick={x:p.origin.x+x/len*55,y:p.origin.y+z/len*55};
  await p.pointer(1,p.origin);await p.pointer(1,stick);await p.pointer(2,p.jump);
  await p.waitForFunction(()=>{const v=phoneRead();return !v.state.cats[v.role].on});
  const shot=await read(p),now=shot.state.cats[i].liftoff;
  const rush=dest.kind==='rush'&&c.through!==n,wind=level===46&&len>8;
  if(rush){
   const dash=await center(p,'#dash');
   await p.waitForFunction(({target,n})=>{const v=phoneRead(),c=v.state.cats[v.role];const roof=target+7.8+Math.sin(v.state.t/108+(n-1)*1.3+v.role*Math.PI)*1.22;return c.z-(target+roof)/2<2.99},{target:dest.z,n},{polling:10,timeout:1300});
   await p.pointer(2,dash)
  }
  else {await clock(p,now+(dest.kind==='high'?56:wind?35:27));await p.pointer(2,null);await p.pointer(2,p.jump)}
  if(wind&&n===2){await p.waitForFunction(()=>{const v=phoneRead();return v.state.cats[v.role].gliding});if(!i)await capture(p,'wings')}
  const t=now+Math.round(len*120/6.5)-(rush?50:8);await clock(p,t);
  if(process.env.TRACE){const frame=await read(p),cat=frame.state.cats[i];console.log('before release',i,n,frame.state.t-now,cat.x,cat.z,cat.y,cat.extra,frame.controls,await p.evaluate(()=>trace.splice(0)))}
  await p.pointer(1,null);await p.pointer(2,null);
  await p.waitForFunction(n=>{const v=phoneRead(),p=v.state.cats[v.role];return p.on&&p.pad>=n},n,{timeout:3200});
  await p.waitForFunction(()=>{const v=phoneRead(),p=v.state.cats[v.role];return Math.hypot(p.dx,p.dz)<.02});
 }
 try{
  const end=lastIndex((await read(a)).state);
  for(let n=1;n<=end;n++){
   for(const p of pair){const {state,role}=await read(p);if(needsStamp(state,role)){
    await tap(p,'#jump');await p.waitForFunction(()=>document.querySelector('#call').textContent==='下砸');await tap(p,'#call');await p.waitForFunction(()=>{const v=phoneRead(),p=v.state.cats[v.role];return p.watered===p.pad&&p.on})
   }}
   if(level===39&&n===3){
    for(const p of pair){await p.waitForFunction(()=>document.getElementById('call').textContent==='敲窗');await tap(p,'#call');const idx=(await read(p)).role;await pair[1-idx].waitForFunction(idx=>phoneRead().state.cats[idx].knock>0,idx)}
    await clock(a,(await read(a)).state.t+51);await capture(a,'lit');await capture(b,'litNight');console.log('PASS signal both sides')
   }
   await Promise.all(pair.map(async p=>{
    try{await leap(p,n)}catch(e){
     const f=await read(p),cat=f.state.cats[f.role];
     if(level!==39||cat.pad!==n-1||cat.through!==n||!cat.on||!f.state.falls)throw e;
     console.log('Retry after missing a train: checkpoint, lamp and ring still active',cat.pad,cat.knock,cat.through);
     if(n===5)assert(cat.knock>0);await leap(p,n)
    }
   }));
   if(n===1||n===2||n===end)await capture(a,'step'+level+'-'+n);
   console.log('touch',level,n,(await read(a)).state.cats.map(p=>[p.pad,p.watered,p.x.toFixed(2),p.z.toFixed(2)]));
  }
  await Promise.all(pair.map(p=>tap(p,'#jump')));await Promise.all(pair.map(p=>p.waitForFunction(()=>phoneRead().phase==='won',null,{timeout:2900})));
  await capture(a,'won'+level);const st=await read(a);assert.equal(st.state.found,(await read(b)).state.found);console.log('PASS mobile duo',level,'falls',st.state.falls);
 }catch(err){for(const p of pair){const v=await read(p);console.error(v.role,v.state.cats[v.role],v.controls);await capture(p,'fail'+level+'-'+v.role)}throw err}
 finally{for(const p of pair)await p.close()}
}
try{
 if(process.argv.includes('--screens')){
  for(const n of [7,15,28,39,46]){
   const p=await page(844,390,n,true);await tap(p,'[data-op=practice]');await p.waitForFunction(()=>phoneRead().phase==='play'&&phoneRead().state.t>200);await capture(p,'offline'+n);
   await p.mouse.move(636,157);await p.mouse.down();await p.mouse.move(212,155,{steps:5});await p.mouse.up();await p.waitForFunction(()=>Math.abs(phoneRead().view.yaw)>3.15);
   await p.mouse.dblclick(500,155);await p.waitForFunction(()=>Math.cos(phoneRead().view.yaw)>.99);
   await tap(p,'#perspective');assert(!(await read(p)).view.depth);await p.setViewportSize({width:360,height:680});await capture(p,'flat'+n);await p.close();console.log('offline + orbit + 2.5D',n)
  }
 }else await duo(+process.argv[2]||7);
 assert.deepEqual(errors,[])
}finally{if(errors.length)console.error(errors);await browser.close();stop()}
