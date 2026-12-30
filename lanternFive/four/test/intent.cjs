const assert=require('node:assert/strict');
const {launch,pageFor,start,local,shot,save,portrait,desktop,assertLayout}=require('../../test/browser.cjs');
const {byId}=require('../core/session.mjs');
const {inputs}=require('./unassisted.cjs');
const {look}=require('../view/eyes.mjs');

const report={errors:[],checks:[]},wheel='#popup[open][data-kind=wheel] .orbit';
const {speed}=look(),halfTurn=Math.PI/speed,neutral=.062;
const tick=page=>page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))));
const waitForArrival=1150;
function startYaw([x,z]){return Math.atan2(x,Math.max(4,z+4.2))}
async function meet(p,mode){
  const {button,tap,drag}=inputs(p,mode==='touch'),{width,height}=p.viewportSize();
  const yaw=startYaw(byId(1).spawn[0]),center={x:width/2,y:height/2};
  await drag((yaw+Math.PI/2)/speed,-neutral/speed);await tick(p);await shot(p,mode+'-friend');
  // 先在同一准心直接点伙伴，确认准心确实落在模型上。
  await tap(center);await p.waitForSelector(wheel);await button('.orbit [data-act=dismiss]');
  await p.waitForSelector('#popup',{state:'hidden'});
  if(mode==='locked'){
    await button('#mouseLook');await p.waitForSelector('#game.following');
    // 锁定后不能用 click(x,y)，它会先从锁定按钮移到屏幕中心，等同于主动转头。
    await p.mouse.down();await p.mouse.up();
  }else if(mode==='touch')await button('#interact');
  else await p.keyboard.press('e');
  await p.waitForSelector(wheel);await p.waitForFunction(()=>!document.pointerLockElement);
  const opened=await p.isVisible(wheel);
  const locked=await p.evaluate(()=>!!document.pointerLockElement);
  await shot(p,mode+'-wheel');await assertLayout(p);
  if(locked)await p.keyboard.press('Escape');
  if(opened)await button('.orbit [data-act=dismiss]');
  return {opened,locked};
}
async function lookAway(p,mode){
  const {button,tap,drag}=inputs(p,mode==='touch');
  await p.keyboard.press('c');await tick(p);
  await tap(mode==='touch'?{x:143,y:424}:{x:562,y:413});
  await p.waitForSelector('#game.clearLens');assert.equal(await p.getAttribute('#puzzle','data-site'),'lamp');
  await button('#backToField');await p.waitForSelector('#fieldBook');
  await p.keyboard.press('c');await tick(p);await drag(halfTurn,0);await shot(p,mode+'-wall');
  if(mode==='touch')await button('#interact');else await p.keyboard.press('e');
  await p.waitForTimeout(waitForArrival);await shot(p,mode+'-miss');
  const result={empty:await p.isVisible('#fieldBook'),rev:await p.getAttribute('#game','data-rev')};
  if(!result.empty)return result;
  await button('#perspective');await p.waitForSelector('#game:not(.firstPerson)');await button('#interact');
  await p.waitForSelector('#puzzle:not([hidden])');result.near=await p.getAttribute('#puzzle','data-site');return result;
}
async function check(browser,mode){
  const touch=mode==='touch',viewport=touch?portrait:desktop;
  const p=await pageFor(browser,{viewport,offline:true,hasTouch:touch,isMobile:touch},report.errors);
  p.setDefaultTimeout(5000);
  try{
    await start(p,local+'#eyes');await p.click('#arrival [data-act=embark]');await p.waitForSelector('#sightLine');
    const companion=await meet(p,mode),wall=await lookAway(p,mode);
    report.checks.push({mode,...companion,...wall});console.log(report.checks.at(-1));
  }catch(e){await shot(p,mode+'-failed');throw e}
  finally{await p.close();save('intent.json',report)}
}
launch(async browser=>{
  for(const mode of ['keys','touch','locked'])await check(browser,mode);
  assert.deepEqual(report.errors,[]);
  for(const {mode,...result} of report.checks){
    assert.deepEqual(result,{opened:true,locked:false,empty:true,rev:'0',near:'lamp'},mode);
  }
  report.passed=true;save('intent.json',report);
}).catch(e=>{console.error(e);process.exitCode=1});
