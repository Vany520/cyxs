import {chromium} from 'playwright-core';
import {story,apart,echoOnly} from '../story.mjs';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
const out=fileURLToPath(new URL('../dist/qa/climb/',import.meta.url)),root=new URL('../dist/',import.meta.url);
assert(apart({level:39}));assert(echoOnly({level:49}));assert(echoOnly({level:50,stage:0,gate:{fixed:false}}));assert(!echoOnly({level:50,stage:0,gate:{fixed:true}}));
const b=await chromium.launch({channel:'chrome'});
try{
 const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,offline:true});p.setDefaultTimeout(6500);const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto(new URL('catfolk/成影相随-灯港猫人设定集.html',root).href);
 for(const n of [0,1,-1])await p.locator(`[data-cat="${n}"]`).tap();
 assert.equal(await p.locator('#lore h3').count(),6);
 for(const mood of ['idle','run','jump','tap','work','close'])await p.locator(`[data-pose="${mood}"]`).tap();
 for(const n of [0,1,2])await p.locator(`[data-shot="${n}"]`).tap();
 await p.evaluate(()=>window.scrollTo(0,0));await p.screenshot({path:out+'close.png',fullPage:true});assert.equal(await p.evaluate(()=>document.body.scrollWidth),390);
 await p.goto(new URL('成影相随-灯港猫人离线版.html?level=40#test',root).href);
 await p.locator('[data-op=album]').tap();await p.locator('.lampLore summary').tap();assert.equal(await p.locator('.lampLore h3').count(),6);assert.match(await p.locator('.lampLore').innerText(),/同一根铜制灯芯/);await p.locator('.lampLore summary').tap();for(const [n,v] of Object.entries(story)){
  await p.locator(`nav [data-memory="${n}"]`).tap();assert((await p.locator('.memoryCard').innerText()).includes(v.title));if(v.art!=null){await p.locator('.memoryCard img').evaluate(el=>el.decode());assert.equal(await p.locator('.memoryCard img').evaluate(el=>el.naturalWidth),944)}
 }
 await p.screenshot({path:out+'album.png'});await p.locator('[data-op=close]').tap();await p.locator('[data-op=practice]').tap();await p.waitForFunction(()=>phoneRead().state.t>300);await p.screenshot({path:out+'echo.png'});assert.equal(await p.locator('#tag1').innerText(),'月月的影子');
 await p.keyboard.press('q');await p.waitForFunction(()=>document.querySelector('#tag0').textContent.includes('怡怡的影子'));assert.deepEqual(errors,[]);console.log('PASS studio and motion controls, 12 memories, 3 artworks, role swap in shadow world');
 await p.goto(new URL('成影相随-灯港猫人离线版.html?level=50#test',root).href);await p.locator('[data-op=practice]').tap();await p.waitForFunction(()=>phoneRead().state.level===50&&phoneRead().phase==='play');
 async function walk(x,z){for(let j=0;j<9;j++){
  const v=await p.evaluate(()=>phoneRead()),cat=v.state.cats[v.role];const dx=x-cat.x,dz=z-cat.z;if(Math.hypot(dx,dz)<.3)return;
  const key=Math.abs(dx)>Math.abs(dz)?dx>0?'d':'a':dz>0?'s':'w';await p.keyboard.press(key,{delay:Math.max(35,Math.max(Math.abs(dx),Math.abs(dz))*146)});await p.waitForFunction(t=>{const s=phoneRead(),c=s.state.cats[s.role];return s.state.t>t+19&&Math.hypot(c.dx,c.dz)<.01},v.state.t)
 }throw Error('unreachable')}
 await walk(-2.8,-2.4);await p.keyboard.press('e');await p.keyboard.press('q');await walk(2.8,2.4);await p.keyboard.press('e');await p.keyboard.press('e');await walk(.48,0);await p.keyboard.press('q');await walk(-.48,0);await p.waitForFunction(()=>phoneRead().state.gate.fixed);await p.waitForFunction(()=>!document.querySelector('#tag1').innerText.includes('影子'));await p.screenshot({path:out+'reunion.png'});assert.deepEqual(errors,[]);console.log('PASS star pieces -> reunion')
}finally{await b.close()}
