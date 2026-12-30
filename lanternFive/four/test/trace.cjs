const assert=require('node:assert/strict');
const {launch,pageFor,start,show,shot,save,assertLayout,desktop,portrait,args}=require('../../test/browser.cjs');
const {execute,route}=require('./driver.cjs');
const {byId}=require('../core/session.mjs');
const {reading}=require('../view/underprint.mjs');
const touch=args[3]==='touch',viewport=touch?portrait:desktop;
const ids=(args[2]||'1,2,3,5,7').split(',').map(Number);
const report={errors:[],readings:[],passed:[]};
const press=(p,s)=>touch?p.locator(s).tap():p.locator(s).click();
const lit=p=>p.waitForSelector('#traceTray[data-side=lit]');
const revision=p=>p.locator('#game').getAttribute('data-rev');
async function central(p){
  return p.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>{
    const c=document.createElement('canvas');c.width=180;c.height=100;
    const g=c.getContext('2d');g.drawImage(document.querySelector('#world'),0,0,180,100);
    const data=g.getImageData(66,41,48,18).data;
    ok([...new Uint32Array(data.buffer)]);
  })));
}
async function pointAt(p,index){
  for(let i=0;i<4;i++){
    const tray=p.locator('#traceTray'),id=await tray.getAttribute('data-index');
    if(+id===index&&id!==null)return;
    await press(p,'#nextTrace');await p.locator(`#traceTray:not([data-index="${id}"])[data-index]`).waitFor();
  }
  throw Error('无法转至物证 '+index);
}
async function expose(p,ctx,index){
  const {c}=ctx,sheet=reading(ctx,index),name=`${c.id}-${index}`;
  await pointAt(p,index);await p.waitForTimeout(415);await assertLayout(p);await shot(p,name+'-front');
  if(await p.isVisible('#handheld[aria-pressed=true]'))await press(p,'#handheld');
  if(touch)await p.touchscreen.tap(190,416);
  else{
    await p.mouse.move(448,405);await p.mouse.down();await p.mouse.move(719,397,{steps:9});await p.mouse.up();
  }
  await p.waitForSelector('#traceTray[data-side=back]');await p.waitForTimeout(395);
  const hidden=await central(p);assert.equal(await p.locator('#traceTray span').textContent(),'透光纸');
  if(touch)await press(p,'#handheld');else await p.keyboard.press('l');
  await lit(p);await p.waitForTimeout(380);const exposed=await central(p);await shot(p,name+'-lit');
  const changed=hidden.filter((v,i)=>v!==exposed[i]).length;assert.ok(changed>320,`${name} ${changed}`);
  assert.equal(await p.locator('#traceTray span').textContent(),sheet.title+'，'+sheet.text);
  report.readings.push({id:c.id,index,changed,sample:sheet.sample});save('trace.json',report);
}
async function run(p,id){
  if(await p.locator('#game').getAttribute('data-room')!==String(id))await show(p,id);
  await press(p,'#arrival [data-act=embark]');
  const {story:c,initial}=byId(id),{file}=initial(),ctx={c,file,other:0},steps=await route(id);
  for(const [rev,move] of steps.slice(0,5).entries())await execute(p,move,rev);
  file.found=[1,1,0,0];file.maker=1;
  await p.locator('#dismiss').click();await press(p,'#perspective');await p.waitForSelector('#game.clearLens');
  await press(p,'#liftTrace');await expose(p,ctx,0);
  assert.equal(await revision(p),'5');await press(p,'#lowerTrace');
  await p.waitForSelector('#game:not(.examining)');await press(p,'#clearLens');
  await execute(p,steps[5],5);file.used=1;await press(p,'#clearLens');await press(p,'#liftTrace');
  const i=c.jig.rows[0].note.source;
  await expose(p,ctx,i);assert.equal(await revision(p),'6');
  await p.waitForSelector('#passTrace[data-mode=proof]');await press(p,'#passTrace');
  await p.waitForSelector('#game[data-rev="7"]');await p.waitForSelector('#passTrace[data-mode=show]');
  if(touch)await press(p,'#lowerTrace');else await p.keyboard.press('Escape');
  await p.waitForSelector('#game.clearLens:not(.examining)');await press(p,'#perspective');
  await p.waitForSelector('#game:not(.firstPerson)');await press(p,'#shut');
  report.passed.push(id);console.log(id,c.jig.kind,'passed');
}
launch(async browser=>{
  const p=await pageFor(browser,{offline:true,viewport,isMobile:touch,hasTouch:touch},report.errors);
  p.setDefaultTimeout(6300);
  try{
    await start(p);for(const id of ids)await run(p,id);
    assert.deepEqual(report.errors,[]);assert.deepEqual(report.passed,ids);
  }catch(e){await shot(p,'failure');throw e}
  finally{save('trace.json',report);await p.close()}
}).catch(e=>{console.error(e);process.exitCode=1});
