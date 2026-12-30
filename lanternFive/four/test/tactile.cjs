const assert=require('node:assert/strict');
const {launch,pageFor,start,show,shot,save,desktop,portrait,args,assertLayout}=require('../../test/browser.cjs');
const {levels}=require('../core/session.mjs');
const {studio,sources,eyeCamera,pickEye}=require('./line-of-sight.mjs');
const {evidence,sight}=require('../view/evidence.mjs');
const {switchSeat,walk}=require('./driver.cjs');
const {gather}=require('./walk.mjs');
const touch=args[3]==='touch',viewport=touch?portrait:desktop;
const ids=args[2]&&args[2]!=='all'?args[2].split(',').map(Number):levels.map(l=>l.id);
const report={touch,errors:[],failures:[],items:[]};
const press=(page,query)=>touch?page.locator(query).tap():page.locator(query).click();
const tap=(p,{x,y})=>touch?p.touchscreen.tap(x,y):p.mouse.click(x,y);
function locate(scene,step){
  const [seat,key,action]=step,goal={key,action},ctx=scene.go(seat,key);
  const size=[viewport.width,viewport.height],camera=eyeCamera(ctx,size,sight(ctx));
  const nodes=sources(ctx.root,goal),spot=pickEye(ctx,goal,{size,camera,nodes});
  assert.ok(spot,`${scene.level.id} ${key} ${action} 未找到触点`);
  return spot;
}
async function collect(page,scene,step){
  const [seat,key,action]=step,i=+action.at(-1),{level}=scene,id=level.id;
  const name=level.story.finds[i].name,ref=`${id}-${i}`;
  await switchSeat(page,seat);await walk(page,key);await press(page,'#clearLens');
  await page.waitForSelector('#game.clearLens');await page.waitForTimeout(500);
  const spot=locate(scene,step);report.current={id,key,action,name,spot};
  assert.equal(await page.evaluate(pt=>document.elementFromPoint(pt.x,pt.y)?.id,spot),'world');
  await shot(page,ref);await tap(page,spot);
  await page.locator('#feedback').filter({hasText:name}).waitFor({timeout:2700});
  await press(page,'#clearLens');
  await page.locator('#puzzle .newClue b').filter({hasText:name}).waitFor({timeout:2500});
  await assertLayout(page);level.apply(scene.s,{seat,key,action});
  report.items.push({...report.current,seat});
}
async function trial(page,id){
  if(await page.locator('#game').getAttribute('data-room')!==String(id))await show(page,id);
  await press(page,'#arrival [data-act=embark]');
  if(!await page.isVisible('#game.firstPerson'))await press(page,'#perspective');
  const scene=await studio(id,evidence);
  for(const step of gather(scene.level.story)){
    try{await collect(page,scene,step)}catch(e){
      const error={id,step,why:e.message,current:report.current};report.failures.push(error);console.error(error);
      await shot(page,`${id}-${step[2]}-issue`);
      if(await page.isVisible('#game.clearLens'))await press(page,'#clearLens');
    }
    if(await page.isVisible('#shut'))await press(page,'#shut');
    await page.locator('#puzzle').waitFor({state:'hidden'});
  }
  console.log(id,report.items.length,report.failures.length);save('tactile.json',report);
}
launch(async browser=>{
  const p=await pageFor(browser,{offline:true,viewport,hasTouch:touch,isMobile:touch},report.errors);
  p.setDefaultTimeout(8700);
  try{
    await start(p);for(const id of ids)await trial(p,id);
    assert.deepEqual(report.errors,[]);assert.deepEqual(report.failures,[]);
    assert.equal(report.items.length,4*ids.length);report.passed=true;
  }finally{save('tactile.json',report);await p.close()}
}).catch(e=>{console.error(e);process.exitCode=1});
