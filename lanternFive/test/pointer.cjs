const assert=require('node:assert/strict');
const {Vector3}=require('three');
const {byId,levels,number}=require('../core/session.mjs');
const {point}=require('../core/path.mjs');
const {siteAt}=require('../core/motion.mjs');
const {viewCamera}=require('../view/camera.mjs');
const {nearA,wideA}=require('./points-a.mjs');
const {nearB,wideB}=require('./points-b.mjs');
const {nearC,wideC}=require('./points-c.mjs');
const {assertLayout,shot,click}=require('./browser.cjs');

const wide={...wideA,...wideB,...wideC},near={...nearA,...nearB,...nearC};
const routes=Object.fromEntries(levels.map(l=>[l.id,require(`../levels/l${number(l.id)}.mjs`).route]));
const bySeat=seat=>`#game[data-seat="${seat}"]`;
const panel=key=>`#puzzle[data-site="${key}"]`;
const travelLimit=13000,actLimit=5500;

// 在浏览器外复算摄像机。网页没有调试入口，浏览器只收到鼠标、触摸与键盘输入。
async function position(page,ctx,xyz){
  const {width:w,height:h}=page.viewportSize();
  const box=await page.locator('#puzzle').boundingBox();
  const panel={getBoundingClientRect:()=>({left:box.x,top:box.y})};
  const rig=viewCamera({clientWidth:w,clientHeight:h},panel);
  rig.resize();rig.track(ctx,1);
  const v=new Vector3(...xyz).project(rig.camera);
  return {x:Math.round(w*(v.x+1)/2),y:Math.round(h*(1-v.y)/2)};
}
async function tap(page,spot,touch){
  const hit=await page.evaluate(({x,y})=>document.elementFromPoint(x,y)?.id,spot);
  assert.equal(hit,'world',`${JSON.stringify(spot)} 被 ${hit} 遮住`);
  if(touch)await page.touchscreen.tap(spot.x,spot.y);
  else await page.mouse.click(spot.x,spot.y);
}
async function seatFor(page,seat){
  await page.bringToFront();
  if(await page.locator(bySeat(seat)).count())return;
  if(await page.locator('#puzzle').isVisible())await click(page,'#puzzle [data-act=swap]');
  else await click(page,'#swap');
  await page.waitForSelector(bySeat(seat));
}
async function approach(page,ctx,goal){
  const {level:l,p,touch=false}=ctx,key=goal.key;
  if(await page.locator(panel(key)).isVisible()){
    Object.assign(p,point(siteAt(l,key,ctx.s).at),{item:key});return;
  }
  if(await page.locator('#puzzle').isVisible())await click(page,'#shut');
  await page.locator('#puzzle').waitFor({state:'hidden'});
  p.item='';
  await page.keyboard.press('c');
  await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))));
  const spot=await position(page,ctx,goal.xyz||wide[l.id][key]);
  console.log(`接近 ${l.id} ${key} @ ${spot.x},${spot.y}`);
  await tap(page,spot,touch);await page.waitForSelector(panel(key),{timeout:travelLimit});
  Object.assign(p,point(siteAt(l,key,ctx.s).at),{item:key});
  await assertLayout(page);
}
function cast(id,touch=false){
  const level=byId(id),s=level.initial();
  return level.spawn.map((at,seat)=>({level,s,p:{...point(at),seat,item:''},touch}));
}
async function operate(page,ctx,step){
  const {i,physical,id}=step;
  const [seat,key,action]=routes[id][i];
  const option=`#puzzle [data-option="${action}"]`;
  await page.waitForSelector(option,{timeout:actLimit});
  const spot=await position(page,ctx,near[id][i]);
  const rev=Number(await page.locator('#game').getAttribute('data-rev'));
  if(physical){
    await page.waitForTimeout(id===12||id===16?810:120);
    await tap(page,spot,ctx.touch);
  }else await click(page,option);
  const row={id,i,seat,key,action,physical,spot,rev:rev+1};
  console.log(`${id}-${i+1}: ${key}/${action} ${physical?`@ ${spot.x},${spot.y}`:'面板'}`);
  await page.waitForSelector(`#game[data-rev="${rev+1}"]`,{timeout:actLimit});
  ctx.level.apply(ctx.s,{seat,key,action});
  Object.assign(ctx.p,point(siteAt(ctx.level,key,ctx.s).at));
  return row;
}
async function complete(pages,id,options){
  const {physical,touch,report,prefix}=options;
  const pair=cast(id,touch);
  for(const [i,[seat,key]] of routes[id].entries()){
    const page=pages[seat]||pages[0];await seatFor(page,seat);
    await page.waitForSelector(`#game[data-room="${id}"][data-rev="${i}"]`,{timeout:actLimit});
    const ctx=pair[seat];
    await approach(page,ctx,{key});
    if(!report.sites.includes(`${id}:${key}`)){
      report.sites.push(`${id}:${key}`);await shot(page,`${prefix}-${id}-${key}`);
    }
    const row=await operate(page,ctx,{i,id,physical});report.steps.push(row);
    if(i===0)await assertLayout(page);
  }
  for(const page of pages){
    await page.bringToFront();await page.waitForSelector(`#puzzle .gift[data-id="${id}"]`,{timeout:actLimit});
    await assertLayout(page);
  }
}
module.exports={approach,cast,seatFor,operate,complete,routes,position,tap};
