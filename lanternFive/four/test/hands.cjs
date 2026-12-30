const assert=require('node:assert/strict');
const {Box3,Vector3,Raycaster}=require('three');
const {launch,pageFor,start,show,shot,save,assertLayout,desktop,portrait,args}=require('../../test/browser.cjs');
const {reveal,execute,switchSeat,route,wait}=require('./driver.cjs');
const {byId}=require('../core/session.mjs');
const {applyPlate}=require('../core/plates.mjs');
const {solveRow}=require('./walk.mjs');
const {machine}=require('../view/machine.mjs');
const {hitNode,pressCamera}=require('../view/press-camera.mjs');
const touch=args[3]==='touch',ids=(args[2]||'1,2,3,5,7').split(',').map(Number);
const report={errors:[],solved:[],actions:[]};
function hotspot(ctx,name,{width:w,height:h}){
  const root=machine(ctx),cam=pressCamera(w/h),ray=new Raycaster();
  root.updateMatrixWorld(true);
  const key=root.children.find(n=>n.userData.trigger===name);
  assert.ok(key,name);
  const world=new Box3().setFromObject(key).getCenter(new Vector3()),pos=world.project(cam);
  for(const dy of [0,.045,-.051,.085,-.092])for(const dx of [0,.025,-.027,.063,-.066]){
    const x=pos.x+dx,y=pos.y+dy;
    ray.setFromCamera({x,y},cam);
    if(hitNode(ray,root)===key)return [(1+x)*w/2,(1-y)*h/2];
  }
  throw Error(`${ctx.c.id} ${name} 没有可按的实物`);
}
async function use(p,ctx,action){
  const canvas=p.locator('.device canvas');await canvas.scrollIntoViewIfNeeded();
  const rect=await canvas.boundingBox();
  const [x,y]=hotspot(ctx,action.slice(1),rect);
  const screen={x:Math.round(x+rect.x),y:Math.round(y+rect.y)};
  assert.equal(await p.evaluate(pt=>document.elementFromPoint(pt.x,pt.y)?.tagName,screen),'CANVAS');
  if(touch)await p.touchscreen.tap(screen.x,screen.y);else await p.mouse.click(screen.x,screen.y);
  await p.locator(`#game[data-rev="${ctx.rev+1}"]`).waitFor({timeout:3500});
  ctx.rev++;applyPlate(ctx.c,ctx.file,{seat:ctx.seat,action});
  report.actions.push({id:ctx.c.id,action,seat:ctx.seat,screen});
}
async function round(p,id){
  if(await p.locator('#game').getAttribute('data-room')!==String(id))await show(p,id);
  await p.locator('#arrival [data-act=embark]').click();
  if(!await p.isVisible('#game.firstPerson'))await p.locator('#perspective').click();
  const {story:c,initial}=byId(id),{file}=initial();
  for(const [i,move] of (await route(id)).slice(0,8).entries())await execute(p,move,i);
  Object.assign(file,{found:[1,1,0,0],maker:1,used:1,shared:[true,true]});
  const ctx={c,file,seat:0,rev:8};
  for(const seat of [0,1]){
    ctx.seat=seat;await switchSeat(p,seat);await reveal(p,'press');await wait(p,'.device canvas');
    await p.locator('.device').scrollIntoViewIfNeeded();await shot(p,`${id}-${seat}`);await assertLayout(p);
    for(const action of solveRow(c.jig,seat)){
      report.current={id,seat,action,rev:ctx.rev};await use(p,ctx,action);
    }
  }
  await wait(p,'.matchedProof');await shot(p,`${id}-done`);await p.locator('#dismiss').click();
  report.solved.push(id);console.log(id,c.jig.kind,ctx.rev-8);save('hands.json',report);
}
module.exports={use};
if(require.main===module)launch(async browser=>{
  const p=await pageFor(browser,{offline:true,viewport:touch?portrait:desktop,hasTouch:touch,isMobile:touch},report.errors);
  p.setDefaultTimeout(8000);
  try{await start(p);for(const id of ids)await round(p,id);assert.deepEqual(report.errors,[])}
  catch(e){console.log(report.current);await shot(p,'failure');throw e}
  finally{save('hands.json',report);await p.close()}
}).catch(e=>{console.error(e);process.exitCode=1});
