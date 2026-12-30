const assert=require('node:assert/strict');
const {launch,pageFor,start,show,shot,save,assertLayout,portrait,desktop}=require('../../test/browser.cjs');
const {cast,position}=require('../../test/pointer.cjs');
const {execute,route,wait,switchSeat,walk}=require('./driver.cjs');
const {byId}=require('../core/session.mjs');
const {nearA,wideA}=require('../../test/points-a.mjs');

const report={checks:[],errors:[]};
const use='#puzzle [data-option="useKit"]',dragging=`${use}[data-held]`;
const count=p=>p.locator('#game').getAttribute('data-rev');
const spot=(x,y)=>({x:Math.round(x),y:Math.round(y)});
const samples=[
  [1,nearA[1][4]],[2,[-.69,2.93,-2.93]],[4,wideA[4].screen],
  [12,[.479,.085,1.61]],[28,[3.98,.73,2.82]],[50,[-4.349,1.382,-1.24]]
];
async function pointer(p,touch){
  if(!touch)return async(type,{x,y})=>{
    await p.mouse.move(x,y);
    if(type==='touchStart')await p.mouse.down();
    if(type==='touchEnd')await p.mouse.up();
  };
  const channel=await p.context().newCDPSession(p);
  return (type,xy)=>channel.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[xy]});
}
async function drag(p,move,point,name){
  const b=p.locator(use);await b.scrollIntoViewIfNeeded();
  const {x,y,width,height}=await b.boundingBox();
  const start=spot(x+width/2,y+height/2);
  await move('touchStart',start);await move('touchMove',spot((point.x+start.x)/2,(point.y+start.y)/2));
  await p.locator(dragging).waitFor({timeout:2200});
  await move('touchMove',point);await p.waitForTimeout(160);
  if(name)await shot(p,`${name}-held`);
  await move('touchEnd',point);await p.locator(dragging).waitFor({state:'hidden'});
}
async function trial(p,move,touch,[id,xyz]){
  const label=`${id}-${touch?'finger':'mouse'}`;report.current=label;
  if(id>1)await show(p,id);
  await p.locator('#arrival [data-act=embark]').click();
  const prepare=(await route(id)).slice(0,5);
  for(const [i,step] of prepare.entries())await execute(p,step,i);
  const {story,sites}=byId(id),{tool}=story;
  const seat=sites.find(t=>t.key===tool.key).operator??0;
  await switchSeat(p,seat);await walk(p,tool.key);await wait(p,use);await p.waitForTimeout(400);
  const ctx=cast(id)[seat];ctx.p.item=tool.key;
  if(id===1)for(const point of [spot(7,7),await position(p,ctx,[2.717,2.97,-4.402])]){
    await drag(p,move,point);await p.waitForTimeout(280);
    assert.equal(await count(p),'5');assert.ok(await p.isVisible(use));
  }
  const at=await position(p,ctx,xyz);report.at=at;
  await drag(p,move,at,label);await p.waitForTimeout(180);
  await p.locator('#puzzle .action-text').filter({hasText:tool.effect}).waitFor({timeout:2500});
  await shot(p,`${label}-used`);await assertLayout(p);
  assert.equal(await count(p),'6');assert.ok(!await p.isVisible(use));
  await p.locator('#shut').click();await p.locator('#puzzle').waitFor({state:'hidden'});
  report.checks.push({id,touch,at,tool:tool.name});save('handled.json',report);
}
async function run(browser,touch){
  const p=await pageFor(browser,{offline:true,hasTouch:touch,isMobile:touch,viewport:touch?portrait:desktop},report.errors);
  p.setDefaultTimeout(6500);
  try{
    await start(p);const move=await pointer(p,touch);
    for(const pair of samples)await trial(p,move,touch,pair);
  }catch(e){await shot(p,'issue');report.failure=String(e);console.error(report.current,report.at);throw e}
  finally{await p.close();save('handled.json',report)}
}
launch(async browser=>{
  for(const touch of [false,true])await run(browser,touch);
  assert.deepEqual(report.errors,[]);assert.equal(report.checks.length,2*samples.length);
  report.passed=true;save('handled.json',report);
}).catch(e=>{console.error(e);process.exitCode=1});
