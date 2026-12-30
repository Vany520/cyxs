const assert=require('node:assert/strict');
const {launch,pageFor,start,show,assertLayout,save,shot,portrait,desktop}=require('../../test/browser.cjs');
const {hook}=require('../../test/listen.cjs');
const {execute,wait,route,button,reveal}=require('./driver.cjs');

const report={samples:[],errors:[]},selector='.matchedProof [data-side=both]';
const expected=[170,85,130,85,85,170,130,85];
const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function prepare(p){
  await p.addInitScript(hook);await start(p);await show(p,12);
  await p.locator('#arrival [data-act=embark]').click();
  const steps=await route(12);
  for(const [rev,step] of steps.entries()){
    await execute(p,step,rev);
    if(step[2]==='~press'&&step[0]===1)break;
    assert.equal(await p.locator(selector).count(),0);
  }
  await wait(p,selector);await assertLayout(p);
}
function watch(){
  window.resetMeter();window.heard=[];
  const board=document.querySelector('.matchedProof');
  const observer=new MutationObserver(()=>{
    const column=[...board.querySelectorAll('.beat')].map(n=>n.dataset.sound).join('');
    if(column&&column!==window.heard.at(-1))window.heard.push(column);
  });
  observer.observe(board,{attributes:true,subtree:true,attributeFilter:['class']});
  window.stopWatch=()=>observer.disconnect();
}
async function listen(p,mobile,muted){
  const play=p.locator(selector);
  const press=()=>mobile?play.tap():play.click();
  await pause(510);await p.evaluate(watch);await press();
  await wait(p,'.matchedProof .tokens span:nth-child(3).beat');
  await shot(p,`third-${mobile}-${muted}`);
  await wait(p,selector+'[aria-pressed=false]');
  const result=await p.evaluate(()=>{window.stopWatch();return {...window.readMeter(),heard:window.heard}});
  const {clips,peak,heard}=result;
  report.samples.push({mobile,muted,clips,peak,heard});
  assert.deepEqual(heard,['重轻','轻轻','歇轻','重歇','轻轻']);
  assert.deepEqual(clips.map(clip=>clip.duration),muted?[]:expected);
  if(muted)assert.equal(peak,0);else assert.ok(peak>.005&&peak<.9);
  assert.equal(await p.locator('.beat').count(),0);
  await press();await wait(p,'.matchedProof .beat');await press();
  await pause(580);assert.equal(await p.locator('.beat').count(),0);
  await assertLayout(p);
}
async function run(browser,mobile){
  const p=await pageFor(browser,{viewport:mobile?portrait:desktop,isMobile:mobile,hasTouch:mobile,offline:true},report.errors);
  try{
    await prepare(p);const rev=await p.locator('#game').getAttribute('data-rev');
    await listen(p,mobile,false);
    for(const s of ['#dismiss','#menu',button('sound'),'#dismiss'])await p.locator(s).click();
    await reveal(p,'press');await listen(p,mobile,true);
    assert.equal(await p.locator('#game').getAttribute('data-rev'),rev);
    console.log(mobile?'触屏':'桌面','两道声纹合听、静音、停播、记录不变');
  }catch(e){await shot(p,'issue');throw e}
  finally{await p.close();save('duet-beats.json',report)}
}
launch(async browser=>{
  for(const mobile of [false,true])await run(browser,mobile);
  assert.deepEqual(report.errors,[]);report.passed=true;save('duet-beats.json',report);
}).catch(e=>{console.error(e);process.exitCode=1});
